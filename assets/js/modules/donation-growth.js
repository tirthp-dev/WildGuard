
// ==========================================
// WildGuard - Contribution Growth Graph
// Phase 2.3.7B
// ==========================================

import {
    getContributionGrowth
} from "./donation-analytics.js";

import {
    getDonationOwner
} from "./donation-storage.js";

// ==========================================
// Graph Configuration
// ==========================================

const SVG_NS = "http://www.w3.org/2000/svg";

const GRAPH_HEIGHT = 320;

const GRAPH_PADDING = {
    top: 30,
    right: 35,
    bottom: 55,
    left: 95
};

let growthSection = null;
let activeOwnerId;
let selectedTransactionId = null;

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

function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatAxisAmount(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        notation: "compact",
        maximumFractionDigits: 1
    }).format(amount);
}

// ==========================================
// HTML Element Helper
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
// SVG Element Helper
// ==========================================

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

// ==========================================
// Create Graph Section
// ==========================================

function createGrowthSection() {
    const section = createElement(
        "section",
        "wg-growth-section"
    );

    section.id = "wgContributionGrowth";
    section.hidden = true;

    section.setAttribute(
        "aria-labelledby",
        "wgGrowthTitle"
    );

    const header = createElement(
        "div",
        "wg-growth-header"
    );

    const title = createElement(
        "h2",
        "",
        "My Contribution Growth"
    );

    title.id = "wgGrowthTitle";

    const subtitle = createElement(
        "p",
        "",
        "Track your conservation contribution journey over time."
    );

    header.append(title, subtitle);

    // Graph summary cards

    const summary = createElement(
        "div",
        "wg-growth-summary"
    );

    const totalCard = createElement(
        "div",
        "wg-growth-summary-card"
    );

    const totalLabel = createElement(
        "span",
        "",
        "Total Contributions"
    );

    const totalValue = createElement(
        "strong",
        "",
        "₹0"
    );

    totalValue.id = "wgGrowthTotal";

    totalCard.append(totalLabel, totalValue);

    const countCard = createElement(
        "div",
        "wg-growth-summary-card"
    );

    const countLabel = createElement(
        "span",
        "",
        "Successful Donations"
    );

    const countValue = createElement(
        "strong",
        "",
        "0"
    );

    countValue.id = "wgGrowthCount";

    countCard.append(countLabel, countValue);

    summary.append(totalCard, countCard);

    // Scrollable graph container

    const graphContainer = createElement(
        "div",
        "wg-growth-chart-container"
    );

    graphContainer.id = "wgGrowthChart";

    const instructions = createElement(
        "p",
        "wg-growth-instructions",
        "Select any donation point to view its details. Scroll horizontally if needed."
    );

    instructions.id = "wgGrowthInstructions";

    // Selected donation information

    const details = createElement(
        "div",
        "wg-growth-details"
    );

    details.id = "wgGrowthDetails";

    details.setAttribute("aria-live", "polite");

    // Educational disclaimer

    const disclaimer = createElement(
        "p",
        "wg-growth-disclaimer",
        "All contributions are simulated for educational purposes. No real money has been transferred."
    );

    section.append(
        header,
        summary,
        graphContainer,
        instructions,
        details,
        disclaimer
    );

    return section;
}

// ==========================================
// Create Donation Detail Row
// ==========================================

