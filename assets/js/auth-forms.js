import {
    createSession,
    getCurrentUser
} from "./modules/session.js";

import {
    validateName,
    validateEmail,
    validatePassword,
    validateLoginPassword,
    validateConfirmPassword,
    getPasswordStrength
} from "./modules/validation.js";

import {
    registerUser,
    loginUser
} from "./modules/auth.js";

// DOM Elements

const loginForm = document.getElementById("loginForm");

const signupForm = document.getElementById("signupForm");

const fullName = document.getElementById("fullName");

const email = document.getElementById("email");

const password = document.getElementById("password");

const confirmPassword =
    document.getElementById("confirmPassword");

const formMessage =
    document.getElementById("formMessage");


// Display Field Validation

function showFieldError(input, message) {

    const errorElement =
        document.getElementById(`${input.id}Error`);

    if (errorElement) {
        errorElement.textContent = message;
    }

    input.classList.toggle(
        "is-invalid",
        Boolean(message)
    );

    input.classList.toggle(
        "is-valid",
        !message
    );

    input.setAttribute(
        "aria-invalid",
        String(Boolean(message))
    );

    return !message;
}


// Display Form Message

function showMessage(message, type = "info") {

    if (!formMessage) {
        return;
    }

    formMessage.textContent = message;

    formMessage.className =
        `form-message ${type}`;
}


// Clear Form Message

function clearMessage() {

    if (formMessage) {

        formMessage.textContent = "";

        formMessage.className = "form-message";
    }
}


// Show / Hide Password

function initializePasswordToggles() {

    const buttons =
        document.querySelectorAll(".password-toggle");

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(
                button.dataset.target
            );

            if (!input) {
                return;
            }

            const isHidden =
                input.type === "password";

            input.type =
                isHidden ? "text" : "password";

            button.textContent =
                isHidden ? "Hide" : "Show";

            const fieldName =
                input.id === "confirmPassword"
                    ? "confirm password"
                    : "password";

            button.setAttribute(
                "aria-label",
                `${isHidden ? "Hide" : "Show"} ${fieldName}`
            );

        });

    });
}


// Update Password Strength

function updatePasswordStrength() {

    const strengthBar =
        document.getElementById("strengthBar");

    const strengthText =
        document.getElementById("passwordStrength");

    if (!strengthBar || !strengthText || !password) {
        return;
    }

    const result =
        getPasswordStrength(password.value);

    strengthBar.style.width =
        `${result.score * 20}%`;

    strengthBar.className =
        `strength-bar ${result.level}`;

    strengthText.className =
        `strength-text ${result.level}`;

    const strengthLabel =
        result.level === "empty"
            ? "Not entered"
            : result.level.charAt(0).toUpperCase()
                + result.level.slice(1);

    strengthText.textContent =
        `Password strength: ${strengthLabel}`;

    document.querySelectorAll("[data-rule]")
        .forEach(item => {

            const rule = item.dataset.rule;

            item.classList.toggle(
                "passed",
                Boolean(result.rules[rule])
            );

        });
}


// Validate Individual Fields

function validateField(input) {

    let message = "";

    switch (input.id) {

        case "fullName":

            message = validateName(input.value);
            break;

        case "email":

            message = validateEmail(input.value);
            break;

        case "password":

            message = signupForm
                ? validatePassword(input.value)
                : validateLoginPassword(input.value);

            break;

        case "confirmPassword":

            message = validateConfirmPassword(
                password.value,
                input.value
            );

            break;
    }

    return showFieldError(input, message);
}


// Initialize Real-Time Validation

function initializeLiveValidation(form) {

    const inputs = form.querySelectorAll("input");

    inputs.forEach(input => {

        input.addEventListener("input", () => {

            clearMessage();

            validateField(input);

            if (input.id === "password" && signupForm) {

                updatePasswordStrength();

                if (
                    confirmPassword &&
                    (
                        confirmPassword.value !== "" ||
                        confirmPassword.hasAttribute("aria-invalid")
                    )
                ) {

                    validateField(confirmPassword);
                }
            }

        });

        input.addEventListener("blur", () => {

            validateField(input);

        });

    });
}


// Validate Complete Form

