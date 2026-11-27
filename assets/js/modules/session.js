
// =====================================
// WildGuard - Demo Session Management
// =====================================

import { findUserById } from "./auth.js";

const SESSION_KEY = "wildguard_session_v1";


// Create Demo Session

export function createSession(user) {

    if (!user || !user.id) {
        throw new Error("Invalid demo user.");
    }

    const session = {

        userId: user.id,

        loginAt: new Date().toISOString()

    };

    localStorage.setItem(

        SESSION_KEY,

        JSON.stringify(session)

    );

    return session;
}


// Retrieve Current Session

export function getSession() {

    try {

        const storedSession =
            localStorage.getItem(SESSION_KEY);

        if (!storedSession) {
            return null;
        }

        const session = JSON.parse(storedSession);

        if (
            !session ||
            typeof session.userId !== "string" ||
            !session.userId ||
            typeof session.loginAt !== "string" ||
            Number.isNaN(Date.parse(session.loginAt))
        ) {

            clearSession();

            return null;
        }

        return session;

    } catch (error) {

        console.error(
            "Unable to retrieve demo session:",
            error
        );

        clearSession();

        return null;
    }
}


// Retrieve Currently Logged-In User

export function getCurrentUser() {

    const session = getSession();

    if (!session) {
        return null;
    }

    try {

        const user = findUserById(session.userId);

        if (!user) {

            clearSession();

            return null;
        }

        return user;

    } catch (error) {

        console.error(
            "Unable to retrieve active profile:",
            error
        );

        return null;
    }
}


// Check Login Status

export function isLoggedIn() {

    return Boolean(getCurrentUser());
}


// Clear Current Session

export function clearSession() {

    try {

        localStorage.removeItem(SESSION_KEY);

        return true;

    } catch (error) {

        console.error(
            "Unable to clear demo session:",
            error
        );

        return false;
    }
}


// Logout User

export function logoutUser() {

    return clearSession();
}
