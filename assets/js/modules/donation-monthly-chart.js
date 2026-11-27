
// ==========================================
// WildGuard - Monthly Donation Analysis
// Phase 2.3.7D
// ==========================================

import {
    getDonationOwner,
    getDonationHistory
} from "./donation-storage.js";

// ==========================================
// Configuration
// ==========================================

const SVG_NS = "http://www.w3.org/2000/svg";
const TIME_ZONE = "Asia/Kolkata";

const MONTHS = Object.freeze([
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
]);

const dateFormatter = new Intl.DateTimeFormat(
    "en-IN",
    {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "numeric"
    }
);

let monthlySection = null;
let activeOwnerId;
let selectedYear = null;
let selectedMonth = null;
let currentMonthlyData = [];
let currentYearTotal = 0;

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

function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
        timeZone: TIME_ZONE,
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function getDateParts(date) {
    const parts = dateFormatter.formatToParts(
        new Date(date)
    );

    return {
        year: Number(
            parts.find(p => p.type === "year").value
        ),
        month: Number(
            parts.find(p => p.type === "month").value
        ) - 1
    };
}

// ==========================================
// Monthly Data Processing
// ==========================================

export function getAvailableDonationYears(
    history = getDonationHistory()
) {
    const currentYear = getDateParts(
        new Date()
    ).year;

    const years = new Set([currentYear]);

    history.forEach(record => {
        years.add(
            getDateParts(record.createdAt).year
        );
    });

    return [...years].sort((a, b) => b - a);
}

export function buildMonthlyDonationData(
    year,
    history = getDonationHistory()
) {
    const months = MONTHS.map((name, index) => ({
        monthIndex: index,
        monthName: name,
        year: Number(year),
        totalAmount: 0,
        donationCount: 0,
        transactions: []
    }));

    history.forEach(record => {
        const date = getDateParts(
            record.createdAt
        );

        if (date.year !== Number(year)) {
            return;
        }

        const month = months[date.month];

        month.totalAmount += record.amount;
        month.donationCount++;
        month.transactions.push(record);
    });

    return months;
}

export function getYearlyDonationSummary(months) {
    const totalAmount = months.reduce(
        (sum, month) => sum + month.totalAmount,
        0
    );

    const totalDonations = months.reduce(
        (sum, month) => sum + month.donationCount,
        0
    );

    const activeMonths = months.filter(
        month => month.donationCount > 0
    ).length;

    const highestAmount = Math.max(
        0,
        ...months.map(month => month.totalAmount)
    );

    const highestMonths = months.filter(
        month =>
            highestAmount > 0 &&
            month.totalAmount === highestAmount
    );

    return {
        totalAmount,
        totalDonations,
        activeMonths,
        monthlyAverage: Math.round(totalAmount / 12),
        highestAmount,
        highestMonths
    };
}

// ==========================================
// Element Helpers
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
// Summary Card
// ==========================================

