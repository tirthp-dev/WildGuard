
import { getCurrentUser } from "./session.js";

import {
    VOLUNTEER_EVENT,
    volunteerRoles,
    volunteerSkills,
    workTypes,
    workDurations,
    demoDocuments,
    volunteerDeclarations,
    validateVolunteerApplication,
    getMyVolunteerApplications,
    getVolunteerStatus,
    getVolunteerStatistics,
    submitVolunteerApplication,
    withdrawVolunteerApplication,
    canWithdrawApplication
} from "./volunteer-storage.js";

const $ = id => document.getElementById(id);

let activeOwnerId = null;
let pendingApplication = null;
let pendingOwnerId = null;
let validationStarted = false;

// ==========================================
// Shared DOM Helpers
// ==========================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function createButton(text, className, handler) {
    const button = createElement("button", className, text);
    button.type = "button";
    button.addEventListener("click", handler);
    return button;
}

function formatDate(date) {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short"
    }).format(new Date(date));
}

// ==========================================
// Generate Form Options
// ==========================================

function populateChoices(containerId, name, values) {
    const container = $(containerId);

    container.replaceChildren();

    values.forEach((value, index) => {
        const label = createElement("label", "wg-v-choice");
        const input = document.createElement("input");

        input.type = "checkbox";
        input.name = name;
        input.id = `${name}-${index}`;
        input.value = value;

        label.append(
            input,
            document.createTextNode(value)
        );

        container.appendChild(label);
    });
}

function populateSelect(id, values) {
    values.forEach(value => {
        const option = document.createElement("option");

        option.value = value;
        option.textContent = value;

        $(id).appendChild(option);
    });
}

function selectedValues(name) {
    return Array.from(
        $("wgVolunteerForm").querySelectorAll(
            `input[name="${name}"]:checked`
        )
    ).map(input => input.value);
}

function readForm() {
    return {
        roles: selectedValues("wgVolunteerRole"),
        workType: $("wgVolunteerWorkType").value,
        duration: $("wgVolunteerDuration").value,
        experience: $("wgVolunteerExperience").value,
        skills: selectedValues("wgVolunteerSkill"),
        safetyReady: $("wgVolunteerSafety").checked,
        documents: selectedValues("wgVolunteerDocument"),
        declarations: selectedValues("wgVolunteerDeclaration")
    };
}

// ==========================================
// Maximum Two Roles
// ==========================================

function updateRoleLimit() {
    const roles = Array.from(
        $("wgVolunteerRoles").querySelectorAll("input")
    );

    const selected = roles.filter(input => input.checked);

    roles.forEach(input => {
        input.disabled =
            selected.length >= 2 && !input.checked;
    });

    $("wgVolunteerRoleCount").textContent =
        `${selected.length} of 2 selected`;
}

// ==========================================
// Validation Feedback
// ==========================================

function displayErrors(errors) {
    $("wgVolunteerForm")
        .querySelectorAll("[data-error]")
        .forEach(element => {
            element.textContent =
                errors[element.dataset.error] || "";
        });
}

function showMessage(text, success = false) {
    const message = $("wgVolunteerMessage");

    message.textContent = text;
    message.className = success
        ? "wg-v-message success"
        : "wg-v-message error";

    message.hidden = false;
}

function clearMessage() {
    $("wgVolunteerMessage").textContent = "";
    $("wgVolunteerMessage").hidden = true;
}

// ==========================================
// Application Review
// ==========================================

function openApplicationReview(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user || user.id !== activeOwnerId) {
        refreshVolunteerSession();
        return;
    }

    validationStarted = true;

    const data = readForm();
    const errors = validateVolunteerApplication(data);

    displayErrors(errors);

    if (Object.keys(errors).length > 0) {
        showMessage("Please complete all required fields.");

        const firstError = Array.from(
            $("wgVolunteerForm").querySelectorAll("[data-error]")
        ).find(element => element.textContent);

        firstError?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        return;
    }

    clearMessage();

    pendingApplication = data;
    pendingOwnerId = user.id;

    const body = $("wgVolunteerReviewBody");

    body.replaceChildren();

    const details = [
        ["Member", user.fullName],
        ["Selected Roles", data.roles.join(", ")],
        ["Work Type", data.workType],
        ["Duration", data.duration],
        ["Previous Experience", data.experience],
        ["Skills", data.skills.join(", ") || "None selected"],
        ["Safety Checklist", "Confirmed"],
        ["Document Verification", "Simulated checks completed"],
        ["Declarations", "Accepted"]
    ];

    details.forEach(([label, value]) => {
        const row = createElement("div", "wg-v-review-row");

        row.append(
            createElement("strong", "", label),
            createElement("span", "", value)
        );

        body.appendChild(row);
    });

    body.appendChild(
        createElement(
            "p",
            "wg-v-muted",
            "This is a demo application. No real recruitment takes place."
        )
    );

    $("wgVolunteerReviewError").textContent = "";

    $("wgVolunteerReview").showModal();
}

