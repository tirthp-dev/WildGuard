
// ==========================================
// WildGuard - Advanced Interactive Events
// ==========================================

import {
    eventData,
    getEventCategories,
    getEventById,
    getEventStatus
} from "../data/event-data.js";

import { getCurrentUser } from "./session.js";

import {
    REGISTRATION_EVENT,
    getAvailableSeats,
    getMyActiveRegistration
} from "./event-registration-storage.js";

import {
    renderRegistrationControls,
    renderRegistrationHistory,
    initializeRegistrationHistory
} from "./event-registration.js";

// ==========================================
// DOM References
// ==========================================

const eventList = document.getElementById("wgEventList");
const searchInput = document.getElementById("wgEventSearch");
const categoryFilter = document.getElementById("wgEventCategory");
const statusFilter = document.getElementById("wgEventStatus");
const sortFilter = document.getElementById("wgEventSort");
const resetButton = document.getElementById("wgEventReset");
const eventCount = document.getElementById("wgEventCount");
const dashboardLink = document.getElementById("wgEventDashboardLink");
const eventYear = document.getElementById("wgEventYear");

let originalImages = [];
let eventDialog = null;
let selectedEventId = null;
let lastStatusSignature = "";
let countdownInterval = null;

// ==========================================
// Helper Functions
// ==========================================

function createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content !== undefined) {
        element.textContent = content;
    }

    return element;
}

function formatEventDate(date) {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(new Date(date));
}

function formatEventTime(date) {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    }).format(new Date(date));
}

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

// ==========================================
// Preserve Original Event Images
// ==========================================

function captureOriginalImages() {
    originalImages = Array.from(
        eventList.querySelectorAll(".item-img")
    ).map(image => ({
        src: image.getAttribute("src"),
        alt: image.getAttribute("alt") || ""
    }));
}

// ==========================================
// Member Navigation
// ==========================================

function updateMemberNavigation() {
    if (dashboardLink) {
        dashboardLink.hidden = !getCurrentUser();
    }
}

// ==========================================
// Populate Category Filter
// ==========================================

