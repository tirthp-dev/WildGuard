
// ==========================================
// WildGuard - Donation Category Chart
// Phase 2.3.7C
// ==========================================

import {
    getCategoryAnalytics
} from "./donation-analytics.js";

import {
    getDonationOwner
} from "./donation-storage.js";

import {
    donationCategories
} from "../data/donation-data.js";

// ==========================================
// Chart Configuration
// ==========================================

const SVG_NS = "http://www.w3.org/2000/svg";

const CATEGORY_COLORS = Object.freeze({
    "wildlife-rescue": "#526b42",
    "animal-healthcare": "#b49a65",
    "habitat-conservation": "#829574",
    "endangered-species": "#b57445",
    "animal-nutrition": "#779a9b",
    "general-conservation": "#9290ad"
});

const CHART_RADIUS = 90;
const CHART_CENTER = 130;
const CIRCUMFERENCE = 2 * Math.PI * CHART_RADIUS;

let categorySection = null;
let activeOwnerId;
let selectedCategoryId = null;
let currentCategories = [];
let currentTotal = 0;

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

function formatCompactCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        notation: "compact",
        maximumFractionDigits: 1
    }).format(amount);
}

function formatPercentage(value) {
    return `${value.toFixed(2)}%`;
}

function getCategoryColor(categoryId) {
    return CATEGORY_COLORS[categoryId] || "#829574";
}

// ==========================================
// Element Creation Helpers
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

function createSVGElement(tag, attributes = {}) {
    const element = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attributes).forEach(
        ([name, value]) => {
            element.setAttribute(name, String(value));
        }
    );

    return element;
}

function updateText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// ==========================================
// Create Summary Card
// ==========================================

function createSummaryCard(id, label, value) {
    const card = createElement(
        "div",
        "wg-category-summary-card"
    );

    const labelElement = createElement(
        "span",
        "",
        label
    );

    const valueElement = createElement(
        "strong",
        "",
        value
    );

    valueElement.id = id;

    card.append(labelElement, valueElement);

    return card;
}

// ==========================================
// Create Category Chart Section
// ==========================================

function createCategorySection() {
    const section = createElement(
        "section",
        "wg-category-section"
    );

    section.id = "wgDonationCategories";
    section.hidden = true;

    section.setAttribute(
        "aria-labelledby",
        "wgCategoryTitle"
    );

    const header = createElement(
        "div",
        "wg-category-header"
    );

    const title = createElement(
        "h2",
        "",
        "My Conservation Contributions by Cause"
    );

    title.id = "wgCategoryTitle";

    const subtitle = createElement(
        "p",
        "",
        "Discover which conservation causes you support the most."
    );

    header.append(title, subtitle);

    // Summary cards

    const summary = createElement(
        "div",
        "wg-category-summary"
    );

    summary.append(
        createSummaryCard(
            "wgCategoryTotal",
            "Total Contributions",
            "₹0"
        ),

        createSummaryCard(
            "wgCategorySupported",
            "Supported Causes",
            `0 of ${donationCategories.length}`
        ),

        createSummaryCard(
            "wgCategoryTop",
            "Most Supported Cause",
            "—"
        )
    );

    // Conservation cause coverage

    const coverage = createElement(
        "div",
        "wg-category-coverage"
    );

    const coverageHeader = createElement(
        "div",
        "wg-category-coverage-header"
    );

    const coverageLabel = createElement(
        "span",
        "",
        "Conservation Cause Coverage"
    );

    const coverageValue = createElement(
        "strong",
        "",
        "0%"
    );

    coverageValue.id = "wgCategoryCoverageValue";

    coverageHeader.append(
        coverageLabel,
        coverageValue
    );

    const coverageTrack = createElement(
        "div",
        "wg-category-coverage-track"
    );

    coverageTrack.id = "wgCategoryCoverageTrack";

    coverageTrack.setAttribute("role", "progressbar");

    coverageTrack.setAttribute(
        "aria-label",
        "Conservation cause coverage"
    );

    coverageTrack.setAttribute("aria-valuemin", "0");
    coverageTrack.setAttribute("aria-valuemax", "100");
    coverageTrack.setAttribute("aria-valuenow", "0");

    const coverageFill = createElement(
        "div",
        "wg-category-coverage-fill"
    );

    coverageFill.id = "wgCategoryCoverageFill";

    coverageTrack.appendChild(coverageFill);

    coverage.append(
        coverageHeader,
        coverageTrack
    );

    // Chart and legend layout

    const layout = createElement(
        "div",
        "wg-category-layout"
    );

    const chart = createElement(
        "div",
        "wg-category-chart"
    );

    chart.id = "wgCategoryChart";

    const legend = createElement(
        "div",
        "wg-category-legend"
    );

    legend.id = "wgCategoryLegend";

    layout.append(chart, legend);

    // Selected category details

    const instructions = createElement(
        "p",
        "wg-category-instructions",
        "Select a chart segment or conservation cause to view its details."
    );

    const details = createElement(
        "div",
        "wg-category-details"
    );

    details.id = "wgCategoryDetails";
    details.setAttribute("aria-live", "polite");

    const disclaimer = createElement(
        "p",
        "wg-category-disclaimer",
        "All contributions are simulated for educational purposes. No real money has been transferred."
    );

    section.append(
        header,
        summary,
        coverage,
        layout,
        instructions,
        details,
        disclaimer
    );

    return section;
}

