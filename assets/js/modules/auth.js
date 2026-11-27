
// =====================================
// WildGuard - Demo Account Management
// =====================================

import {
    validateName,
    validateEmail
} from "./validation.js";

const STORAGE_KEY = "wildguard_users_v1";


// Normalize Email Address

function normalizeEmail(email) {

    return email.trim().toLowerCase();
}


// Retrieve All Demo Accounts

export function getUsers() {

    const storedUsers =
        localStorage.getItem(STORAGE_KEY);

    if (!storedUsers) {
        return [];
    }

    const users = JSON.parse(storedUsers);

    if (!Array.isArray(users)) {
        throw new Error("Invalid profile storage.");
    }

    return users;
}


// Save Demo Accounts

function saveUsers(users) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(users)
    );
}


// Generate Unique User ID

function generateUserId() {

    return "WG-" + crypto.randomUUID();
}


// Find User by Email

export function findUserByEmail(email) {

    const normalizedEmail =
        normalizeEmail(email);

    return getUsers().find(user =>

        user.email === normalizedEmail

    ) || null;
}


// Find User by ID

export function findUserById(userId) {

    return getUsers().find(user =>

        user.id === userId

    ) || null;
}


// Register New Demo Account

export function registerUser({ fullName, email }) {

    const nameError = validateName(fullName);

    const emailError = validateEmail(email);

    if (nameError || emailError) {

        return {
            success: false,
            message: nameError || emailError
        };
    }

    const normalizedEmail =
        normalizeEmail(email);

    try {

        const users = getUsers();

        const existingUser = users.find(user =>

            user.email === normalizedEmail

        );

        if (existingUser) {

            return {
                success: false,
                field: "email",
                message:
                    "An account with this email already exists."
            };
        }

        const newUser = {

            id: generateUserId(),

            fullName: fullName.trim(),

            email: normalizedEmail,

            role: "member",

            createdAt: new Date().toISOString()

        };

        users.push(newUser);

        saveUsers(users);

        return {

            success: true,

            message:
                "Demo account created successfully!",

            user: newUser

        };

    } catch (error) {

        console.error(
            "Account creation failed:",
            error
        );

        return {

            success: false,

            message:
                "Unable to save the demo account. " +
                "Please check browser storage settings."

        };
    }
}


// Demo Profile Lookup
// This is NOT real password authentication.

export function loginUser(email) {

    try {

        const user = findUserByEmail(email);

        if (!user) {

            return {

                success: false,

                message:
                    "No demo account found with this email."

            };
        }

        return {

            success: true,

            message:
                "Demo profile found successfully!",

            user

        };

    } catch (error) {

        console.error(
            "Profile lookup failed:",
            error
        );

        return {

            success: false,

            message:
                "Unable to access demo profile storage."

        };
    }
}