// ==========================================
// Confirm Application
// ==========================================

function confirmApplication() {
    if (!pendingApplication || !pendingOwnerId) {
        return;
    }

    const result = submitVolunteerApplication(
        pendingApplication,
        pendingOwnerId
    );

    if (!result.success) {
        const messages = {
            login_required: "Please log in again.",
            account_changed: "Your account has changed.",
            validation_error: "Please review your application.",
            duplicate_role: "You already have an active application for a selected role.",
            storage_error: "Unable to save your application."
        };

        $("wgVolunteerReviewError").textContent =
            messages[result.reason] ||
            "Application submission failed.";

        return;
    }

    $("wgVolunteerReview").close();
    $("wgVolunteerForm").reset();

    validationStarted = false;
    displayErrors({});

    showMessage(
        `Application submitted successfully! Application ID: ${result.application.applicationId}`,
        true
    );

    renderVolunteerHistory();

    $("wgVolunteerMessage").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ==========================================
// Shared Application Cards
// ==========================================

export function createVolunteerApplicationCard(
    record,
    onMessage = () => {}
) {
    const card = createElement("article", "wg-v-history-card");

    card.dataset.applicationId = record.applicationId;

    const status = getVolunteerStatus(record);

    const statusClass = status.toLowerCase().replaceAll(" ", "-");

    card.append(
        createElement(
            "span",
            `wg-v-status ${statusClass}`,
            status
        ),
        createElement("h3", "", record.roles.join(" & ")),
        createElement("p", "", `Work Type: ${record.workType}`),
        createElement("p", "", `Duration: ${record.duration}`),
        createElement("p", "", `Experience: ${record.experience}`),
        createElement(
            "p", "",
            `Skills: ${record.skills.join(", ") || "None selected"}`
        ),
        createElement(
            "p",
            "wg-v-id",
            record.applicationId
        ),
        createElement(
            "p", "",
            `Applied: ${formatDate(record.createdAt)} IST`
        )
    );

    if (record.withdrawnAt) {
        card.appendChild(
            createElement(
                "p", "",
                `Withdrawn: ${formatDate(record.withdrawnAt)} IST`
            )
        );
    }

    const stages = createElement("div", "wg-v-tracking");

    ["Submitted", "Under Review", "Demo Approved"]
        .forEach((stage, index, allStages) => {
            const currentIndex = allStages.indexOf(status);

            const item = createElement(
                "span",
                currentIndex >= index ? "reached" : "",
                stage
            );

            stages.appendChild(item);
        });

    if (status !== "Withdrawn") {
        card.appendChild(stages);
    }

    if (canWithdrawApplication(record)) {
        card.appendChild(
            createButton(
                "Withdraw Application",
                "wg-v-button wg-v-danger",
                () => {
                    if (!window.confirm(
                        "Withdraw this demo volunteer application?"
                    )) {
                        return;
                    }

                    const result = withdrawVolunteerApplication(
                        record.applicationId
                    );

                    onMessage(
                        result.success
                            ? "Application withdrawn successfully."
                            : "Unable to withdraw this application.",
                        result.success
                    );
                }
            )
        );
    }

    return card;
}

// ==========================================
// Shared Statistics
// ==========================================

export function renderVolunteerStatistics(container, records) {
    const stats = getVolunteerStatistics(records);

    container.replaceChildren();

    const values = [
        ["Total Applications", stats.total],
        ["Submitted", stats.submitted],
        ["Under Review", stats.underReview],
        ["Demo Approved", stats.approved],
        ["Withdrawn", stats.withdrawn]
    ];

    values.forEach(([label, value]) => {
        const card = createElement("div", "wg-v-stat");

        card.append(
            createElement("span", "", label),
            createElement("strong", "", value)
        );

        container.appendChild(card);
    });
}

// ==========================================
// Personalized Application History
// ==========================================

function renderVolunteerHistory() {
    const section = $("wgVolunteerApplications");

    if (!section) {
        return;
    }

    const user = getCurrentUser();
    const history = $("wgVolunteerHistory");
    const stats = $("wgVolunteerStats");

    history.replaceChildren();
    stats.replaceChildren();

    section.hidden = !user;

    if (!user) {
        return;
    }

    try {
        const records = getMyVolunteerApplications();

        renderVolunteerStatistics(stats, records);

        const filter = $("wgVolunteerFilter").value;

        const filtered = records.filter(record =>
            filter === "all" ||
            getVolunteerStatus(record) === filter
        );

        if (filtered.length === 0) {
            history.appendChild(
                createElement(
                    "p",
                    "wg-v-empty",
                    "No matching volunteer applications."
                )
            );

            return;
        }

        filtered.forEach(record => {
            history.appendChild(
                createVolunteerApplicationCard(
                    record,
                    showMessage
                )
            );
        });

    } catch (error) {
        history.textContent =
            "Unable to retrieve volunteer applications.";
    }
}

// ==========================================
// Session Synchronization
// ==========================================

function refreshVolunteerSession() {
    const user = getCurrentUser();
    const ownerId = user?.id || null;

    if (ownerId !== activeOwnerId) {
        if ($("wgVolunteerReview").open) {
            $("wgVolunteerReview").close();
        }

        pendingApplication = null;
        pendingOwnerId = null;

        $("wgVolunteerForm").reset();
        $("wgVolunteerFilter").value = "all";

        validationStarted = false;

        displayErrors({});
        clearMessage();

        activeOwnerId = ownerId;
    }

    $("wgVolunteerGuest").hidden = Boolean(user);
    $("wgVolunteerForm").hidden = !user;
    $("wgVolunteerDashboardLink").hidden = !user;

    $("wgVolunteerName").value = user?.fullName || "";
    $("wgVolunteerEmail").value = user?.email || "";

    updateRoleLimit();
    renderVolunteerHistory();
}

// ==========================================
// Initialize Volunteer Page
// ==========================================

function initializeVolunteerPage() {
    const form = $("wgVolunteerForm");

    if (!form || form.dataset.initialized === "true") {
        return;
    }

    form.dataset.initialized = "true";

    populateChoices(
        "wgVolunteerRoles",
        "wgVolunteerRole",
        volunteerRoles
    );

    populateChoices(
        "wgVolunteerSkills",
        "wgVolunteerSkill",
        volunteerSkills
    );

    populateChoices(
        "wgVolunteerDocuments",
        "wgVolunteerDocument",
        demoDocuments
    );

    populateChoices(
        "wgVolunteerDeclarations",
        "wgVolunteerDeclaration",
        volunteerDeclarations
    );

    populateSelect("wgVolunteerWorkType", workTypes);
    populateSelect("wgVolunteerDuration", workDurations);

    form.addEventListener("change", () => {
        updateRoleLimit();

        if (validationStarted) {
            displayErrors(
                validateVolunteerApplication(readForm())
            );
        }
    });

    form.addEventListener("reset", () => {
        queueMicrotask(() => {
            const user = getCurrentUser();

            $("wgVolunteerName").value = user?.fullName || "";
            $("wgVolunteerEmail").value = user?.email || "";

            updateRoleLimit();
            displayErrors({});

            validationStarted = false;
        });
    });

    form.addEventListener("submit", openApplicationReview);

    $("wgVolunteerConfirm")
        .addEventListener("click", confirmApplication);

    $("wgVolunteerEdit")
        .addEventListener("click", () => {
            $("wgVolunteerReview").close();
        });

    $("wgVolunteerReview")
        .addEventListener("close", () => {
            pendingApplication = null;
            pendingOwnerId = null;
        });

    $("wgVolunteerFilter")
        .addEventListener("change", renderVolunteerHistory);

    window.addEventListener(
        VOLUNTEER_EVENT,
        renderVolunteerHistory
    );

    window.addEventListener(
        "focus",
        refreshVolunteerSession
    );

    window.addEventListener(
        "pageshow",
        refreshVolunteerSession
    );

    window.addEventListener("storage", event => {
        if (
            event.key === null ||
            event.key === "wildguard_session_v1" ||
            event.key === "wildguard_users_v1" ||
            event.key?.startsWith(
                "wildguard_volunteer_applications_v1_"
            )
        ) {
            refreshVolunteerSession();
        }
    });

    refreshVolunteerSession();

    console.log("WildGuard volunteer interface initialized!");
}

initializeVolunteerPage();
