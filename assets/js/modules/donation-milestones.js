
// ==========================================
// WildGuard - Donation Milestones
// Phase 2.3.7E
// ==========================================

import {
    getDonationOwner,
    getDonationHistory,
    getDonationStatistics
} from "./donation-storage.js";

import {
    donationMilestones
} from "../data/donation-milestones-data.js";

// ==========================================
// Module State
// ==========================================

let milestoneSection = null;
let activeOwnerId;
let activeFilter = "all";
let currentMilestones = [];

// ==========================================
// Formatting Helpers
// ==========================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

function formatMetric(value, metric) {
    if (metric === "totalAmount") {
        return formatCurrency(value);
    }

    return String(value);
}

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

function updateText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// ==========================================
// Calculate Individual Milestones
// ==========================================

export function calculateDonationMilestones(
    statistics = getDonationStatistics()
) {
    return donationMilestones.map(milestone => {
        const rawValue = statistics[milestone.metric];

        const currentValue =
            Number.isFinite(rawValue) && rawValue >= 0
                ? rawValue
                : 0;

        const unlocked =
            currentValue >= milestone.target;

        const progress = Math.min(
            100,
            currentValue / milestone.target * 100
        );

        const remaining = Math.max(
            0,
            milestone.target - currentValue
        );

        return {
            ...milestone,
            currentValue,
            unlocked,
            progress,
            remaining
        };
    });
}

// ==========================================
// Calculate Overall Achievement Summary
// ==========================================

export function getMilestoneSummary(milestones) {
    const total = milestones.length;

    const unlocked = milestones.filter(
        milestone => milestone.unlocked
    ).length;

    const locked = total - unlocked;

    const completion = total > 0
        ? Math.round(unlocked / total * 100)
        : 0;

    const nextMilestone = milestones
        .filter(milestone => !milestone.unlocked)
        .sort((a, b) => b.progress - a.progress)[0]
        || null;

    return {
        total,
        unlocked,
        locked,
        completion,
        nextMilestone
    };
}

// ==========================================
// Progress Bar
// ==========================================

function createProgressBar(
    progress,
    label,
    extraClass = ""
) {
    const safeProgress = Math.max(
        0,
        Math.min(100, progress)
    );

    const bar = createElement(
        "div",
        `wg-ms-progress ${extraClass}`.trim()
    );

    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", label);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");

    bar.setAttribute(
        "aria-valuenow",
        String(Math.floor(safeProgress))
    );

    const fill = createElement(
        "div",
        "wg-ms-progress-fill"
    );

    fill.style.width = `${safeProgress}%`;

    bar.appendChild(fill);

    return bar;
}

// ==========================================
// Create Summary Card
// ==========================================

function createSummaryCard(id, label, value) {
    const card = createElement(
        "div",
        "wg-ms-summary-card"
    );

    const valueElement = createElement(
        "strong",
        "",
        value
    );

    valueElement.id = id;

    card.append(
        createElement("span", "", label),
        valueElement
    );

    return card;
}

// ==========================================
// Create Filter Button
// ==========================================

function createFilterButton(filter, label) {
    const button = createElement(
        "button",
        "wg-ms-filter-btn",
        label
    );

    button.type = "button";
    button.dataset.filter = filter;

    button.setAttribute(
        "aria-pressed",
        String(filter === activeFilter)
    );

    button.addEventListener("click", () => {
        const ownerId = getDonationOwner();

        if (
            ownerId === null ||
            ownerId !== activeOwnerId
        ) {
            renderDonationMilestones();
            return;
        }

        activeFilter = filter;

        updateFilterButtons();
        renderMilestoneCards();
    });

    return button;
}

// ==========================================
// Create Main Milestone Section
// ==========================================

