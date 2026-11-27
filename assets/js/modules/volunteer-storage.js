
import { getCurrentUser } from "./session.js";

export const VOLUNTEER_EVENT =
    "wildguard:volunteer-applications-updated";

const STORAGE_PREFIX =
    "wildguard_volunteer_applications_v1_";

export const volunteerRoles = Object.freeze([
    "Wildlife Ranger",
    "Research Assistant",
    "Rescue Worker",
    "Conservation Officer",
    "Educator",
    "Veterinarian",
    "Field Staff (Cleaning and Maintenance)",
    "Admin Assistant",
    "Media Assistant"
]);

export const volunteerSkills = Object.freeze([
    "First Aid",
    "Animal Handling",
    "Photography",
    "Trekking",
    "GPS & Mapping",
    "Data Entry / Reporting",
    "Rescue Operations"
]);

export const workTypes = Object.freeze([
    "Full Time",
    "Part Time",
    "Weekends Only"
]);

export const workDurations = Object.freeze([
    "1 Month",
    "3 Months",
    "6 Months",
    "1 Year",
    "Permanent"
]);

export const demoDocuments = Object.freeze([
    "Sample Resume",
    "Sample Identity Verification",
    "Sample Photograph",
    "Sample Signature"
]);

export const volunteerDeclarations = Object.freeze([
    "I agree to follow wildlife safety guidelines.",
    "I agree to follow ethical conservation practices.",
    "I understand this is an educational demonstration."
]);

// ==========================================
// Application Validation
// ==========================================

function validSelection(values, allowed, min, max) {
    return Array.isArray(values) &&
        values.length >= min &&
        values.length <= max &&
        new Set(values).size === values.length &&
        values.every(value => allowed.includes(value));
}

export function validateVolunteerApplication(data) {
    const errors = {};

    if (!data || typeof data !== "object") {
        return { application: "Invalid application." };
    }

    if (!validSelection(data.roles, volunteerRoles, 1, 2)) {
        errors.roles = "Select one or two volunteering roles.";
    }

    if (!workTypes.includes(data.workType)) {
        errors.workType = "Select your preferred work type.";
    }

    if (!workDurations.includes(data.duration)) {
        errors.duration = "Select your preferred duration.";
    }

    if (!["Yes", "No"].includes(data.experience)) {
        errors.experience = "Select your experience level.";
    }

    if (!validSelection(
        data.skills,
        volunteerSkills,
        0,
        volunteerSkills.length
    )) {
        errors.skills = "Invalid skill selection.";
    }

    if (data.safetyReady !== true) {
        errors.safetyReady =
            "Confirm the demo safety checklist.";
    }

    if (!validSelection(
        data.documents,
        demoDocuments,
        demoDocuments.length,
        demoDocuments.length
    )) {
        errors.documents =
            "Complete all simulated document checks.";
    }

    if (!validSelection(
        data.declarations,
        volunteerDeclarations,
        volunteerDeclarations.length,
        volunteerDeclarations.length
    )) {
        errors.declarations =
            "Accept all volunteer declarations.";
    }

    return errors;
}

// ==========================================
// Record Validation
// ==========================================

export function isValidVolunteerRecord(record) {
    return Boolean(
        record &&
        typeof record.applicationId === "string" &&
        /^WG-VOL-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
            .test(record.applicationId) &&
        typeof record.ownerId === "string" &&
        record.ownerId.startsWith("WG-") &&
        Number.isFinite(Date.parse(record.createdAt)) &&
        ["submitted", "withdrawn"].includes(record.status) &&
        (
            record.status === "submitted"
                ? record.withdrawnAt === null
                : Number.isFinite(Date.parse(record.withdrawnAt))
        ) &&
        record.isDemo === true &&
        Object.keys(
            validateVolunteerApplication(record)
        ).length === 0
    );
}

// ==========================================
// Simulated Application Tracking
// ==========================================

export function getVolunteerStatus(
    record,
    now = Date.now()
) {
    if (record.status === "withdrawn") {
        return "Withdrawn";
    }

    const elapsed = Math.max(
        0,
        now - Date.parse(record.createdAt)
    );

    if (elapsed >= 48 * 60 * 60 * 1000) {
        return "Demo Approved";
    }

    if (elapsed >= 24 * 60 * 60 * 1000) {
        return "Under Review";
    }

    return "Submitted";
}

