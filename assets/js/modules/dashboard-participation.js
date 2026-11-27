
import { getCurrentUser } from "./session.js";

import {
    getEventById,
    getEventStatus
} from "../data/event-data.js";

import {
    REGISTRATION_EVENT,
    getMyRegistrations,
    cancelEventRegistration
} from "./event-registration-storage.js";

import {
    downloadEventCalendar
} from "./event-registration.js";

import {
    VOLUNTEER_EVENT,
    getMyVolunteerApplications
} from "./volunteer-storage.js";

import {
    createVolunteerApplicationCard,
    renderVolunteerStatistics
} from "./volunteer.js";

let eventSection = null;
let volunteerSection = null;
let activeOwnerId = null;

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
// Create Dashboard Sections
// ==========================================

function createSection(id, title, description, link, linkText) {
    const section = createElement(
        "section",
        "wg-participation-section"
    );

    section.id = id;
    section.hidden = true;

    const heading = createElement("h2", "", title);
    heading.id = `${id}Title`;

    section.setAttribute(
        "aria-labelledby",
        heading.id
    );

    const stats = createElement("div", "wg-v-stats");
    stats.id = `${id}Stats`;

    const message = createElement("p", "wg-v-message");
    message.id = `${id}Message`;
    message.hidden = true;
    message.setAttribute("role", "status");

    const history = createElement("div", "wg-v-history");
    history.id = `${id}History`;

    const actions = createElement("div", "wg-v-actions");

    const anchor = createElement(
        "a",
        "wg-v-button",
        linkText
    );

    anchor.href = link;
    actions.appendChild(anchor);

    section.append(
        heading,
        createElement("p", "wg-v-muted", description),
        stats,
        message,
        history,
        actions
    );

    return section;
}

function showSectionMessage(section, text, success) {
    const message = section.querySelector(".wg-v-message");

    message.textContent = text;
    message.className = success
        ? "wg-v-message success"
        : "wg-v-message error";

    message.hidden = false;
}

// ==========================================
// Event Registration Cards
// ==========================================

function createEventCard(record) {
    const event = getEventById(record.eventId);

    const card = createElement("article", "wg-v-history-card");

    card.dataset.registrationId = record.registrationId;

    const eventStatus = getEventStatus(event);

    const status = record.status === "cancelled"
        ? "Cancelled"
        : eventStatus === "completed"
            ? "Completed"
            : eventStatus === "ongoing"
                ? "Ongoing"
                : "Confirmed";

    card.append(
        createElement(
            "span",
            `wg-v-status ${status.toLowerCase()}`,
            status
        ),
        createElement("h3", "", event.title),
        createElement(
            "p", "",
            `📅 ${formatDate(event.startAt)} IST`
        ),
        createElement("p", "", `📍 ${event.location}`),
        createElement(
            "p", "",
            `Registered: ${formatDate(record.createdAt)} IST`
        ),
        createElement(
            "p",
            "wg-v-id",
            record.registrationId
        )
    );

    if (record.cancelledAt) {
        card.appendChild(
            createElement(
                "p", "",
                `Cancelled: ${formatDate(record.cancelledAt)} IST`
            )
        );
    }

    const actions = createElement("div", "wg-v-actions");

    if (record.status === "confirmed") {
        actions.appendChild(
            createButton(
                "Add to Calendar",
                "wg-v-button",
                () => {
                    if (!downloadEventCalendar(record.registrationId)) {
                        showSectionMessage(
                            eventSection,
                            "Calendar export failed.",
                            false
                        );
                    }
                }
            )
        );

        if (eventStatus === "upcoming") {
            actions.appendChild(
                createButton(
                    "Cancel Registration",
                    "wg-v-button wg-v-danger",
                    () => {
                        if (!window.confirm(
                            "Cancel this demo event registration?"
                        )) {
                            return;
                        }

                        const result = cancelEventRegistration(
                            record.registrationId
                        );

                        showSectionMessage(
                            eventSection,
                            result.success
                                ? "Registration cancelled. Demo seat released."
                                : "Unable to cancel registration.",
                            result.success
                        );
                    }
                )
            );
        }
    }

    card.appendChild(actions);

    return card;
}

// ==========================================
// Event Dashboard Statistics
// ==========================================