function createMilestoneSection() {
    const section = createElement(
        "section",
        "wg-ms-section"
    );

    section.id = "wgDonationMilestones";
    section.hidden = true;

    section.setAttribute(
        "aria-labelledby",
        "wgMilestoneTitle"
    );

    const header = createElement(
        "div",
        "wg-ms-header"
    );

    const title = createElement(
        "h2",
        "",
        "My Conservation Milestones"
    );

    title.id = "wgMilestoneTitle";

    header.append(
        title,
        createElement(
            "p",
            "",
            "Celebrate your conservation learning journey by unlocking contribution achievements."
        )
    );

    // Summary cards

    const summary = createElement(
        "div",
        "wg-ms-summary"
    );

    summary.append(
        createSummaryCard(
            "wgMilestoneUnlocked",
            "Achievements Unlocked",
            "0 / 10"
        ),
        createSummaryCard(
            "wgMilestoneRemaining",
            "Remaining Achievements",
            "10"
        ),
        createSummaryCard(
            "wgMilestoneCompletion",
            "Overall Completion",
            "0%"
        )
    );

    // Overall progress bar

    const overallProgress = createElement(
        "div",
        "wg-ms-overall-progress"
    );

    overallProgress.id = "wgMilestoneOverallProgress";

    // Next milestone recommendation

    const nextMilestone = createElement(
        "div",
        "wg-ms-next"
    );

    nextMilestone.id = "wgNextMilestone";

    // Filter controls

    const filters = createElement(
        "div",
        "wg-ms-filters"
    );

    filters.setAttribute("role", "group");

    filters.setAttribute(
        "aria-label",
        "Filter contribution achievements"
    );

    filters.append(
        createFilterButton("all", "All"),
        createFilterButton("unlocked", "Unlocked"),
        createFilterButton("locked", "Locked")
    );

    // Visible result count

    const resultCount = createElement(
        "p",
        "wg-ms-result-count",
        "Showing 0 achievements"
    );

    resultCount.id = "wgMilestoneResultCount";
    resultCount.setAttribute("role", "status");

    // Achievement grid

    const grid = createElement(
        "div",
        "wg-ms-grid"
    );

    grid.id = "wgMilestoneGrid";

    // Educational disclaimer

    const disclaimer = createElement(
        "p",
        "wg-ms-disclaimer",
        "Achievements are based on simulated donations for educational purposes. They do not represent real financial contributions or verified conservation impact."
    );

    section.append(
        header,
        summary,
        overallProgress,
        nextMilestone,
        filters,
        resultCount,
        grid,
        disclaimer
    );

    return section;
}

// ==========================================
// Generate Remaining Milestone Message
// ==========================================

function getRemainingMessage(milestone) {
    const remaining = milestone.remaining;

    if (milestone.metric === "totalAmount") {
        return `${formatCurrency(remaining)} more in simulated contributions to unlock.`;
    }

    if (milestone.metric === "totalDonations") {
        return `${remaining} more successful simulated ${
            remaining === 1 ? "donation" : "donations"
        } to unlock.`;
    }

    if (milestone.metric === "supportedCauses") {
        return `Support ${remaining} more ${
            remaining === 1
                ? "conservation cause"
                : "conservation causes"
        } to unlock.`;
    }

    return "Continue exploring your conservation milestones.";
}

// ==========================================
// Create Individual Achievement Card
// ==========================================

function createMilestoneCard(milestone) {
    const card = createElement(
        "article",
        "wg-ms-card"
    );

    card.dataset.milestoneId = milestone.id;

    card.dataset.unlocked =
        String(milestone.unlocked);

    card.classList.add(
        milestone.unlocked
            ? "is-unlocked"
            : "is-locked"
    );

    // Card header

    const header = createElement(
        "div",
        "wg-ms-card-header"
    );

    const icon = createElement(
        "span",
        "wg-ms-icon",
        milestone.icon
    );

    icon.setAttribute("aria-hidden", "true");

    const status = createElement(
        "span",
        "wg-ms-status",
        milestone.unlocked
            ? "✓ Unlocked"
            : "🔒 Locked"
    );

    header.append(icon, status);

    // Achievement information

    const name = createElement(
        "h3",
        "wg-ms-name",
        milestone.name
    );

    const description = createElement(
        "p",
        "wg-ms-description",
        milestone.description
    );

    // Progress bar

    const progressBar = createProgressBar(
        milestone.progress,
        `${milestone.name} progress`
    );

    const progressDetails = createElement(
        "div",
        "wg-ms-progress-details"
    );

    const current = Math.min(
        milestone.currentValue,
        milestone.target
    );

    const progressValue =
        `${formatMetric(current, milestone.metric)} / ` +
        `${formatMetric(milestone.target, milestone.metric)}`;

    progressDetails.append(
        createElement("span", "", progressValue),
        createElement(
            "strong",
            "",
            `${Math.floor(milestone.progress)}%`
        )
    );

    // Remaining requirement

    const message = createElement(
        "p",
        "wg-ms-card-message",
        milestone.unlocked
            ? "Achievement completed!"
            : getRemainingMessage(milestone)
    );

    card.append(
        header,
        name,
        description,
        progressBar,
        progressDetails,
        message
    );

    return card;
}