function populateCategoryFilter() {
    getEventCategories().forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// ==========================================
// Search, Filter and Sort Events
// ==========================================

function getFilteredEvents() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const status = statusFilter.value;
    const sort = sortFilter.value;

    const filtered = eventData.filter(event => {
        const searchableText = [
            event.title,
            event.category,
            event.location,
            event.description
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(query);

        const matchesCategory =
            category === "all" ||
            event.category === category;

        const matchesStatus =
            status === "all" ||
            getEventStatus(event) === status;

        return matchesSearch &&
            matchesCategory &&
            matchesStatus;
    });

    filtered.sort((a, b) => {
        switch (sort) {
            case "latest":
                return Date.parse(b.startAt) -
                    Date.parse(a.startAt);

            case "name":
                return a.title.localeCompare(b.title);

            case "capacity":
                return b.capacity - a.capacity;

            default:
                return Date.parse(a.startAt) -
                    Date.parse(b.startAt);
        }
    });

    return filtered;
}

// ==========================================
// Countdown Calculation
// ==========================================

function getCountdownText(event) {
    const now = Date.now();
    const status = getEventStatus(event, now);

    if (status === "completed") {
        return "Event completed";
    }

    const target = status === "ongoing"
        ? Date.parse(event.endAt)
        : Date.parse(event.startAt);

    const seconds = Math.max(
        0,
        Math.ceil((target - now) / 1000)
    );

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    const prefix = status === "ongoing"
        ? "Ends in"
        : "Starts in";

    return `${prefix}: ${days}d ${hours}h ${minutes}m ${remainingSeconds}s`;
}

function getEventSeatText(event) {
    try {
        const available = getAvailableSeats(event.id);

        return `${available} of ${event.capacity} demo seats available`;

    } catch (error) {
        return "Seat availability unavailable";
    }
}

// ==========================================
// Create Dynamic Event Card
// ==========================================

function createEventCard(event) {
    const card = createElement("article", "item wg-event-card");
    card.dataset.eventId = event.id;

    const originalImage = originalImages[event.imageIndex];

    if (originalImage?.src) {
        const image = createElement("img", "item-img");

        image.src = originalImage.src;
        image.alt = originalImage.alt || event.title;
        image.loading = "lazy";
        image.decoding = "async";

        card.appendChild(image);
    }

    const content = createElement("div", "content");
    const tags = createElement("div", "wg-event-tags");

    const category = createElement(
        "span",
        "tag",
        event.category
    );

    const status = getEventStatus(event);

    const statusBadge = createElement(
        "span",
        `wg-event-status ${status}`,
        capitalize(status)
    );

    tags.append(category, statusBadge);

    const title = createElement("h2", "title", event.title);

    const info = createElement("div", "info");

    info.append(
        createElement(
            "p", "",
            `📅 ${formatEventDate(event.startAt)}`
        ),
        createElement(
            "p", "",
            `🕒 ${formatEventTime(event.startAt)} - ${formatEventTime(event.endAt)} IST`
        ),
        createElement(
            "p", "",
            `📍 ${event.location}`
        ),
        createElement(
            "p", "",
            `👥 ${getEventSeatText(event)}`
        )
    );

    const description = createElement(
        "p",
        "text",
        event.description
    );

    const countdown = createElement(
        "p",
        "wg-event-countdown",
        getCountdownText(event)
    );

    countdown.dataset.countdownEvent = event.id;

    const actions = createElement(
        "div",
        "wg-event-actions"
    );

    const detailsButton = createElement(
        "button",
        "btn wg-event-details-btn",
        "View Details"
    );

    detailsButton.type = "button";

    detailsButton.addEventListener("click", () => {
        openEventDetails(event.id);
    });

    let existingRegistration = null;
let availableSeats = 0;
let storageAvailable = true;

try {
    existingRegistration = getMyActiveRegistration(event.id);
    availableSeats = getAvailableSeats(event.id);
} catch (error) {
    storageAvailable = false;
}

let registrationLabel = "Register Now";

if (existingRegistration) {
    registrationLabel = "View Registration";
} else if (!storageAvailable) {
    registrationLabel = "Unavailable";
} else if (status !== "upcoming") {
    registrationLabel = "Registration Closed";
} else if (availableSeats === 0) {
    registrationLabel = "Event Full";
}

const registerButton = createElement(
    "button",
    "btn wg-event-register-btn",
    registrationLabel
);

registerButton.type = "button";

registerButton.disabled =
    !existingRegistration &&
    (
        !storageAvailable ||
        status !== "upcoming" ||
        availableSeats === 0
    );

registerButton.addEventListener("click", () => {
    openEventDetails(event.id, true);
});

    actions.append(detailsButton, registerButton);

    content.append(
        tags,
        title,
        info,
        description,
        countdown,
        actions
    );

    card.appendChild(content);

    return card;
}

// ==========================================
// Render Events
// ==========================================

function renderEvents() {
    const events = getFilteredEvents();

    eventList.replaceChildren();

    eventCount.textContent =
        `Showing ${events.length} of ${eventData.length} events`;

    if (events.length === 0) {
        const empty = createElement(
            "div",
            "wg-event-empty"
        );

        empty.append(
            createElement("h2", "", "No matching events"),
            createElement(
                "p", "",
                "Try changing your search or filters."
            )
        );

        eventList.appendChild(empty);
        return;
    }

    const fragment = document.createDocumentFragment();

    events.forEach(event => {
        fragment.appendChild(createEventCard(event));
    });

    eventList.appendChild(fragment);
}

// ==========================================
// Create Event Details Dialog
// ==========================================

function createEventDialog() {
    const dialog = createElement(
        "dialog",
        "wg-event-dialog"
    );

    dialog.id = "wgEventDialog";
    dialog.setAttribute(
        "aria-labelledby",
        "wgEventDialogTitle"
    );

    const body = createElement(
        "div",
        "wg-event-dialog-body"
    );

    body.id = "wgEventDialogBody";

    const closeButton = createElement(
        "button",
        "btn wg-event-close-btn",
        "Close"
    );

    closeButton.type = "button";

    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    dialog.append(body, closeButton);

    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });

    dialog.addEventListener("close", () => {
        selectedEventId = null;
    });

    document.body.appendChild(dialog);

    return dialog;
}

// ==========================================
// Open Event Details
// ==========================================

function openEventDetails(eventId, registrationRequested = false) {
    const event = getEventById(eventId);

    if (!event) {
        return;
    }

    selectedEventId = event.id;

    const body = document.getElementById(
        "wgEventDialogBody"
    );

    body.replaceChildren();

    const title = createElement(
        "h2", "", event.title
    );

    title.id = "wgEventDialogTitle";

    const originalImage = originalImages[event.imageIndex];

    if (originalImage?.src) {
        const image = createElement(
            "img",
            "wg-event-dialog-image"
        );

        image.src = originalImage.src;
        image.alt = originalImage.alt || event.title;

        body.appendChild(image);
    }

    const status = getEventStatus(event);

    const statusBadge = createElement(
        "span",
        `wg-event-status ${status}`,
        capitalize(status)
    );

    const countdown = createElement(
        "p",
        "wg-event-countdown",
        getCountdownText(event)
    );

    countdown.dataset.countdownEvent = event.id;

    body.append(
        title,
        statusBadge,
        createElement("p", "", event.description),
        createElement("p", "", `📅 ${formatEventDate(event.startAt)}`),
        createElement("p", "", `🕒 ${formatEventTime(event.startAt)} - ${formatEventTime(event.endAt)} IST`),
        createElement("p", "", `📍 ${event.location}`),
        createElement("p", "", `👥 Demo capacity: ${event.capacity}`),
        countdown,
        createElement("h3", "", "Participant Requirements")
    );

    const requirements = createElement(
        "ul",
        "wg-event-requirements"
    );

    event.requirements.forEach(requirement => {
        requirements.appendChild(
            createElement("li", "", requirement)
        );
    });

    body.appendChild(requirements);

    renderRegistrationControls(event, body);

    if (!eventDialog.open) {
        eventDialog.showModal();
    }
}