// ==========================================
// Create Category Detail Row
// ==========================================

function createDetailRow(label, value) {
    const row = createElement(
        "div",
        "wg-category-detail-row"
    );

    row.append(
        createElement("span", "", label),
        createElement("strong", "", value)
    );

    return row;
}

// ==========================================
// Render Selected Category Details
// ==========================================

function renderCategoryDetails(category) {
    const details = document.getElementById(
        "wgCategoryDetails"
    );

    details.replaceChildren();

    const categoryData = donationCategories.find(
        item => item.id === category.categoryId
    );

    const title = createElement(
        "h3",
        "",
        `${category.icon} ${category.categoryName}`
    );

    const description = createElement(
        "p",
        "wg-category-description",
        categoryData?.description || ""
    );

    const average = category.donationCount > 0
        ? Math.round(
            category.totalAmount /
            category.donationCount
        )
        : 0;

    details.append(
        title,
        description,

        createDetailRow(
            "Total Contributions",
            formatCurrency(category.totalAmount)
        ),

        createDetailRow(
            "Successful Donations",
            String(category.donationCount)
        ),

        createDetailRow(
            "Contribution Share",
            formatPercentage(category.percentage)
        ),

        createDetailRow(
            "Average Contribution",
            formatCurrency(average)
        )
    );

    // Category without donations

    if (category.donationCount === 0) {
        const message = createElement(
            "p",
            "wg-category-empty-message",
            "You have not made a simulated donation towards this cause yet."
        );

        const link = createElement(
            "a",
            "wg-category-donate-btn",
            "Make a Donation"
        );

        link.href = "mocroproject_donation.html";

        details.append(message, link);
    }

    details.hidden = false;
}

// ==========================================
// Select Category
// ==========================================

function selectCategory(categoryId) {
    const ownerId = getDonationOwner();

    if (
        ownerId === null ||
        ownerId !== activeOwnerId
    ) {
        renderDonationCategoryChart();
        return;
    }

    const category = currentCategories.find(
        item => item.categoryId === categoryId
    );

    if (!category) {
        return;
    }

    selectedCategoryId = categoryId;

    // Highlight selected chart segment

    categorySection.querySelectorAll(
        ".wg-category-segment"
    ).forEach(segment => {
        const isSelected =
            segment.dataset.categoryId === categoryId;

        segment.classList.toggle(
            "is-selected",
            isSelected
        );

        segment.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });

    // Highlight selected legend button

    categorySection.querySelectorAll(
        ".wg-category-legend-item"
    ).forEach(button => {
        const isSelected =
            button.dataset.categoryId === categoryId;

        button.classList.toggle(
            "is-selected",
            isSelected
        );

        button.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });

    // Update donut center information

    updateText(
        "wgCategoryCenterAmount",
        formatCompactCurrency(category.totalAmount)
    );

    updateText(
        "wgCategoryCenterPercentage",
        formatPercentage(category.percentage)
    );

    updateText(
        "wgCategoryCenterLabel",
        "Selected Cause"
    );

    renderCategoryDetails(category);
}

// ==========================================
// Render Summary and Coverage
// ==========================================