// ==========================================
// Render Overall Summary
// ==========================================

function renderMilestoneSummary(summary) {
    updateText(
        "wgMilestoneUnlocked",
        `${summary.unlocked} / ${summary.total}`
    );

    updateText(
        "wgMilestoneRemaining",
        String(summary.locked)
    );

    updateText(
        "wgMilestoneCompletion",
        `${summary.completion}%`
    );

    const container = document.getElementById(
        "wgMilestoneOverallProgress"
    );

    container.replaceChildren(
        createProgressBar(
            summary.completion,
            "Overall achievement completion",
            "wg-ms-progress-large"
        )
    );
}

// ==========================================
// Render Next Milestone
// ==========================================

function renderNextMilestone(milestone) {
    const container = document.getElementById(
        "wgNextMilestone"
    );

    container.replaceChildren();

    if (!milestone) {
        container.append(
            createElement(
                "h3",
                "",
                "🏆 All Milestones Completed!"
            ),
            createElement(
                "p",
                "",
                "Congratulations! You have unlocked every available conservation contribution achievement."
            ),
            createProgressBar(
                100,
                "All milestones completed"
            )
        );

        return;
    }

    container.append(
        createElement(
            "span",
            "wg-ms-next-label",
            "Next Milestone"
        ),
        createElement(
            "h3",
            "",
            `${milestone.icon} ${milestone.name}`
        ),
        createElement(
            "p",
            "",
            getRemainingMessage(milestone)
        ),
        createProgressBar(
            milestone.progress,
            "Next milestone progress"
        ),
        createElement(
            "span",
            "wg-ms-next-percentage",
            `${Math.floor(milestone.progress)}% completed`
        )
    );
}

// ==========================================
// Update Filter Buttons
// ==========================================

function updateFilterButtons() {
    const summary = getMilestoneSummary(
        currentMilestones
    );

    const labels = {
        all: `All (${summary.total})`,
        unlocked: `Unlocked (${summary.unlocked})`,
        locked: `Locked (${summary.locked})`
    };

    milestoneSection.querySelectorAll(
        ".wg-ms-filter-btn"
    ).forEach(button => {
        const filter = button.dataset.filter;

        const isActive = filter === activeFilter;

        button.textContent = labels[filter];

        button.classList.toggle(
            "is-active",
            isActive
        );

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );
    });
}

// ==========================================
// Render Filtered Achievement Cards
// ==========================================

function renderMilestoneCards() {
    const grid = document.getElementById(
        "wgMilestoneGrid"
    );

    grid.replaceChildren();

    const filtered = currentMilestones.filter(
        milestone => {
            if (activeFilter === "unlocked") {
                return milestone.unlocked;
            }

            if (activeFilter === "locked") {
                return !milestone.unlocked;
            }

            return true;
        }
    );

    updateText(
        "wgMilestoneResultCount",
        `Showing ${filtered.length} of ` +
        `${currentMilestones.length} achievements`
    );

    // Handle empty filter results

    if (filtered.length === 0) {
        const empty = createElement(
            "div",
            "wg-ms-empty"
        );

        const message =
            activeFilter === "unlocked"
                ? "No achievements unlocked yet. Explore the available milestones to begin your journey."
                : "No locked achievements remaining.";

        empty.append(
            createElement(
                "span",
                "wg-ms-empty-icon",
                activeFilter === "unlocked"
                    ? "🌱"
                    : "🏆"
            ),
            createElement("p", "", message)
        );

        grid.appendChild(empty);

        return;
    }

    const fragment = document.createDocumentFragment();

    filtered.forEach(milestone => {
        fragment.appendChild(
            createMilestoneCard(milestone)
        );
    });

    grid.appendChild(fragment);
}

