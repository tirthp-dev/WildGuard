
// ==========================================
// WildGuard - Event Registration Storage
// ==========================================

import { getCurrentUser } from "./session.js";
import {
    getEventById,
    getEventStatus
} from "../data/event-data.js";

const STORAGE_KEY = "wildguard_event_registrations_v1";
export const REGISTRATION_EVENT =
    "wildguard:event-registrations-updated";

// ==========================================
// Validate Registration Records
// ==========================================

export function isValidRegistration(record) {
    return Boolean(
        record &&
        typeof record.registrationId === "string" &&
        /^WG-REG-[0-9a-f-]{36}$/i.test(record.registrationId) &&
        typeof record.ownerId === "string" &&
        record.ownerId.startsWith("WG-") &&
        getEventById(record.eventId) &&
        typeof record.createdAt === "string" &&
        Number.isFinite(Date.parse(record.createdAt)) &&
        ["confirmed", "cancelled"].includes(record.status) &&
        (
            record.status === "confirmed"
                ? record.cancelledAt === null
                : typeof record.cancelledAt === "string" &&
                  Number.isFinite(Date.parse(record.cancelledAt))
        ) &&
        record.isDemo === true
    );
}

// ==========================================
// Read Registration Records
// ==========================================

function readRegistrations() {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null) {
        return [];
    }

    const records = JSON.parse(raw);

    if (!Array.isArray(records)) {
        throw new Error("Invalid registration storage.");
    }

    const seen = new Set();

    return records.filter(record => {
        if (
            !isValidRegistration(record) ||
            seen.has(record.registrationId)
        ) {
            return false;
        }

        seen.add(record.registrationId);
        return true;
    });
}

function saveRegistrations(records) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(records)
    );

    window.dispatchEvent(
        new CustomEvent(REGISTRATION_EVENT)
    );
}

// ==========================================
// Pure Registration Utilities
// ==========================================

export function calculateAvailableSeats(event, records) {
    const occupied = new Set(
        records.filter(record =>
            isValidRegistration(record) &&
            record.eventId === event.id &&
            record.status === "confirmed"
        ).map(record => record.ownerId)
    ).size;

    return Math.max(0, event.capacity - occupied);
}

export function selectMemberRegistrations(records, ownerId) {
    if (!ownerId) {
        return [];
    }

    return records.filter(record =>
        isValidRegistration(record) &&
        record.ownerId === ownerId
    ).sort((a, b) =>
        Date.parse(b.createdAt) -
        Date.parse(a.createdAt)
    );
}

export function evaluateRegistration(
    event,
    ownerId,
    records,
    now = Date.now()
) {
    if (!ownerId) {
        return "login_required";
    }

    if (!event) {
        return "invalid_event";
    }

    if (getEventStatus(event, now) !== "upcoming") {
        return "registration_closed";
    }

    const duplicate = records.some(record =>
        isValidRegistration(record) &&
        record.ownerId === ownerId &&
        record.eventId === event.id &&
        record.status === "confirmed"
    );

    if (duplicate) {
        return "already_registered";
    }

    if (calculateAvailableSeats(event, records) === 0) {
        return "event_full";
    }

    return "eligible";
}

// ==========================================
// Retrieve Member Registration History
// ==========================================

export function getMyRegistrations() {
    const user = getCurrentUser();

    if (!user) {
        return [];
    }

    return selectMemberRegistrations(
        readRegistrations(),
        user.id
    );
}

export function getMyActiveRegistration(eventId) {
    return getMyRegistrations().find(record =>
        record.eventId === eventId &&
        record.status === "confirmed"
    ) || null;
}

// ==========================================
// Seat Availability
// ==========================================

export function getAvailableSeats(eventId) {
    const event = getEventById(eventId);

    if (!event) {
        return 0;
    }

    return calculateAvailableSeats(
        event,
        readRegistrations()
    );
}

// ==========================================
// Register Current Member
// ==========================================

export function registerForEvent(eventId) {
    try {
        const user = getCurrentUser();
        const event = getEventById(eventId);
        const records = readRegistrations();

        const eligibility = evaluateRegistration(
            event,
            user?.id,
            records
        );

        if (eligibility !== "eligible") {
            return {
                success: false,
                reason: eligibility
            };
        }

        if (getCurrentUser()?.id !== user.id) {
            return {
                success: false,
                reason: "account_changed"
            };
        }

        const registration = {
            registrationId: `WG-REG-${crypto.randomUUID()}`,
            ownerId: user.id,
            eventId: event.id,
            createdAt: new Date().toISOString(),
            status: "confirmed",
            cancelledAt: null,
            isDemo: true
        };

        records.unshift(registration);
        saveRegistrations(records);

        return {
            success: true,
            reason: "registered",
            registration
        };

    } catch (error) {
        console.error("Registration error:", error);

        return {
            success: false,
            reason: "storage_error"
        };
    }
}

// ==========================================
// Cancel Registration
// ==========================================

export function cancelEventRegistration(registrationId) {
    try {
        const user = getCurrentUser();

        if (!user) {
            return {
                success: false,
                reason: "login_required"
            };
        }

        const records = readRegistrations();

        const registration = records.find(record =>
            record.registrationId === registrationId &&
            record.ownerId === user.id &&
            record.status === "confirmed"
        );

        if (!registration) {
            return {
                success: false,
                reason: "registration_not_found"
            };
        }

        const event = getEventById(registration.eventId);

        if (getEventStatus(event) !== "upcoming") {
            return {
                success: false,
                reason: "cancellation_closed"
            };
        }

        if (getCurrentUser()?.id !== user.id) {
            return {
                success: false,
                reason: "account_changed"
            };
        }

        registration.status = "cancelled";
        registration.cancelledAt = new Date().toISOString();

        saveRegistrations(records);

        return {
            success: true,
            reason: "cancelled",
            registration
        };

    } catch (error) {
        console.error("Cancellation error:", error);

        return {
            success: false,
            reason: "storage_error"
        };
    }
}

console.log("WildGuard event registration storage loaded!");