function renderCategorySummary(categories) {
    const supported = categories.filter(
        category => category.donationCount > 0
    );

    const coverage = categories.length > 0
        ? supported.length / categories.length * 100
        : 0;

    const highestAmount = Math.max(
        0,
        ...categories.map(
            category => category.totalAmount
        )
    );

    const topCategories = categories.filter(
        category =>
            highestAmount > 0 &&
            category.totalAmount === highestAmount
    );

    const topLabel = topCategories.length === 0
        ? "—"
        : topCategories.length === 1
            ? topCategories[0].categoryName
            : `${topCategories.length} causes tied`;

    updateText(
        "wgCategoryTotal",
        formatCurrency(currentTotal)
    );

    updateText(
        "wgCategorySupported",
        `${supported.length} of ${categories.length}`
    );

    updateText(
        "wgCategoryTop",
        topLabel
    );

    updateText(
        "wgCategoryCoverageValue",
        formatPercentage(coverage)
    );

    document.getElementById(
        "wgCategoryCoverageFill"
    ).style.width = `${coverage}%`;

    document.getElementById(
        "wgCategoryCoverageTrack"
    ).setAttribute(
        "aria-valuenow",
        String(Math.round(coverage * 100) / 100)
    );
}

// ==========================================
// Render Interactive Donut Chart
// ==========================================

function renderDonutChart(categories) {
    const container = document.getElementById(
        "wgCategoryChart"
    );

    container.replaceChildren();

    const svg = createSVGElement("svg", {
        viewBox: "0 0 260 260",
        class: "wg-category-svg",
        role: "group",
        "aria-label":
            "Interactive conservation contribution distribution"
    });

    // Background ring

    const background = createSVGElement("circle", {
        cx: CHART_CENTER,
        cy: CHART_CENTER,
        r: CHART_RADIUS,
        class: "wg-category-background-ring"
    });

    svg.appendChild(background);

    let offset = 0;

    // Draw each non-zero category

    categories.forEach(category => {
        if (
            category.totalAmount === 0 ||
            currentTotal === 0
        ) {
            return;
        }

        const length =
            category.totalAmount /
            currentTotal *
            CIRCUMFERENCE;

        const segment = createSVGElement("circle", {
            cx: CHART_CENTER,
            cy: CHART_CENTER,
            r: CHART_RADIUS,
            class: "wg-category-segment",

            stroke: getCategoryColor(
                category.categoryId
            ),

            "stroke-dasharray":
                `${length} ${Math.max(
                    0,
                    CIRCUMFERENCE - length
                )}`,

            "stroke-dashoffset": -offset,

            transform:
                `rotate(-90 ${CHART_CENTER} ${CHART_CENTER})`,

            tabindex: "0",
            role: "button",
            "aria-pressed": "false",

            "aria-label":
                `${category.categoryName}, ` +
                `${formatCurrency(category.totalAmount)}, ` +
                formatPercentage(category.percentage)
        });

        segment.dataset.categoryId =
            category.categoryId;

        const tooltip = createSVGElement("title");

        tooltip.textContent =
            `${category.categoryName}\n` +
            `${formatCurrency(category.totalAmount)}\n` +
            formatPercentage(category.percentage);

        segment.appendChild(tooltip);

        segment.addEventListener("click", () => {
            selectCategory(category.categoryId);
        });

        segment.addEventListener("keydown", event => {
            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();

                selectCategory(category.categoryId);
            }
        });

        svg.appendChild(segment);

        offset += length;
    });

    // Donut center amount

    const centerAmount = createSVGElement("text", {
        id: "wgCategoryCenterAmount",
        x: CHART_CENTER,
        y: 122,
        "text-anchor": "middle",
        class: "wg-category-center-amount"
    });

    centerAmount.textContent =
        formatCompactCurrency(currentTotal);

    // Donut center percentage

    const centerPercentage = createSVGElement("text", {
        id: "wgCategoryCenterPercentage",
        x: CHART_CENTER,
        y: 147,
        "text-anchor": "middle",
        class: "wg-category-center-percentage"
    });

    centerPercentage.textContent =
        currentTotal > 0 ? "100%" : "0%";

    // Donut center label

    const centerLabel = createSVGElement("text", {
        id: "wgCategoryCenterLabel",
        x: CHART_CENTER,
        y: 166,
        "text-anchor": "middle",
        class: "wg-category-center-label"
    });

    centerLabel.textContent = "Total Contributions";

    svg.append(
        centerAmount,
        centerPercentage,
        centerLabel
    );

    container.appendChild(svg);
}

// ==========================================
// Render Interactive Category Legend
// ==========================================

