
// WildGuard - Reusable Form Validation

// Validate Full Name

export function validateName(name) {

    const value = name.trim();

    if (value === "") {
        return "Full name is required.";
    }

    if (value.length < 2) {
        return "Enter at least 2 characters.";
    }

    if (!/^[\p{L}\p{M}\s.'’-]+$/u.test(value)) {
        return "Enter a valid name.";
    }

    if (!/\p{L}/u.test(value)) {
        return "Enter a valid name.";
    }

    return "";
}


// Validate Email

export function validateEmail(email) {

    const value = email.trim();

    if (value === "") {
        return "Email address is required.";
    }

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(value)) {
        return "Enter a valid email address.";
    }

    return "";
}


// Check Password Requirements

export function getPasswordRules(password) {

    return {

        length: password.length >= 8,

        uppercase: /[A-Z]/.test(password),

        lowercase: /[a-z]/.test(password),

        number: /[0-9]/.test(password),

        special: /[^A-Za-z0-9\s]/.test(password)

    };
}


// Calculate Password Strength

export function getPasswordStrength(password) {

    const rules = getPasswordRules(password);

    const score = Object.values(rules)
        .filter(Boolean).length;

    let level = "empty";

    if (password.length > 0) {

        if (score <= 2) {
            level = "weak";
        }

        else if (score <= 4) {
            level = "medium";
        }

        else {
            level = "strong";
        }
    }

    return {
        score,
        level,
        rules
    };
}


// Validate Password

export function validatePassword(password) {

    if (password.trim() === "") {
        return "Password is required.";
    }

    const rules = getPasswordRules(password);

    if (!Object.values(rules).every(Boolean)) {
        return "Password must meet all 5 requirements.";
    }

    return "";
}


// Validate Login Password

export function validateLoginPassword(password) {

    if (password.trim() === "") {
        return "Password is required.";
    }

    return "";
}


// Validate Confirm Password

export function validateConfirmPassword(
    password,
    confirmPassword
) {

    if (confirmPassword === "") {
        return "Please confirm your password.";
    }

    if (password !== confirmPassword) {
        return "Passwords do not match.";
    }

    return "";
}