// ==========================================
// Update Live Countdowns
// ==========================================

function updateCountdowns() {
    const signature = eventData.map(event =>
        `${event.id}:${getEventStatus(event)}`
    ).join("|");

    // Re-render only when an event changes status.

    if (signature !== lastStatusSignature) {
        lastStatusSignature = signature;

        renderEvents();
        renderRegistrationHistory();

        if (eventDialog?.open && selectedEventId) {
            openEventDetails(selectedEventId);
        }
    }

    document.querySelectorAll(
        "[data-countdown-event]"
    ).forEach(element => {
        const event = getEventById(
            element.dataset.countdownEvent
        );

        if (event) {
            element.textContent = getCountdownText(event);
        }
    });
}

// ==========================================
// Reset Filters
// ==========================================

function resetFilters() {
    searchInput.value = "";
    categoryFilter.value = "all";
    statusFilter.value = "all";
    sortFilter.value = "soon";

    renderEvents();
}

function refreshRegistrationUI() {
    const activeElement = document.activeElement;

    const previousEventId = activeElement
        ?.closest("[data-event-id]")
        ?.dataset.eventId;

    const previousButtonClass = activeElement
        ?.classList.contains("wg-event-register-btn")
        ? ".wg-event-register-btn"
        : ".wg-event-details-btn";

    updateMemberNavigation();
    renderEvents();
    renderRegistrationHistory();

    if (eventDialog?.open && selectedEventId) {
        openEventDetails(selectedEventId, true);
    } else if (previousEventId) {
        const card = Array.from(
            eventList.querySelectorAll("[data-event-id]")
        ).find(element =>
            element.dataset.eventId === previousEventId
        );

        const button = card?.querySelector(previousButtonClass);

        if (button && !button.disabled) {
            button.focus({ preventScroll: true });
        }
    }
}

// ==========================================
// Initialize Events
// ==========================================

function initializeEvents() {
    if (
        !eventList ||
        !searchInput ||
        !categoryFilter ||
        !statusFilter ||
        !sortFilter ||
        !resetButton ||
        !eventCount
    ) {
        console.warn("WildGuard event elements are missing.");
        return;
    }

    if (eventList.dataset.initialized === "true") {
        return;
    }

    eventList.dataset.initialized = "true";

    captureOriginalImages();
    populateCategoryFilter();

    eventDialog = createEventDialog();

    initializeRegistrationHistory();

    window.addEventListener(
        REGISTRATION_EVENT,
        refreshRegistrationUI
    );

    if (eventYear) {
        eventYear.textContent = new Date().getFullYear();
    }

    searchInput.addEventListener("input", renderEvents);
    categoryFilter.addEventListener("change", renderEvents);
    statusFilter.addEventListener("change", renderEvents);
    sortFilter.addEventListener("change", renderEvents);
    resetButton.addEventListener("click", resetFilters);

    updateMemberNavigation();
    updateCountdowns();

    countdownInterval = window.setInterval(
        updateCountdowns,
        1000
    );

    window.addEventListener("focus", () => {
    refreshRegistrationUI();
    updateCountdowns();
    });

    window.addEventListener("pageshow", () => {
        refreshRegistrationUI();
        updateCountdowns();

        if (countdownInterval === null) {
            countdownInterval = window.setInterval(
                updateCountdowns,
                1000
            );
        }
    });

    window.addEventListener("pagehide", () => {
        window.clearInterval(countdownInterval);
        countdownInterval = null;
    });

    window.addEventListener("storage", event => {
    if (
        event.key === null ||
        event.key === "wildguard_session_v1" ||
        event.key === "wildguard_users_v1" ||
        event.key === "wildguard_event_registrations_v1"
    ) {
        refreshRegistrationUI();
    }
});


    console.log("WildGuard advanced events initialized!");
    console.log(`${eventData.length} events loaded successfully.`);
    console.log("WildGuard event search and filters initialized!");
    console.log("WildGuard live countdowns initialized!");
    console.log("WildGuard event details initialized!");
}

initializeEvents();
