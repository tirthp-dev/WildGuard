
// ==========================================
// WildGuard - Event Registration Interface
// ==========================================

import { getCurrentUser } from "./session.js";

import {
    getEventById,
    getEventStatus
} from "../data/event-data.js";

import {
    REGISTRATION_EVENT,
    getMyRegistrations,
    getMyActiveRegistration,
    getAvailableSeats,
    registerForEvent,
    cancelEventRegistration
} from "./event-registration-storage.js";

// ==========================================
// Helper Functions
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
    const button = createElement(
        "button",
        className,
        text
    );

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

function showMessage(element, message, success = false) {
    element.textContent = message;
    element.className = success
        ? "wg-er-message success"
        : "wg-er-message error";

    element.hidden = false;
}

const messages = {
    login_required: "Please log into your member account.",
    invalid_event: "This event is unavailable.",
    registration_closed: "Registration is closed.",
    already_registered: "You are already registered for this event.",
    event_full: "All demo seats have been reserved.",
    account_changed: "Your account changed. Please try again.",
    registration_not_found: "Registration was not found.",
    cancellation_closed: "Cancellation is no longer available.",
    storage_error: "Registration storage is unavailable. Please try again."
};

// ==========================================
// Calendar Export
// ==========================================

function escapeCalendarText(value) {
    return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/\r\n|\r|\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
}

function calendarDate(value) {
    return new Date(value)
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
}

function foldCalendarLine(line) {
    const encoder = new TextEncoder();
    const lines = [];
    let current = "";
    let length = 0;

    for (const character of line) {
        const size = encoder.encode(character).length;

        if (length + size > 75) {
            lines.push(current);
            current = " ";
            length = 1;
        }

        current += character;
        length += size;
    }

    lines.push(current);

    return lines.join("\r\n");
}

export function buildCalendarFile(event, registration) {
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//WildGuard//Demo Events//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${registration.registrationId}@wildguard.example`,
        `DTSTAMP:${calendarDate(registration.createdAt)}`,
        `DTSTART:${calendarDate(event.startAt)}`,
        `DTEND:${calendarDate(event.endAt)}`,
        `SUMMARY:${escapeCalendarText("[DEMO] " + event.title)}`,
        `LOCATION:${escapeCalendarText(event.location)}`,
        `DESCRIPTION:${escapeCalendarText(
            event.description +
            "\nEducational demonstration only. No real booking."
        )}`,
        "STATUS:CONFIRMED",
        "END:VEVENT",
        "END:VCALENDAR"
    ];

    return lines.map(foldCalendarLine).join("\r\n") + "\r\n";
}