function validateForm(fields) {

    let firstInvalidField = null;

    fields.forEach(input => {

        const valid = validateField(input);

        if (!valid && !firstInvalidField) {

            firstInvalidField = input;
        }

    });

    if (firstInvalidField) {

        showMessage(
            "Please correct the highlighted fields.",
            "error"
        );

        firstInvalidField.focus();

        return false;
    }

    return true;
}



// Login Form

if (loginForm) {

    // Redirect Already Logged-In Users

    if (getCurrentUser()) {

        window.location.replace(
            "microproject_dashboard.html"
        );

    } else {

        initializeLiveValidation(loginForm);


        // Check Registration Redirect

        const urlParams = new URLSearchParams(
            window.location.search
        );

        if (urlParams.get("registered") === "1") {

            showMessage(

                "Account created successfully! " +
                "Enter your registered demo email to continue.",

                "success"

            );

            window.history.replaceState(

                {},

                document.title,

                window.location.pathname

            );
        }


        // Handle Demo Login

        loginForm.addEventListener("submit", event => {

            event.preventDefault();

            const isValid = validateForm([
                email,
                password
            ]);

            if (!isValid) {
                return;
            }

            const result = loginUser(email.value);

            if (!result.success) {

                showMessage(
                    result.message,
                    "error"
                );

                return;
            }


            // Create Active Demo Session

            try {

                createSession(result.user);

            } catch (error) {

                console.error(
                    "Session creation failed:",
                    error
                );

                showMessage(

                    "Unable to create a demo session. " +
                    "Please check browser storage settings.",

                    "error"

                );

                return;
            }


            // Display Success Message

            showMessage(

                `Welcome back, ${result.user.fullName}! ` +
                "Opening your dashboard...",

                "success"

            );


            // Clear Password

            password.value = "";

            password.classList.remove("is-valid");

            password.removeAttribute("aria-invalid");


            // Prevent Repeated Submissions

            loginForm.querySelectorAll("input, button")
                .forEach(element => {

                    element.disabled = true;

                });


            // Redirect to Dashboard

            setTimeout(() => {

                window.location.replace(
                    "microproject_dashboard.html"
                );

            }, 1200);

        });


        // Forgot Password

        const forgotPassword =
            document.getElementById("forgotPassword");

        if (forgotPassword) {

            forgotPassword.addEventListener(
                "click",
                event => {

                    event.preventDefault();

                    showMessage(

                        "This is a frontend demonstration. " +
                        "Passwords are not stored or verified. " +
                        "Real password recovery requires " +
                        "an authentication service.",

                        "info"

                    );

                }
            );
        }
    }
}


// Signup Form

if (signupForm) {

        if (getCurrentUser()) {

        window.location.replace(
            "microproject_dashboard.html"
        );

    }

    initializeLiveValidation(signupForm);

    updatePasswordStrength();

    signupForm.addEventListener("submit", event => {

        event.preventDefault();

        const isValid = validateForm([
            fullName,
            email,
            password,
            confirmPassword
        ]);

        if (!isValid) {
            return;
        }

        const result = registerUser({

            fullName: fullName.value,

            email: email.value

        });

        if (!result.success) {

            showMessage(
                result.message,
                "error"
            );

            if (result.field === "email") {

                showFieldError(
                    email,
                    result.message
                );

                email.focus();
            }

            return;
        }

        showMessage(

            `Welcome, ${result.user.fullName}! ` +
            "Demo account created successfully. " +
            "Redirecting to login...",

            "success"

        );

        // Clear passwords immediately

        password.value = "";

        confirmPassword.value = "";

        [password, confirmPassword].forEach(input => {

            input.classList.remove(
                "is-valid",
                "is-invalid"
            );

            input.removeAttribute("aria-invalid");

        });

        updatePasswordStrength();

        // Prevent duplicate submissions

        signupForm.querySelectorAll("input, button")
            .forEach(element => {

                element.disabled = true;

            });

        // Redirect after 2 seconds

        setTimeout(() => {

            window.location.href =
                "microproject_login.html?registered=1";

        }, 2000);

    });
}

// Initialize Password Visibility

initializePasswordToggles();

console.log("WildGuard Auth Forms initialized!");

console.log("Form validation system initialized!");