function renderCategoryLegend(categories) {
    const legend = document.getElementById(
        "wgCategoryLegend"
    );

    legend.replaceChildren();

    categories.forEach(category => {
        const button = createElement(
            "button",
            "wg-category-legend-item"
        );

        button.type = "button";

        button.dataset.categoryId =
            category.categoryId;

        button.setAttribute(
            "aria-pressed",
            "false"
        );

        const color = createElement(
            "span",
            "wg-category-color"
        );

        color.style.backgroundColor =
            getCategoryColor(category.categoryId);

        color.setAttribute("aria-hidden", "true");

        const information = createElement(
            "span",
            "wg-category-legend-information"
        );

        const name = createElement(
            "strong",
            "wg-category-legend-name",
            `${category.icon} ${category.categoryName}`
        );

        const count = createElement(
            "span",
            "wg-category-legend-count",
            `${category.donationCount} ` +
            `${category.donationCount === 1
                ? "donation"
                : "donations"}`
        );

        information.append(name, count);

        const values = createElement(
            "span",
            "wg-category-legend-values"
        );

        const amount = createElement(
            "strong",
            "wg-category-legend-amount",
            formatCurrency(category.totalAmount)
        );

        const percentage = createElement(
            "span",
            "wg-category-legend-percentage",
            formatPercentage(category.percentage)
        );

        values.append(amount, percentage);

        button.append(
            color,
            information,
            values
        );

        button.addEventListener("click", () => {
            selectCategory(category.categoryId);
        });

        legend.appendChild(button);
    });
}

// ==========================================
// Clear Private Category Information
// ==========================================

function clearCategorySection() {
    categorySection.hidden = true;

    currentCategories = [];
    currentTotal = 0;
    selectedCategoryId = null;
    activeOwnerId = undefined;

    renderCategorySummary([]);

    updateText(
        "wgCategorySupported",
        `0 of ${donationCategories.length}`
    );

    document.getElementById(
        "wgCategoryChart"
    ).replaceChildren();

    document.getElementById(
        "wgCategoryLegend"
    ).replaceChildren();

    const details = document.getElementById(
        "wgCategoryDetails"
    );

    details.replaceChildren();
    details.hidden = true;
}

// ==========================================
// Main Category Chart Rendering Function
// ==========================================

export function renderDonationCategoryChart() {
    if (!categorySection) {
        return;
    }

    const ownerId = getDonationOwner();

    // Member-only protection

    if (ownerId === null) {
        clearCategorySection();
        return;
    }

    // Reset selected category on account change

    if (activeOwnerId !== ownerId) {
        selectedCategoryId = null;
        activeOwnerId = ownerId;
    }

    // Reuse existing analytics engine

    const categories = getCategoryAnalytics();

    // Verify account consistency

    if (getDonationOwner() !== ownerId) {
        clearCategorySection();
        return;
    }

    currentCategories = categories;

    currentTotal = categories.reduce(
        (sum, category) =>
            sum + category.totalAmount,
        0
    );

    renderCategorySummary(categories);
    renderDonutChart(categories);
    renderCategoryLegend(categories);

    // Preserve selected cause when refreshing

    const previousCategory = categories.find(
        category =>
            category.categoryId === selectedCategoryId
    );

    const defaultCategory =
        previousCategory ||
        categories.find(
            category => category.totalAmount > 0
        ) ||
        categories[0];

    if (defaultCategory) {
        selectCategory(defaultCategory.categoryId);
    } else {
        const details = document.getElementById(
            "wgCategoryDetails"
        );

        details.replaceChildren();
        details.hidden = true;
    }

    categorySection.hidden = false;
}

// ==========================================
// Initialize Donation Category Chart
// ==========================================

function initializeDonationCategoryChart() {
    const dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        console.warn(
            "WildGuard category chart: dashboardContent not found."
        );

        return;
    }

    if (
        document.getElementById(
            "wgDonationCategories"
        )
    ) {
        return;
    }

    categorySection = createCategorySection();

    // Place chart below contribution growth graph

    const growthSection = document.getElementById(
        "wgContributionGrowth"
    );

    if (
        growthSection &&
        dashboardContent.contains(growthSection)
    ) {
        growthSection.after(categorySection);
    } else {
        dashboardContent.appendChild(categorySection);
    }

    renderDonationCategoryChart();

    // Update after successful donations

    window.addEventListener(
        "wildguard:donation-history-updated",
        renderDonationCategoryChart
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
            renderDonationCategoryChart();
        }
    });

    window.addEventListener(
        "pageshow",
        renderDonationCategoryChart
    );

    window.addEventListener(
        "focus",
        renderDonationCategoryChart
    );

    console.log(
        "WildGuard donation category chart initialized!"
    );

    console.log(
        "WildGuard interactive category selection initialized!"
    );

    console.log(
        "WildGuard category chart synchronization initialized!"
    );
}

// ==========================================
// Start Category Chart
// ==========================================

initializeDonationCategoryChart();
