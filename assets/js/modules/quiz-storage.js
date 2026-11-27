
// =====================================
// WildGuard - Personalized Quiz Storage
// =====================================

import { getCurrentUser } from "./session.js";

const GUEST_HISTORY_KEY =
    "wildguard_quiz_history_v1";

const USER_HISTORY_PREFIX =
    "wildguard_quiz_history_user_v1_";


// Get Current Quiz Owner

export function getQuizOwner() {

    const user = getCurrentUser();

    return user ? user.id : null;
}


// Generate History Storage Key

export function getQuizHistoryKey(
    ownerId = getQuizOwner()
) {

    if (!ownerId) {

        return GUEST_HISTORY_KEY;

    }

    return USER_HISTORY_PREFIX + ownerId;
}


// Retrieve Quiz History

export function getStoredQuizHistory(
    ownerId = getQuizOwner()
) {

    try {

        const key = getQuizHistoryKey(ownerId);

        const storedHistory =
            localStorage.getItem(key);

        if (!storedHistory) {

            return [];

        }

        const history = JSON.parse(storedHistory);

        if (!Array.isArray(history)) {

            throw new Error(
                "Invalid quiz history format."
            );

        }

        return history;

    } catch (error) {

        console.error(
            "Unable to retrieve quiz history:",
            error
        );

        return [];
    }
}


// Save Quiz History

export function setStoredQuizHistory(
    history,
    ownerId = getQuizOwner()
) {

    if (!Array.isArray(history)) {

        throw new TypeError(
            "Quiz history must be an array."
        );

    }

    const key = getQuizHistoryKey(ownerId);

    localStorage.setItem(

        key,

        JSON.stringify(history)

    );
}


// Clear Specific Quiz History

export function clearStoredQuizHistory(
    ownerId = getQuizOwner()
) {

    const key = getQuizHistoryKey(ownerId);

    localStorage.removeItem(key);
}


// Get Current Quiz Owner Name

export function getQuizOwnerName() {

    const user = getCurrentUser();

    return user ? user.fullName : "Guest";
}
