
// ==========================================
// WildGuard - Dashboard Donation Statistics
// Phase 2.3.6D.2
// ==========================================

import {
    getCurrentUser
} from "./session.js";

import {
    getDonationHistory,
    getDonationStatistics
} from "./donation-storage.js";

import {
    donationCategories
} from "../data/donation-data.js";

// ==========================================
// DOM References
// ==========================================

let donationSection = null;

// ==========================================
// Format Donation Currency
// ==========================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

// ==========================================
// Format Donation Date
// ==========================================

function formatDonationDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// ==========================================
// Create HTML Element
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

// ==========================================
// Create Individual Statistics Card
// ==========================================

function createStatCard(
    id,
    icon,
    label,
    value,
    description
) {
    const card = createElement(
        "article",
        "wg-dd-stat-card"
    );

    const iconElement = createElement(
        "span",
        "wg-dd-stat-icon",
        icon
    );

    iconElement.setAttribute("aria-hidden", "true");

    const labelElement = createElement(
        "span",
        "wg-dd-stat-label",
        label
    );

    const valueElement = createElement(
        "strong",
        "wg-dd-stat-value",
        value
    );

    valueElement.id = id;

    const descriptionElement = createElement(
        "span",
        "wg-dd-stat-description",
        description
    );

    descriptionElement.id = id + "Description";

    card.append(
        iconElement,
        labelElement,
        valueElement,
        descriptionElement
    );

    return card;
}

// ==========================================
// Create Dashboard Donation Section
// ==========================================

function createDonationSection() {
    const section = createElement(
        "section",
        "wg-dashboard-donations"
    );

    section.id = "wgDashboardDonations";
    section.hidden = true;

    section.setAttribute(
        "aria-labelledby",
        "wgDashboardDonationTitle"
    );

    // Section Header

    const header = createElement(
        "div",
        "wg-dd-header"
    );

    const heading = createElement(
        "h2",
        "",
        "My Conservation Contributions"
    );

    heading.id = "wgDashboardDonationTitle";

    const subtitle = createElement(
        "p",
        "",
        "Track your personal wildlife conservation journey."
    );

    header.append(heading, subtitle);

    // Personalized Message

    const message = createElement(
        "p",
        "wg-dd-message",
        ""
    );

    message.id = "wgDashboardDonationMessage";
    message.setAttribute("role", "status");

    // Statistics Grid

    const statsGrid = createElement(
        "div",
        "wg-dd-stats-grid"
    );

    statsGrid.append(
        createStatCard(
            "wgDashboardDonationTotal",
            "💰",
            "Total Contributions",
            "₹0",
            "Lifetime demo contributions"
        ),

        createStatCard(
            "wgDashboardDonationCount",
            "🤝",
            "Successful Donations",
            "0",
            "Completed transactions"
        ),

        createStatCard(
            "wgDashboardDonationHighest",
            "📈",
            "Highest Donation",
            "₹0",
            "Largest contribution"
        ),

        createStatCard(
            "wgDashboardDonationAverage",
            "📊",
            "Average Donation",
            "₹0",
            "Average per transaction"
        ),

        createStatCard(
            "wgDashboardDonationCauses",
            "🌿",
            "Supported Causes",
            `0 of ${donationCategories.length}`,
            "Different conservation causes"
        ),

        createStatCard(
            "wgDashboardDonationLatest",
            "📅",
            "Latest Donation",
            "—",
            "No donations yet"
        )
    );

    // Make a Donation Button

    const actions = createElement(
        "div",
        "wg-dd-actions"
    );

    const donateButton = createElement(
        "a",
        "wg-dd-donate-btn",
        "♥ Make a Donation"
    );

    donateButton.href = "mocroproject_donation.html";

    actions.appendChild(donateButton);

    // Educational Disclaimer

    const disclaimer = createElement(
        "p",
        "wg-dd-disclaimer",
        "All contributions are simulated for educational purposes. " +
        "No real money has been transferred."
    );

    // Assemble Complete Section

    section.append(
        header,
        message,
        statsGrid,
        actions,
        disclaimer
    );

    return section;
}

// ==========================================
// Update Individual Statistic
// ==========================================