export function getVolunteerStatistics(
    records,
    now = Date.now()
) {
    const valid = records.filter(isValidVolunteerRecord);

    return {
        total: valid.length,
        submitted: valid.filter(record =>
            getVolunteerStatus(record, now) === "Submitted"
        ).length,
        underReview: valid.filter(record =>
            getVolunteerStatus(record, now) === "Under Review"
        ).length,
        approved: valid.filter(record =>
            getVolunteerStatus(record, now) === "Demo Approved"
        ).length,
        withdrawn: valid.filter(record =>
            record.status === "withdrawn"
        ).length
    };
}

// ==========================================
// Account-Specific Storage
// ==========================================

function readApplications(ownerId) {
    const raw = localStorage.getItem(
        STORAGE_PREFIX + ownerId
    );

    if (raw === null) {
        return [];
    }

    const records = JSON.parse(raw);

    if (!Array.isArray(records)) {
        throw new Error("Invalid volunteer storage.");
    }

    const seen = new Set();

    return records.filter(record => {
        if (
            !isValidVolunteerRecord(record) ||
            record.ownerId !== ownerId ||
            seen.has(record.applicationId)
        ) {
            return false;
        }

        seen.add(record.applicationId);
        return true;
    }).sort((a, b) =>
        Date.parse(b.createdAt) -
        Date.parse(a.createdAt)
    );
}

function saveApplications(ownerId, records) {
    localStorage.setItem(
        STORAGE_PREFIX + ownerId,
        JSON.stringify(records)
    );

    window.dispatchEvent(
        new CustomEvent(VOLUNTEER_EVENT)
    );
}

export function getMyVolunteerApplications() {
    const user = getCurrentUser();

    return user ? readApplications(user.id) : [];
}

// ==========================================
// Duplicate Application Prevention
// ==========================================

export function hasActiveRoleConflict(data, records) {
    return records.some(record =>
        isValidVolunteerRecord(record) &&
        record.status !== "withdrawn" &&
        record.roles.some(role =>
            data.roles.includes(role)
        )
    );
}

// ==========================================
// Submit Application
// ==========================================

export function submitVolunteerApplication(
    data,
    expectedOwnerId
) {
    try {
        const user = getCurrentUser();

        if (!user) {
            return {
                success: false,
                reason: "login_required"
            };
        }

        if (user.id !== expectedOwnerId) {
            return {
                success: false,
                reason: "account_changed"
            };
        }

        const errors = validateVolunteerApplication(data);

        if (Object.keys(errors).length > 0) {
            return {
                success: false,
                reason: "validation_error",
                errors
            };
        }

        const records = readApplications(user.id);

        if (hasActiveRoleConflict(data, records)) {
            return {
                success: false,
                reason: "duplicate_role"
            };
        }

        const record = {
            applicationId: `WG-VOL-${crypto.randomUUID()}`,
            ownerId: user.id,
            roles: [...data.roles],
            workType: data.workType,
            duration: data.duration,
            experience: data.experience,
            skills: [...data.skills],
            safetyReady: true,
            documents: [...data.documents],
            declarations: [...data.declarations],
            createdAt: new Date().toISOString(),
            status: "submitted",
            withdrawnAt: null,
            isDemo: true
        };

        if (getCurrentUser()?.id !== user.id) {
            return {
                success: false,
                reason: "account_changed"
            };
        }

        records.unshift(record);
        saveApplications(user.id, records);

        return {
            success: true,
            application: record
        };

    } catch (error) {
        console.error("Volunteer submission error:", error);

        return {
            success: false,
            reason: "storage_error"
        };
    }
}

// ==========================================
// Withdraw Application
// ==========================================

export function canWithdrawApplication(record) {
    return isValidVolunteerRecord(record) &&
        record.status === "submitted";
}

export function withdrawVolunteerApplication(applicationId) {
    try {
        const user = getCurrentUser();

        if (!user) {
            return {
                success: false,
                reason: "login_required"
            };
        }

        const records = readApplications(user.id);

        const record = records.find(item =>
            item.applicationId === applicationId
        );

        if (!canWithdrawApplication(record)) {
            return {
                success: false,
                reason: "withdrawal_unavailable"
            };
        }

        if (getCurrentUser()?.id !== user.id) {
            return {
                success: false,
                reason: "account_changed"
            };
        }

        record.status = "withdrawn";
        record.withdrawnAt = new Date().toISOString();

        saveApplications(user.id, records);

        return {
            success: true,
            application: record
        };

    } catch (error) {
        console.error("Volunteer withdrawal error:", error);

        return {
            success: false,
            reason: "storage_error"
        };
    }
}

console.log("WildGuard volunteer storage loaded!");