function renderEventDashboard() {
    const stats = eventSection.querySelector(".wg-v-stats");
    const history = eventSection.querySelector(".wg-v-history");

    stats.replaceChildren();
    history.replaceChildren();

    try {
        const records = getMyRegistrations();

        const confirmed = records.filter(record =>
            record.status === "confirmed"
        );

        const countByStatus = status =>
            confirmed.filter(record =>
                getEventStatus(
                    getEventById(record.eventId)
                ) === status
            ).length;

        const values = [
            ["Total Registrations", records.length],
            ["Upcoming Events", countByStatus("upcoming")],
            ["Ongoing Events", countByStatus("ongoing")],
            ["Completed Events", countByStatus("completed")],
            ["Cancelled", records.length - confirmed.length]
        ];

        values.forEach(([label, value]) => {
            const card = createElement("div", "wg-v-stat");

            card.append(
                createElement("span", "", label),
                createElement("strong", "", value)
            );

            stats.appendChild(card);
        });

        if (records.length === 0) {
            history.appendChild(
                createElement(
                    "p",
                    "wg-v-empty",
                    "You have not registered for any events yet."
                )
            );
        } else {
            records.forEach(record => {
                history.appendChild(createEventCard(record));
            });
        }

    } catch (error) {
        history.textContent =
            "Unable to retrieve event registrations.";
    }
}

// ==========================================
// Volunteer Dashboard Statistics
// ==========================================

function renderVolunteerDashboard() {
    const stats = volunteerSection.querySelector(".wg-v-stats");
    const history = volunteerSection.querySelector(".wg-v-history");

    stats.replaceChildren();
    history.replaceChildren();

    try {
        const records = getMyVolunteerApplications();

        renderVolunteerStatistics(stats, records);

        if (records.length === 0) {
            history.appendChild(
                createElement(
                    "p",
                    "wg-v-empty",
                    "You have not submitted any volunteer applications yet."
                )
            );
        } else {
            records.forEach(record => {
                history.appendChild(
                    createVolunteerApplicationCard(
                        record,
                        (message, success) => {
                            showSectionMessage(
                                volunteerSection,
                                message,
                                success
                            );
                        }
                    )
                );
            });
        }

    } catch (error) {
        history.textContent =
            "Unable to retrieve volunteer applications.";
    }
}

// ==========================================
// Dashboard Refresh
// ==========================================

export function refreshParticipationDashboard() {
    if (!eventSection || !volunteerSection) {
        return;
    }

    const user = getCurrentUser();
    const ownerId = user?.id || null;

    if (activeOwnerId !== ownerId || !user) {
        [eventSection, volunteerSection].forEach(section => {
            section.querySelector(".wg-v-stats").replaceChildren();
            section.querySelector(".wg-v-history").replaceChildren();

            const message = section.querySelector(".wg-v-message");

            message.textContent = "";
            message.hidden = true;
        });

        activeOwnerId = ownerId;
    }

    eventSection.hidden = !user;
    volunteerSection.hidden = !user;

    if (!user) {
        return;
    }

    renderEventDashboard();
    renderVolunteerDashboard();
}

// ==========================================
// Initialize Dashboard Integration
// ==========================================

function initializeParticipationDashboard() {
    const dashboard = document.getElementById(
        "dashboardContent"
    );

    if (!dashboard || document.getElementById("wgDashboardEvents")) {
        return;
    }

    eventSection = createSection(
        "wgDashboardEvents",
        "My Event Registrations",
        "Track your registered conservation events. All bookings are simulated.",
        "microproject_event.html",
        "Explore Events"
    );

    volunteerSection = createSection(
        "wgDashboardVolunteer",
        "My Volunteer Applications",
        "Track your simulated volunteer applications and review progress.",
        "microproject_register.html",
        "Apply for Volunteering"
    );

    dashboard.append(eventSection, volunteerSection);

    refreshParticipationDashboard();

    window.addEventListener(
        REGISTRATION_EVENT,
        refreshParticipationDashboard
    );

    window.addEventListener(
        VOLUNTEER_EVENT,
        refreshParticipationDashboard
    );

    window.addEventListener(
        "focus",
        refreshParticipationDashboard
    );

    window.addEventListener(
        "pageshow",
        refreshParticipationDashboard
    );

    window.addEventListener("storage", event => {
        if (
            event.key === null ||
            event.key === "wildguard_session_v1" ||
            event.key === "wildguard_users_v1" ||
            event.key === "wildguard_event_registrations_v1" ||
            event.key?.startsWith(
                "wildguard_volunteer_applications_v1_"
            )
        ) {
            refreshParticipationDashboard();
        }
    });

    console.log("WildGuard participation dashboard initialized!");
}

initializeParticipationDashboard();