function updateStat(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// ==========================================
// Reset Dashboard Donation Statistics
// ==========================================

function resetDonationStatistics() {
    updateStat(
        "wgDashboardDonationTotal",
        formatCurrency(0)
    );

    updateStat(
        "wgDashboardDonationCount",
        "0"
    );

    updateStat(
        "wgDashboardDonationHighest",
        formatCurrency(0)
    );

    updateStat(
        "wgDashboardDonationAverage",
        formatCurrency(0)
    );

    updateStat(
        "wgDashboardDonationCauses",
        `0 of ${donationCategories.length}`
    );

    updateStat(
        "wgDashboardDonationLatest",
        "—"
    );

    updateStat(
        "wgDashboardDonationLatestDescription",
        "No donations yet"
    );

    updateStat(
        "wgDashboardDonationMessage",
        ""
    );
}

// ==========================================
// Render Personalized Donation Statistics
// ==========================================

export function renderDashboardDonations() {
    if (!donationSection) {
        return;
    }

    // Verify the current member

    const currentUser = getCurrentUser();

    if (!currentUser) {
        donationSection.hidden = true;
        resetDonationStatistics();
        return;
    }

    // Retrieve only the current member's donations

    const history = getDonationHistory(
        currentUser.id
    );

    const statistics = getDonationStatistics(
        history
    );

    // Verify account consistency

    const activeUser = getCurrentUser();

    if (!activeUser || activeUser.id !== currentUser.id) {
        donationSection.hidden = true;
        resetDonationStatistics();
        return;
    }

    // Total Contributions

    updateStat(
        "wgDashboardDonationTotal",
        formatCurrency(statistics.totalAmount)
    );

    // Successful Donations

    updateStat(
        "wgDashboardDonationCount",
        String(statistics.totalDonations)
    );

    // Highest Donation

    updateStat(
        "wgDashboardDonationHighest",
        formatCurrency(statistics.highestDonation)
    );

    // Average Donation

    updateStat(
        "wgDashboardDonationAverage",
        formatCurrency(statistics.averageDonation)
    );

    // Supported Causes

    updateStat(
        "wgDashboardDonationCauses",
        `${statistics.supportedCauses} of ${donationCategories.length}`
    );

    // Latest Donation

    if (statistics.latestDonation) {
        updateStat(
            "wgDashboardDonationLatest",
            formatCurrency(
                statistics.latestDonation.amount
            )
        );

        updateStat(
            "wgDashboardDonationLatestDescription",
            formatDonationDate(
                statistics.latestDonation.createdAt
            )
        );
    } else {
        updateStat(
            "wgDashboardDonationLatest",
            "—"
        );

        updateStat(
            "wgDashboardDonationLatestDescription",
            "No donations yet"
        );
    }

    // Personalized Contribution Message

    if (statistics.totalDonations === 0) {
        updateStat(
            "wgDashboardDonationMessage",
            `🌱 Welcome, ${currentUser.fullName}! ` +
            "Start your conservation journey by making your first simulated donation."
        );
    } else {
        updateStat(
            "wgDashboardDonationMessage",
            `🌿 Thank you, ${currentUser.fullName}, ` +
            "for supporting wildlife conservation through WildGuard."
        );
    }

    // Display the updated section

    donationSection.hidden = false;
}

// ==========================================
// Initialize Dashboard Donation Statistics
// ==========================================

function initializeDashboardDonations() {
    const dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        console.warn(
            "WildGuard dashboard donations: dashboardContent not found."
        );

        return;
    }

    // Prevent duplicate sections

    if (document.getElementById("wgDashboardDonations")) {
        return;
    }

    // Create and attach the donation section

    donationSection = createDonationSection();

    dashboardContent.appendChild(donationSection);

    // Initial rendering

    renderDashboardDonations();

    // Update after a successful donation event

    window.addEventListener(
        "wildguard:donation-history-updated",
        renderDashboardDonations
    );

    // Synchronize donations and accounts across tabs

    window.addEventListener("storage", event => {
        if (
            event.key === null ||
            event.key === "wildguard_session_v1" ||
            event.key === "wildguard_users_v1" ||
            event.key.startsWith("wildguard_donation_history_")
        ) {
            renderDashboardDonations();
        }
    });

    // Refresh when returning to the dashboard

    window.addEventListener(
        "pageshow",
        renderDashboardDonations
    );

    // Refresh when the dashboard tab gains focus

    window.addEventListener(
        "focus",
        renderDashboardDonations
    );

    console.log(
        "WildGuard dashboard donation statistics initialized!"
    );

    console.log(
        "WildGuard personalized contribution tracking initialized!"
    );

    console.log(
        "WildGuard dashboard donation synchronization initialized!"
    );
}

// ==========================================
// Start Dashboard Donation System
// ==========================================

initializeDashboardDonations();