function createDetailRow(label, value) {
    const row = createElement(
        "div",
        "wg-growth-detail-row"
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

    row.append(labelElement, valueElement);

    return row;
}

// ==========================================
// Render Selected Donation Details
// ==========================================

function renderSelectedDonation(record) {
    const details = document.getElementById(
        "wgGrowthDetails"
    );

    if (!details) {
        return;
    }

    details.replaceChildren();

    const title = createElement(
        "h3",
        "",
        `Donation #${record.donationNumber}`
    );

    details.append(
        title,

        createDetailRow(
            "Donation Date",
            formatDate(record.date)
        ),

        createDetailRow(
            "Donation Amount",
            formatCurrency(record.amount)
        ),

        createDetailRow(
            "Cumulative Contributions",
            formatCurrency(record.cumulativeAmount)
        ),

        createDetailRow(
            "Conservation Cause",
            record.categoryName
        ),

        createDetailRow(
            "Transaction ID",
            record.transactionId
        )
    );

    details.hidden = false;
}

// ==========================================
// Select Interactive Graph Point
// ==========================================

function selectGraphPoint(record) {
    // Prevent stale account information

    if (
        getDonationOwner() === null ||
        getDonationOwner() !== activeOwnerId
    ) {
        renderDonationGrowth();
        return;
    }

    selectedTransactionId = record.transactionId;

    const graphPoints = growthSection.querySelectorAll(
        ".wg-growth-point"
    );

    graphPoints.forEach(point => {
        const isSelected =
            point.dataset.transactionId ===
            selectedTransactionId;

        point.classList.toggle(
            "is-selected",
            isSelected
        );

        point.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });

    renderSelectedDonation(record);
}

// ==========================================
// Calculate Graph Axis Maximum
// ==========================================

function getAxisMaximum(amount) {
    const safeAmount = Math.max(100, amount);

    const magnitude = Math.pow(
        10,
        Math.floor(Math.log10(safeAmount))
    );

    const normalized = safeAmount / magnitude;

    const rounded = [1, 2, 2.5, 5, 10].find(
        value => value >= normalized
    ) || 10;

    return rounded * magnitude;
}

// ==========================================
// Render Empty Graph
// ==========================================

function renderEmptyGraph(container) {
    const empty = createElement(
        "div",
        "wg-growth-empty"
    );

    const icon = createElement(
        "span",
        "wg-growth-empty-icon",
        "🌱"
    );

    icon.setAttribute("aria-hidden", "true");

    const title = createElement(
        "h3",
        "",
        "Your Contribution Journey Starts Here"
    );

    const message = createElement(
        "p",
        "",
        "Complete your first simulated donation to see your contribution growth graph."
    );

    const link = createElement(
        "a",
        "wg-growth-donate-btn",
        "Make a Donation"
    );

    link.href = "mocroproject_donation.html";

    empty.append(icon, title, message, link);

    container.appendChild(empty);
}

// ==========================================
// Render Interactive SVG Graph
// ==========================================

function renderGrowthGraph(records) {
    const container = document.getElementById(
        "wgGrowthChart"
    );

    const details = document.getElementById(
        "wgGrowthDetails"
    );

    const instructions = document.getElementById(
        "wgGrowthInstructions"
    );

    container.replaceChildren();

    // Empty donation history

    if (records.length === 0) {
        renderEmptyGraph(container);

        details.replaceChildren();
        details.hidden = true;
        instructions.hidden = true;

        selectedTransactionId = null;

        return;
    }

    instructions.hidden = false;

    // Expand the graph for longer histories

    const width = Math.max(
        680,
        records.length * 75 + 130
    );

    const height = GRAPH_HEIGHT;

    const plotWidth =
        width -
        GRAPH_PADDING.left -
        GRAPH_PADDING.right;

    const plotHeight =
        height -
        GRAPH_PADDING.top -
        GRAPH_PADDING.bottom;

    const baseline =
        height - GRAPH_PADDING.bottom;

    const maximumAmount = getAxisMaximum(
        records.at(-1).cumulativeAmount
    );

    const svg = createSVGElement("svg", {
        viewBox: `0 0 ${width} ${height}`,
        width: width,
        height: height,
        class: "wg-growth-svg",
        role: "group",
        "aria-label":
            "Interactive cumulative contribution growth graph"
    });

    // Y-axis grid lines and labels

    const gridSteps = 5;

    for (let i = 0; i <= gridSteps; i++) {
        const value =
            maximumAmount * i / gridSteps;

        const y =
            baseline -
            (value / maximumAmount) * plotHeight;

        const line = createSVGElement("line", {
            x1: GRAPH_PADDING.left,
            y1: y,
            x2: width - GRAPH_PADDING.right,
            y2: y,
            class: "wg-growth-grid-line"
        });

        const label = createSVGElement("text", {
            x: GRAPH_PADDING.left - 12,
            y: y + 4,
            "text-anchor": "end",
            class: "wg-growth-axis-label"
        });

        label.textContent = formatAxisAmount(value);

        svg.append(line, label);
    }

    // Graph coordinates

    const coordinates = records.map(
        (record, index) => ({
            record,

            x: records.length === 1
                ? GRAPH_PADDING.left + plotWidth / 2
                : GRAPH_PADDING.left +
                    (index / (records.length - 1)) *
                    plotWidth,

            y: baseline -
                (
                    record.cumulativeAmount /
                    maximumAmount
                ) * plotHeight
        })
    );

    // Shaded contribution growth area

    if (coordinates.length > 1) {
        const first = coordinates[0];
        const last = coordinates.at(-1);

        const areaPath = [
            `M ${first.x} ${baseline}`,

            ...coordinates.map(
                point => `L ${point.x} ${point.y}`
            ),

            `L ${last.x} ${baseline}`,

            "Z"
        ].join(" ");

        const area = createSVGElement("path", {
            d: areaPath,
            class: "wg-growth-area"
        });

        svg.appendChild(area);

        // Contribution growth line

        const linePath = coordinates.map(
            (point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        ).join(" ");

        const growthLine = createSVGElement(
            "path",
            {
                d: linePath,
                class: "wg-growth-line"
            }
        );

        svg.appendChild(growthLine);
    }

    // Interactive donation points

    coordinates.forEach(point => {
        const { record, x, y } = point;

        const group = createSVGElement("g", {
            class: "wg-growth-point",
            tabindex: "0",
            role: "button",
            "aria-pressed": "false",

            "aria-label":
                `Donation ${record.donationNumber}, ` +
                `${formatCurrency(record.amount)}, ` +
                `cumulative ${formatCurrency(record.cumulativeAmount)}`
        });

        group.dataset.transactionId =
            record.transactionId;

        const tooltip = createSVGElement("title");

        tooltip.textContent =
            `Donation #${record.donationNumber}\n` +
            `Amount: ${formatCurrency(record.amount)}\n` +
            `Total: ${formatCurrency(record.cumulativeAmount)}`;

        const hitArea = createSVGElement("circle", {
            cx: x,
            cy: y,
            r: 18,
            class: "wg-growth-hit-area"
        });

        const focusRing = createSVGElement("circle", {
            cx: x,
            cy: y,
            r: 13,
            class: "wg-growth-focus-ring"
        });

        const circle = createSVGElement("circle", {
            cx: x,
            cy: y,
            r: 6,
            class: "wg-growth-dot"
        });

        const label = createSVGElement("text", {
            x: x,
            y: baseline + 24,
            "text-anchor": "middle",
            class: "wg-growth-axis-label"
        });

        label.textContent =
            `#${record.donationNumber}`;

        group.append(
            tooltip,
            hitArea,
            focusRing,
            circle
        );

        group.addEventListener("click", () => {
            selectGraphPoint(record);
        });

        group.addEventListener("keydown", event => {
            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();

                selectGraphPoint(record);
            }
        });

        svg.append(group, label);
    });

    // X-axis title

    const axisTitle = createSVGElement("text", {
        x: GRAPH_PADDING.left + plotWidth / 2,
        y: height - 8,
        "text-anchor": "middle",
        class: "wg-growth-axis-title"
    });

    axisTitle.textContent = "Donation Number";

    svg.appendChild(axisTitle);

    container.appendChild(svg);

    // Restore selected donation or select latest

    const selectedRecord = records.find(
        record =>
            record.transactionId === selectedTransactionId
    ) || records.at(-1);

    selectGraphPoint(selectedRecord);
}

// ==========================================
// Clear Private Graph Information
// ==========================================

function clearGrowthSection() {
    growthSection.hidden = true;

    document.getElementById(
        "wgGrowthTotal"
    ).textContent = "₹0";

    document.getElementById(
        "wgGrowthCount"
    ).textContent = "0";

    document.getElementById(
        "wgGrowthChart"
    ).replaceChildren();

    const details = document.getElementById(
        "wgGrowthDetails"
    );

    details.replaceChildren();
    details.hidden = true;

    selectedTransactionId = null;
    activeOwnerId = undefined;
}

// ==========================================
// Main Graph Rendering Function
// ==========================================

export function renderDonationGrowth() {
    if (!growthSection) {
        return;
    }

    const ownerId = getDonationOwner();

    // Member-only graph protection

    if (ownerId === null) {
        clearGrowthSection();
        return;
    }

    // Reset selected point when account changes

    if (activeOwnerId !== ownerId) {
        selectedTransactionId = null;
        activeOwnerId = ownerId;
    }

    // Reuse existing analytics engine

    const records = getContributionGrowth();

    // Verify account consistency

    if (getDonationOwner() !== ownerId) {
        clearGrowthSection();
        return;
    }

    const totalAmount =
        records.at(-1)?.cumulativeAmount ?? 0;

    document.getElementById(
        "wgGrowthTotal"
    ).textContent = formatCurrency(totalAmount);

    document.getElementById(
        "wgGrowthCount"
    ).textContent = String(records.length);

    renderGrowthGraph(records);

    growthSection.hidden = false;
}

// ==========================================
// Initialize Contribution Growth Graph
// ==========================================

function initializeDonationGrowth() {
    const dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        console.warn(
            "WildGuard growth graph: dashboardContent not found."
        );

        return;
    }

    if (document.getElementById("wgContributionGrowth")) {
        return;
    }

    growthSection = createGrowthSection();

    // Position graph below donation history

    const donationHistory = document.getElementById(
        "wgDonationHistory"
    );

    if (
        donationHistory &&
        dashboardContent.contains(donationHistory)
    ) {
        donationHistory.after(growthSection);
    } else {
        dashboardContent.appendChild(growthSection);
    }

    renderDonationGrowth();

    // Update after successful donations

    window.addEventListener(
        "wildguard:donation-history-updated",
        renderDonationGrowth
    );

    // Synchronize across browser tabs

    window.addEventListener("storage", event => {
        if (
            event.key === null ||
            event.key === "wildguard_session_v1" ||
            event.key === "wildguard_users_v1" ||
            event.key.startsWith(
                "wildguard_donation_history_"
            )
        ) {
            renderDonationGrowth();
        }
    });

    window.addEventListener(
        "pageshow",
        renderDonationGrowth
    );

    window.addEventListener(
        "focus",
        renderDonationGrowth
    );

    console.log(
        "WildGuard contribution growth graph initialized!"
    );

    console.log(
        "WildGuard interactive donation points initialized!"
    );

    console.log(
        "WildGuard contribution graph synchronization initialized!"
    );
}

// ==========================================
// Start Contribution Growth Graph
// ==========================================

initializeDonationGrowth();