// ==========================================
// Clear Private Account Information
// ==========================================

function clearMilestoneSection() {
    milestoneSection.hidden = true;

    activeOwnerId = undefined;
    activeFilter = "all";
    currentMilestones = [];

    updateText("wgMilestoneUnlocked", "0 / 0");
    updateText("wgMilestoneRemaining", "0");
    updateText("wgMilestoneCompletion", "0%");
    updateText("wgMilestoneResultCount", "");

    [
        "wgMilestoneGrid",
        "wgNextMilestone",
        "wgMilestoneOverallProgress"
    ].forEach(id => {
        document.getElementById(id).replaceChildren();
    });

    updateFilterButtons();
}

// ==========================================
// Main Milestone Renderer
// ==========================================

export function renderDonationMilestones() {
    if (!milestoneSection) {
        return;
    }

    const ownerId = getDonationOwner();

    // Member-only access

    if (ownerId === null) {
        clearMilestoneSection();
        return;
    }

    // Reset filter when the account changes

    if (activeOwnerId !== ownerId) {
        activeOwnerId = ownerId;
        activeFilter = "all";
    }

    // Reuse existing donation storage statistics

    const history = getDonationHistory();

    const statistics = getDonationStatistics(
        history
    );

    const milestones = calculateDonationMilestones(
        statistics
    );

    const summary = getMilestoneSummary(
        milestones
    );

    // Verify that the account has not changed

    if (getDonationOwner() !== ownerId) {
        clearMilestoneSection();
        return;
    }

    currentMilestones = milestones;

    renderMilestoneSummary(summary);

    renderNextMilestone(
        summary.nextMilestone
    );

    updateFilterButtons();
    renderMilestoneCards();

    milestoneSection.hidden = false;
}

// ==========================================
// Initialize Milestone System
// ==========================================

function initializeDonationMilestones() {
    const dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        console.warn(
            "WildGuard milestones: dashboardContent not found."
        );

        return;
    }

    // Prevent duplicate initialization

    if (
        document.getElementById(
            "wgDonationMilestones"
        )
    ) {
        return;
    }

    milestoneSection = createMilestoneSection();

    // Place below monthly donation analysis

    const monthlySection = document.getElementById(
        "wgMonthlyDonationAnalysis"
    );

    if (
        monthlySection &&
        dashboardContent.contains(monthlySection)
    ) {
        monthlySection.after(milestoneSection);
    } else {
        dashboardContent.appendChild(milestoneSection);
    }

    renderDonationMilestones();

    // Successful donation synchronization

    window.addEventListener(
        "wildguard:donation-history-updated",
        renderDonationMilestones
    );

    // Cross-tab synchronization

    window.addEventListener("storage", event => {
        if (
            event.key === null ||
            event.key === "wildguard_session_v1" ||
            event.key === "wildguard_users_v1" ||
            event.key.startsWith(
                "wildguard_donation_history_"
            )
        ) {
            renderDonationMilestones();
        }
    });

    window.addEventListener(
        "pageshow",
        renderDonationMilestones
    );

    window.addEventListener(
        "focus",
        renderDonationMilestones
    );

    console.log(
        "WildGuard donation milestone system initialized!"
    );

    console.log(
        "WildGuard achievement progress tracking initialized!"
    );

    console.log(
        "WildGuard milestone filtering initialized!"
    );

    console.log(
        "WildGuard milestone synchronization initialized!"
    );
}

// ==========================================
// Start Milestone System
// ==========================================

initializeDonationMilestones();