function createSummaryCard(id, label, value) {
    const card = createElement(
        "div",
        "wg-monthly-summary-card"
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
// Create Monthly Analysis Section
// ==========================================

function createMonthlySection() {
    const section = createElement(
        "section",
        "wg-monthly-section"
    );

    section.id = "wgMonthlyDonationAnalysis";
    section.hidden = true;

    section.setAttribute(
        "aria-labelledby",
        "wgMonthlyTitle"
    );

    const header = createElement(
        "div",
        "wg-monthly-header"
    );

    const title = createElement(
        "h2",
        "",
        "My Monthly Contribution Analysis"
    );

    title.id = "wgMonthlyTitle";

    header.append(
        title,
        createElement(
            "p",
            "",
            "Explore your conservation contribution patterns throughout the year."
        )
    );

    // Year selection

    const controls = createElement(
        "div",
        "wg-monthly-controls"
    );

    const yearLabel = createElement(
        "label",
        "",
        "Contribution Year"
    );

    yearLabel.htmlFor = "wgMonthlyYear";

    const yearSelect = createElement(
        "select",
        "wg-monthly-year-select"
    );

    yearSelect.id = "wgMonthlyYear";

    yearSelect.addEventListener("change", () => {
        selectedYear = Number(yearSelect.value);
        selectedMonth = null;

        renderMonthlyDonationAnalysis();
    });

    controls.append(yearLabel, yearSelect);

    // Yearly summary cards

    const summary = createElement(
        "div",
        "wg-monthly-summary"
    );

    summary.append(
        createSummaryCard(
            "wgMonthlyTotal",
            "Yearly Contributions",
            "₹0"
        ),
        createSummaryCard(
            "wgMonthlyCount",
            "Successful Donations",
            "0"
        ),
        createSummaryCard(
            "wgMonthlyAverage",
            "Monthly Average (12 Months)",
            "₹0"
        ),
        createSummaryCard(
            "wgMonthlyHighestMonth",
            "Highest Contributing Month",
            "—"
        ),
        createSummaryCard(
            "wgMonthlyActiveMonths",
            "Active Months",
            "0 of 12"
        ),
        createSummaryCard(
            "wgMonthlyHighestAmount",
            "Highest Monthly Contribution",
            "₹0"
        )
    );

    // Chart container

    const chart = createElement(
        "div",
        "wg-monthly-chart-container"
    );

    chart.id = "wgMonthlyChart";

    const instructions = createElement(
        "p",
        "wg-monthly-instructions",
        "Select any month to explore its contributions. Scroll horizontally if needed."
    );

    // Selected month details

    const details = createElement(
        "div",
        "wg-monthly-details"
    );

    details.id = "wgMonthlyDetails";
    details.setAttribute("aria-live", "polite");

    const disclaimer = createElement(
        "p",
        "wg-monthly-disclaimer",
        "All contributions are simulated. Monthly records are grouped using Indian Standard Time."
    );

    section.append(
        header,
        controls,
        summary,
        chart,
        instructions,
        details,
        disclaimer
    );

    return section;
}

// ==========================================
// Populate Year Dropdown
// ==========================================

function populateYearOptions(years) {
    const select = document.getElementById(
        "wgMonthlyYear"
    );

    select.replaceChildren();

    years.forEach(year => {
        const option = createElement(
            "option",
            "",
            String(year)
        );

        option.value = String(year);

        select.appendChild(option);
    });

    select.value = String(selectedYear);
}

// ==========================================
// Render Yearly Summary
// ==========================================

function renderYearlySummary(summary) {
    updateText(
        "wgMonthlyTotal",
        formatCurrency(summary.totalAmount)
    );

    updateText(
        "wgMonthlyCount",
        String(summary.totalDonations)
    );

    updateText(
        "wgMonthlyAverage",
        formatCurrency(summary.monthlyAverage)
    );

    const highestMonth =
        summary.highestMonths.length === 0
            ? "—"
            : summary.highestMonths.length === 1
                ? summary.highestMonths[0].monthName
                : `${summary.highestMonths.length} months tied`;

    updateText(
        "wgMonthlyHighestMonth",
        highestMonth
    );

    updateText(
        "wgMonthlyActiveMonths",
        `${summary.activeMonths} of 12`
    );

    updateText(
        "wgMonthlyHighestAmount",
        formatCurrency(summary.highestAmount)
    );
}

// ==========================================
// Selected Month Detail Row
// ==========================================

function createDetailRow(label, value) {
    const row = createElement(
        "div",
        "wg-monthly-detail-row"
    );

    row.append(
        createElement("span", "", label),
        createElement("strong", "", value)
    );

    return row;
}

// ==========================================
// Render Monthly Transaction List
// ==========================================

function createTransactionList(transactions) {
    const container = createElement(
        "div",
        "wg-monthly-transactions"
    );

    container.appendChild(
        createElement(
            "h4",
            "",
            "Monthly Transactions"
        )
    );

    const list = createElement(
        "div",
        "wg-monthly-transaction-list"
    );

    transactions.forEach(record => {
        const item = createElement(
            "article",
            "wg-monthly-transaction"
        );

        const information = createElement(
            "div",
            "wg-monthly-transaction-info"
        );

        information.append(
            createElement(
                "strong",
                "",
                record.categoryName
            ),
            createElement(
                "span",
                "",
                formatDate(record.createdAt)
            ),
            createElement(
                "span",
                "wg-monthly-transaction-id",
                record.transactionId
            )
        );

        const amount = createElement(
            "strong",
            "wg-monthly-transaction-amount",
            formatCurrency(record.amount)
        );

        item.append(information, amount);
        list.appendChild(item);
    });

    container.appendChild(list);

    return container;
}

// ==========================================
// Render Selected Month Details
// ==========================================

function renderMonthDetails(month) {
    const details = document.getElementById(
        "wgMonthlyDetails"
    );

    details.replaceChildren();

    const percentage = currentYearTotal > 0
        ? month.totalAmount / currentYearTotal * 100
        : 0;

    const average = month.donationCount > 0
        ? Math.round(
            month.totalAmount / month.donationCount
        )
        : 0;

    const highestDonation = month.transactions.reduce(
        (highest, record) =>
            Math.max(highest, record.amount),
        0
    );

    details.append(
        createElement(
            "h3",
            "",
            `${month.monthName} ${month.year}`
        ),
        createDetailRow(
            "Monthly Contributions",
            formatCurrency(month.totalAmount)
        ),
        createDetailRow(
            "Successful Donations",
            String(month.donationCount)
        ),
        createDetailRow(
            "Share of Yearly Contributions",
            `${percentage.toFixed(2)}%`
        ),
        createDetailRow(
            "Average Donation",
            formatCurrency(average)
        ),
        createDetailRow(
            "Highest Donation",
            formatCurrency(highestDonation)
        )
    );

    if (month.donationCount === 0) {
        const message = createElement(
            "p",
            "wg-monthly-empty",
            "No simulated donations were recorded for this month."
        );

        details.appendChild(message);
    } else {
        details.appendChild(
            createTransactionList(month.transactions)
        );
    }

    details.hidden = false;
}

// ==========================================
// Select Interactive Month
// ==========================================

function selectMonth(monthIndex) {
    const ownerId = getDonationOwner();

    if (
        ownerId === null ||
        ownerId !== activeOwnerId
    ) {
        renderMonthlyDonationAnalysis();
        return;
    }

    const month = currentMonthlyData.find(
        item => item.monthIndex === monthIndex
    );

    if (!month) {
        return;
    }

    selectedMonth = monthIndex;

    monthlySection.querySelectorAll(
        ".wg-monthly-bar-group"
    ).forEach(group => {
        const isSelected =
            Number(group.dataset.monthIndex) ===
            selectedMonth;

        group.classList.toggle(
            "is-selected",
            isSelected
        );

        group.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });

    renderMonthDetails(month);
}

// ==========================================
// Calculate Y-Axis Maximum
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
// Render Interactive Monthly Bar Chart
// ==========================================

function renderMonthlyChart(months) {
    const container = document.getElementById(
        "wgMonthlyChart"
    );

    container.replaceChildren();

    const width = 840;
    const height = 340;

    const padding = {
        top: 35,
        right: 25,
        bottom: 60,
        left: 95
    };

    const baseline = height - padding.bottom;

    const plotWidth =
        width - padding.left - padding.right;

    const plotHeight =
        baseline - padding.top;

    const columnWidth = plotWidth / 12;
    const barWidth = columnWidth * 0.58;

    const maximumAmount = getAxisMaximum(
        Math.max(
            0,
            ...months.map(month => month.totalAmount)
        )
    );

    const svg = createSVGElement("svg", {
        viewBox: `0 0 ${width} ${height}`,
        width,
        height,
        class: "wg-monthly-svg",
        role: "group",
        "aria-label":
            `Monthly simulated contributions for ${selectedYear}`
    });

    // Y-axis grid lines

    for (let i = 0; i <= 5; i++) {
        const value = maximumAmount * i / 5;

        const y =
            baseline -
            value / maximumAmount * plotHeight;

        const line = createSVGElement("line", {
            x1: padding.left,
            y1: y,
            x2: width - padding.right,
            y2: y,
            class: "wg-monthly-grid-line"
        });

        const label = createSVGElement("text", {
            x: padding.left - 12,
            y: y + 4,
            "text-anchor": "end",
            class: "wg-monthly-axis-label"
        });

        label.textContent =
            formatCompactCurrency(value);

        svg.append(line, label);
    }

    // Monthly bars

    months.forEach(month => {
        const x =
            padding.left +
            month.monthIndex * columnWidth +
            (columnWidth - barWidth) / 2;

        const barHeight =
            month.totalAmount /
            maximumAmount *
            plotHeight;

        const group = createSVGElement("g", {
            class: "wg-monthly-bar-group",
            tabindex: "0",
            role: "button",
            "aria-pressed": "false",
            "aria-label":
                `${month.monthName}, ` +
                `${formatCurrency(month.totalAmount)}, ` +
                `${month.donationCount} donations`
        });

        group.dataset.monthIndex =
            String(month.monthIndex);

        group.dataset.amount =
            String(month.totalAmount);

        const tooltip = createSVGElement("title");

        tooltip.textContent =
            `${month.monthName} ${month.year}\n` +
            `${formatCurrency(month.totalAmount)}\n` +
            `${month.donationCount} successful donations`;

        // Transparent hit area also makes
        // zero-contribution months selectable.

        const hitArea = createSVGElement("rect", {
            x: x - 5,
            y: padding.top,
            width: barWidth + 10,
            height: plotHeight + 30,
            rx: 4,
            class: "wg-monthly-hit-area"
        });

        const bar = createSVGElement("rect", {
            x,
            y: baseline - barHeight,
            width: barWidth,
            height: barHeight,
            rx: 4,
            class: "wg-monthly-bar"
        });

        // Separate marker for zero-value months

        if (month.totalAmount === 0) {
            const marker = createSVGElement("line", {
                x1: x,
                y1: baseline,
                x2: x + barWidth,
                y2: baseline,
                class: "wg-monthly-zero-marker"
            });

            group.appendChild(marker);
        }

        const label = createSVGElement("text", {
            x: x + barWidth / 2,
            y: baseline + 23,
            "text-anchor": "middle",
            class: "wg-monthly-month-label"
        });

        label.textContent =
            month.monthName.slice(0, 3);

        group.append(
            tooltip,
            hitArea,
            bar,
            label
        );

        group.addEventListener("click", () => {
            selectMonth(month.monthIndex);
        });

        group.addEventListener("keydown", event => {
            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();

                selectMonth(month.monthIndex);
            }
        });

        svg.appendChild(group);
    });

    const axisTitle = createSVGElement("text", {
        x: padding.left + plotWidth / 2,
        y: height - 10,
        "text-anchor": "middle",
        class: "wg-monthly-axis-title"
    });

    axisTitle.textContent =
        `Contribution Months — ${selectedYear}`;

    svg.appendChild(axisTitle);
    container.appendChild(svg);
}

// ==========================================
// Clear Private Monthly Information
// ==========================================

function clearMonthlySection() {
    monthlySection.hidden = true;

    activeOwnerId = undefined;
    selectedYear = null;
    selectedMonth = null;
    currentMonthlyData = [];
    currentYearTotal = 0;

    renderYearlySummary(
        getYearlyDonationSummary([])
    );

    document.getElementById(
        "wgMonthlyYear"
    ).replaceChildren();

    document.getElementById(
        "wgMonthlyChart"
    ).replaceChildren();

    const details = document.getElementById(
        "wgMonthlyDetails"
    );

    details.replaceChildren();
    details.hidden = true;
}

// ==========================================
// Main Monthly Analysis Renderer
// ==========================================

export function renderMonthlyDonationAnalysis() {
    if (!monthlySection) {
        return;
    }

    const ownerId = getDonationOwner();

    // Member-only protection

    if (ownerId === null) {
        clearMonthlySection();
        return;
    }

    // Reset selections on account change

    if (activeOwnerId !== ownerId) {
        activeOwnerId = ownerId;
        selectedYear = null;
        selectedMonth = null;
    }

    const history = getDonationHistory();
    const years = getAvailableDonationYears(history);

    const currentDate = getDateParts(new Date());

    if (!years.includes(selectedYear)) {
        selectedYear = currentDate.year;
        selectedMonth = null;
    }

    const months = buildMonthlyDonationData(
        selectedYear,
        history
    );

    const summary = getYearlyDonationSummary(months);

    // Verify account consistency

    if (getDonationOwner() !== ownerId) {
        clearMonthlySection();
        return;
    }

    currentMonthlyData = months;
    currentYearTotal = summary.totalAmount;

    populateYearOptions(years);
    renderYearlySummary(summary);
    renderMonthlyChart(months);

    // Select the latest active month by default.
    // Otherwise select the current month or January.

    if (
        selectedMonth === null ||
        selectedMonth < 0 ||
        selectedMonth > 11
    ) {
        const activeMonth = [...months]
            .reverse()
            .find(month => month.donationCount > 0);

        selectedMonth =
            activeMonth?.monthIndex ??
            (
                selectedYear === currentDate.year
                    ? currentDate.month
                    : 0
            );
    }

    selectMonth(selectedMonth);

    monthlySection.hidden = false;
}

// ==========================================
// Initialize Monthly Donation Analysis
// ==========================================

function initializeMonthlyDonationAnalysis() {
    const dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        console.warn(
            "WildGuard monthly chart: dashboardContent not found."
        );

        return;
    }

    if (
        document.getElementById(
            "wgMonthlyDonationAnalysis"
        )
    ) {
        return;
    }

    monthlySection = createMonthlySection();

    // Place below category-wise donation chart

    const categorySection = document.getElementById(
        "wgDonationCategories"
    );

    if (
        categorySection &&
        dashboardContent.contains(categorySection)
    ) {
        categorySection.after(monthlySection);
    } else {
        dashboardContent.appendChild(monthlySection);
    }

    renderMonthlyDonationAnalysis();

    // Successful donation synchronization

    window.addEventListener(
        "wildguard:donation-history-updated",
        renderMonthlyDonationAnalysis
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
            renderMonthlyDonationAnalysis();
        }
    });

    window.addEventListener(
        "pageshow",
        renderMonthlyDonationAnalysis
    );

    window.addEventListener(
        "focus",
        renderMonthlyDonationAnalysis
    );

    console.log(
        "WildGuard monthly donation analysis initialized!"
    );

    console.log(
        "WildGuard interactive monthly chart initialized!"
    );

    console.log(
        "WildGuard yearly contribution filtering initialized!"
    );

    console.log(
        "WildGuard monthly donation synchronization initialized!"
    );
}

// ==========================================
// Start Monthly Donation Analysis
// ==========================================

initializeMonthlyDonationAnalysis();