export function downloadEventCalendar(registrationId) {
    try {
        const registration = getMyRegistrations().find(record =>
            record.registrationId === registrationId &&
            record.status === "confirmed"
        );

        if (!registration) {
            return false;
        }

        const event = getEventById(registration.eventId);

        if (!event) {
            return false;
        }

        const calendar = buildCalendarFile(event, registration);

        const blob = new Blob(
            [calendar],
            { type: "text/calendar;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `WildGuard_${event.id}.ics`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        return true;

    } catch (error) {
        console.error("Calendar export error:", error);
        return false;
    }
}

// ==========================================
// Registration Controls Inside Event Dialog
// ==========================================

export function renderRegistrationControls(event, container) {
    container.querySelector(".wg-er-controls")?.remove();

    const controls = createElement(
        "section",
        "wg-er-controls"
    );

    const user = getCurrentUser();
    const status = getEventStatus(event);

    const message = createElement(
        "p",
        "wg-er-message"
    );

    message.hidden = true;
    message.setAttribute("role", "status");

    controls.appendChild(
        createElement("h3", "", "Event Registration")
    );

    container.appendChild(controls);

    try {
        const available = getAvailableSeats(event.id);

        controls.appendChild(
            createElement(
                "p",
                "wg-er-availability",
                `${available} of ${event.capacity} demo seats available`
            )
        );

        if (!user) {
            controls.appendChild(
                createElement(
                    "p",
                    "",
                    "Log in to your WildGuard member account to register."
                )
            );

            const loginLink = createElement(
                "a",
                "wg-er-button",
                "Member Login"
            );

            loginLink.href = "microproject_login.html";

            controls.appendChild(loginLink);
            return;
        }

        const existing = getMyActiveRegistration(event.id);

        if (existing) {
            const confirmation = createElement(
                "div",
                "wg-er-confirmation"
            );

            confirmation.append(
                createElement("h4", "", "✓ Registration Confirmed"),
                createElement("p", "", `Member: ${user.fullName}`),
                createElement(
                    "p", "",
                    `Registration ID: ${existing.registrationId}`
                ),
                createElement(
                    "p", "",
                    `Registered on: ${formatDate(existing.createdAt)}`
                ),
                createElement(
                    "p", "",
                    "This is a demo registration, not a real event booking."
                )
            );

            controls.appendChild(confirmation);

            controls.appendChild(
                createButton(
                    "Add to Calendar",
                    "wg-er-button",
                    () => {
                        if (!downloadEventCalendar(existing.registrationId)) {
                            showMessage(
                                message,
                                "Unable to export calendar."
                            );
                        }
                    }
                )
            );

            if (status === "upcoming") {
                controls.appendChild(
                    createButton(
                        "Cancel Registration",
                        "wg-er-button wg-er-danger",
                        () => {
                            if (!window.confirm(
                                `Cancel your registration for "${event.title}"?`
                            )) {
                                return;
                            }

                            const result = cancelEventRegistration(
                                existing.registrationId
                            );

                            if (!result.success) {
                                showMessage(
                                    message,
                                    messages[result.reason] ||
                                    "Unable to cancel registration."
                                );
                            }
                        }
                    )
                );
            }

        } else if (status !== "upcoming") {
            controls.appendChild(
                createElement(
                    "p", "",
                    "Registration is closed for this event."
                )
            );

        } else if (available === 0) {
            controls.appendChild(
                createElement(
                    "p", "",
                    "All demo seats have been reserved."
                )
            );

        } else {
            controls.appendChild(
                createElement(
                    "p", "",
                    `Registering as: ${user.fullName}`
                )
            );

            controls.appendChild(
                createButton(
                    "Confirm Demo Registration",
                    "wg-er-button",
                    () => {
                        if (getCurrentUser()?.id !== user.id) {
                            showMessage(
                                message,
                                messages.account_changed
                            );
                            return;
                        }

                        const result = registerForEvent(event.id);

                        if (!result.success) {
                            showMessage(
                                message,
                                messages[result.reason] ||
                                "Unable to register."
                            );
                        }
                    }
                )
            );
        }

        controls.appendChild(message);

    } catch (error) {
        controls.appendChild(message);

        showMessage(
            message,
            "Registration storage is currently unavailable."
        );
    }
}

// ==========================================
// Create Registration History Card
// ==========================================

function createRegistrationCard(record, message) {
    const event = getEventById(record.eventId);
    const card = createElement("article", "wg-er-history-card");

    card.dataset.registrationId = record.registrationId;

    const status = record.status === "cancelled"
        ? "cancelled"
        : getEventStatus(event) === "completed"
            ? "completed"
            : "confirmed";

    const badge = createElement(
        "span",
        `wg-er-status ${status}`,
        status.charAt(0).toUpperCase() + status.slice(1)
    );

    card.append(
        badge,
        createElement("h3", "", event.title),
        createElement("p", "", `📅 ${formatDate(event.startAt)} IST`),
        createElement("p", "", `📍 ${event.location}`),
        createElement(
            "p",
            "wg-er-id",
            `Registration ID: ${record.registrationId}`
        ),
        createElement(
            "p", "",
            `Registered: ${formatDate(record.createdAt)}`
        )
    );

    if (record.cancelledAt) {
        card.appendChild(
            createElement(
                "p", "",
                `Cancelled: ${formatDate(record.cancelledAt)}`
            )
        );
    }

    const actions = createElement(
        "div",
        "wg-er-actions"
    );

    if (record.status === "confirmed") {
        actions.appendChild(
            createButton(
                "Add to Calendar",
                "wg-er-button",
                () => {
                    if (!downloadEventCalendar(record.registrationId)) {
                        showMessage(message, "Calendar export failed.");
                    }
                }
            )
        );

        if (getEventStatus(event) === "upcoming") {
            actions.appendChild(
                createButton(
                    "Cancel Registration",
                    "wg-er-button wg-er-danger",
                    () => {
                        if (!window.confirm(
                            `Cancel your registration for "${event.title}"?`
                        )) {
                            return;
                        }

                        const result = cancelEventRegistration(
                            record.registrationId
                        );

                        showMessage(
                            message,
                            result.success
                                ? "Registration cancelled. Your demo seat has been released."
                                : messages[result.reason] ||
                                  "Cancellation failed.",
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
// Render Personalized Registration History
// ==========================================

export function renderRegistrationHistory() {
    const section = document.getElementById(
        "wgEventRegistrations"
    );

    if (!section) {
        return;
    }

    const owner = document.getElementById("wgErOwner");
    const list = document.getElementById("wgErList");
    const message = document.getElementById("wgErMessage");
    const filter = document.getElementById("wgErFilter");
    const user = getCurrentUser();

    list.replaceChildren();

    if (!user) {
        section.hidden = true;
        owner.textContent = "";
        message.textContent = "";
        message.hidden = true;
        section.dataset.ownerId = "";
        return;
    }

    if (section.dataset.ownerId !== user.id) {
        section.dataset.ownerId = user.id;
        filter.value = "all";
        message.textContent = "";
        message.hidden = true;
    }

    section.hidden = false;
    owner.textContent = `Registrations for ${user.fullName}`;

    try {
        const records = getMyRegistrations();

        const confirmed = records.filter(record =>
            record.status === "confirmed"
        );

        const upcoming = confirmed.filter(record =>
            getEventStatus(
                getEventById(record.eventId)
            ) === "upcoming"
        );

        const cancelled = records.filter(record =>
            record.status === "cancelled"
        );

        document.getElementById("wgErTotal").textContent =
            records.length;

        document.getElementById("wgErUpcoming").textContent =
            upcoming.length;

        document.getElementById("wgErCancelled").textContent =
            cancelled.length;

        const filtered = records.filter(record => {
            const eventStatus = getEventStatus(
                getEventById(record.eventId)
            );

            switch (filter.value) {
                case "upcoming":
                    return record.status === "confirmed" &&
                        eventStatus === "upcoming";

                case "completed":
                    return record.status === "confirmed" &&
                        eventStatus === "completed";

                case "cancelled":
                    return record.status === "cancelled";

                default:
                    return true;
            }
        });

        if (filtered.length === 0) {
            list.appendChild(
                createElement(
                    "p",
                    "wg-er-empty",
                    "No matching event registrations yet."
                )
            );
        } else {
            const fragment = document.createDocumentFragment();

            filtered.forEach(record => {
                fragment.appendChild(
                    createRegistrationCard(record, message)
                );
            });

            list.appendChild(fragment);
        }

    } catch (error) {
        ["wgErTotal", "wgErUpcoming", "wgErCancelled"]
            .forEach(id => {
                document.getElementById(id).textContent = "—";
            });

        showMessage(
            message,
            "Unable to retrieve registration history."
        );
    }
}

// ==========================================
// Initialize Registration History
// ==========================================

export function initializeRegistrationHistory() {
    const section = document.getElementById(
        "wgEventRegistrations"
    );

    if (!section || section.dataset.initialized === "true") {
        return;
    }

    section.dataset.initialized = "true";

    document.getElementById("wgErFilter")
        .addEventListener("change", renderRegistrationHistory);

    renderRegistrationHistory();
}

console.log("WildGuard event registration interface loaded!");
