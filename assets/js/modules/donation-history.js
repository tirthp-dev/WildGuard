
// ==========================================
// WildGuard - Donation History Interface
// Phase 2.3.6B
// ==========================================

import {

    getDonationOwner,

    getDonationOwnerName,

    getDonationHistory,

    getDonationStatistics

} from "./donation-storage.js";


import {

    donationCategories

} from "../data/donation-data.js";

import {
    downloadDonationReceipt,
    printDonationReceipt
} from "./donation-receipt.js";

import {
    getDonationById
} from "./donation-storage.js";


// ==========================================
// DOM Elements
// ==========================================

const historySection = document.getElementById(

    "wgDonationHistory"

);

const historyOwner = document.getElementById(

    "wgHistoryOwner"

);

const historyTotalAmount = document.getElementById(

    "wgHistoryTotalAmount"

);

const historyTotalCount = document.getElementById(

    "wgHistoryTotalCount"

);

const historyRecordCount = document.getElementById(

    "wgHistoryRecordCount"

);

const historyList = document.getElementById(

    "wgHistoryList"

);


// ==========================================
// Donation History Filter Elements
// ==========================================

const historySearch = document.getElementById(
    "wgHistorySearch"
);

const historyCategoryFilter = document.getElementById(
    "wgHistoryCategoryFilter"
);

const historyPaymentFilter = document.getElementById(
    "wgHistoryPaymentFilter"
);

const historySort = document.getElementById(
    "wgHistorySort"
);

const historyResetFilters = document.getElementById(
    "wgHistoryResetFilters"
);


// ==========================================
// Donation Payment Methods
// ==========================================

const HISTORY_PAYMENT_METHODS = Object.freeze({

    cash: "Cash",

    debit: "Debit Card",

    credit: "Credit Card",

    mobilewallets: "Mobile Wallet",

    banktransfer: "Bank Transfer / NEFT",

    checks: "Cheque",

    upi: "UPI"

});


// Track the currently displayed account

let lastHistoryOwnerId;

const isMemberOnlyHistory =
    historySection?.dataset.memberOnly === "true";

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
// Format Transaction Date
// ==========================================

function formatDonationDate(date) {

    return new Date(date).toLocaleString("en-IN", {

        day: "numeric",

        month: "long",

        year: "numeric",

        hour: "2-digit",

        minute: "2-digit"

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
// Retrieve Donation Category Icon
// ==========================================

function getCategoryIcon(categoryId) {

    const category = donationCategories.find(

        item => item.id === categoryId

    );

    return category ? category.icon : "🌍";

}


// ==========================================
// Create Transaction Detail Row
// ==========================================

function createDetailRow(

    label,

    value,

    extraClass = ""

) {

    const row = createElement(

        "div",

        "wg-history-detail-row"

    );

    const labelElement = createElement(

        "span",

        "wg-history-detail-label",

        label

    );

    const valueElement = createElement(

        "strong",

        "wg-history-detail-value",

        value

    );

    if (extraClass) {

        valueElement.classList.add(extraClass);

    }

    row.append(

        labelElement,

        valueElement

    );

    return row;

}


// ==========================================
// Handle Historical Receipt Recovery
// ==========================================

function handleHistoricalReceipt(
    transactionId,
    action,
    messageElement
) {
    messageElement.textContent = "";
    messageElement.classList.remove("is-error");

    // Retrieve the transaction from the current account
    const record = getDonationById(transactionId);

    if (!record) {
        messageElement.textContent =
            "This transaction is no longer available for the current account.";

        messageElement.classList.add("is-error");
        return;
    }

    try {
        if (action === "download") {
            downloadDonationReceipt(
                record,
                record.donorName
            );

            messageElement.textContent =
                "Receipt download requested successfully.";
        } else if (action === "print") {
            printDonationReceipt(
                record,
                record.donorName
            );

            messageElement.textContent =
                "Receipt opened. Use Ctrl + P to print.";
        }
    } catch (error) {
        console.error(
            "WildGuard historical receipt error:",
            error
        );

        messageElement.textContent =
            "Unable to open the receipt. Please try again and check your browser settings.";

        messageElement.classList.add("is-error");
    }
}

// ==========================================
// Create Historical Receipt Buttons
// ==========================================

function createReceiptActions(record) {
    const container = createElement(
        "div",
        "wg-history-receipt-container"
    );

    const actions = createElement(
        "div",
        "wg-history-receipt-actions"
    );

    const message = createElement(
        "p",
        "wg-history-receipt-message",
        ""
    );

    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");

    // Download Receipt Button
    const downloadButton = createElement(
        "button",
        "wg-history-receipt-btn wg-history-download-btn",
        "Download Receipt"
    );

    downloadButton.type = "button";

    downloadButton.addEventListener("click", () => {
        handleHistoricalReceipt(
            record.transactionId,
            "download",
            message
        );
    });

    // Print Receipt Button
    const printButton = createElement(
        "button",
        "wg-history-receipt-btn wg-history-print-btn",
        "Print Receipt"
    );

    printButton.type = "button";

    printButton.addEventListener("click", () => {
        handleHistoricalReceipt(
            record.transactionId,
            "print",
            message
        );
    });

    actions.append(
        downloadButton,
        printButton
    );

    container.append(
        actions,
        message
    );

    return container;
}


// ==========================================
// Create Individual Donation Card
// ==========================================

function createDonationCard(record) {

    const card = createElement(

        "article",

        "wg-history-card"

    );

    card.dataset.transactionId =

        record.transactionId;


    // Card Header

    const header = createElement(

        "div",

        "wg-history-card-header"

    );


    // Donation Category Icon

    const icon = createElement(

        "span",

        "wg-history-icon",

        getCategoryIcon(record.categoryId)

    );

    icon.setAttribute(

        "aria-hidden",

        "true"

    );


    // Donation Category Information

    const category = createElement(

        "div",

        "wg-history-category"

    );

    const categoryName = createElement(

        "h3",

        "",

        record.categoryName

    );

    const date = createElement(

        "p",

        "wg-history-date",

        formatDonationDate(record.createdAt)

    );

    category.append(

        categoryName,

        date

    );


    // Donation Amount

    const amount = createElement(

        "strong",

        "wg-history-amount",

        formatCurrency(record.amount)

    );

    header.append(

        icon,

        category,

        amount

    );


    // Transaction Information

    const details = createElement(

        "div",

        "wg-history-details"

    );

    details.append(

        createDetailRow(

            "Donor Name",

            record.donorName

        ),

        createDetailRow(

            "Payment Method",

            record.paymentLabel + " (Demo)"

        ),

        createDetailRow(

            "Transaction Status",

            "✓ Simulated Success",

            "wg-history-success"

        )

    );


    // Transaction ID

    const transactionId = createElement(

        "p",

        "wg-history-transaction-id",

        "Transaction ID: " + record.transactionId

    );


// Create Historical Receipt Actions

const receiptActions = createReceiptActions(record);

// Assemble Donation Card

card.append(
    header,
    details,
    transactionId,
    receiptActions
);

return card;

}


// ==========================================
// Render Empty Donation History
// ==========================================

function renderEmptyHistory() {

    const emptyState = createElement(

        "div",

        "wg-history-empty"

    );

    const icon = createElement(

        "span",

        "wg-history-empty-icon",

        "🌱"

    );

    icon.setAttribute(

        "aria-hidden",

        "true"

    );

    const heading = createElement(

        "h3",

        "",

        "No Donations Yet"

    );

    const description = createElement(

        "p",

        "",

        "Complete your first simulated donation " +

        "to start your wildlife conservation journey."

    );

    emptyState.append(

        icon,

        heading,

        description

    );

    historyList.appendChild(emptyState);

}


// ==========================================
// Render Donation Statistics
// ==========================================

function renderDonationStatistics(history) {

    const statistics = getDonationStatistics(

        history

    );

    historyTotalAmount.textContent =

        formatCurrency(statistics.totalAmount);

    historyTotalCount.textContent =

        String(statistics.totalDonations);

}


// ==========================================
// Render Current Donation Owner
// ==========================================

function renderDonationOwner() {

    const ownerId = getDonationOwner();

    const ownerName = getDonationOwnerName();

    historyOwner.textContent = ownerId

        ? `Viewing donation history: ${ownerName} (Demo Member)`

        : "Viewing donation history: Guest (Shared Browser History)";

}



// ==========================================
// Populate Donation Filter Options
// ==========================================

function populateHistoryFilters() {

    // Remove existing category options

    historyCategoryFilter.replaceChildren();


    // Add default category option

    const allCategories = createElement(
        "option",
        "",
        "All Causes"
    );

    allCategories.value = "all";

    historyCategoryFilter.appendChild(
        allCategories
    );


    // Add all donation categories dynamically

    donationCategories.forEach(category => {

        const option = createElement(
            "option",
            "",
            category.name
        );

        option.value = category.id;

        historyCategoryFilter.appendChild(
            option
        );

    });


    // Remove existing payment options

    historyPaymentFilter.replaceChildren();


    // Add default payment option

    const allPayments = createElement(
        "option",
        "",
        "All Methods"
    );

    allPayments.value = "all";

    historyPaymentFilter.appendChild(
        allPayments
    );


    // Add all payment methods dynamically

    Object.entries(HISTORY_PAYMENT_METHODS)

        .forEach(([value, label]) => {

            const option = createElement(
                "option",
                "",
                label
            );

            option.value = value;

            historyPaymentFilter.appendChild(
                option
            );

        });

}


// ==========================================
// Search, Filter and Sort Transactions
// ==========================================

function filterAndSortDonations(history) {

    // Retrieve current search value

    const searchQuery = historySearch.value

        .trim()

        .toLowerCase();


    // Retrieve selected filters

    const selectedCategory =
        historyCategoryFilter.value;

    const selectedPayment =
        historyPaymentFilter.value;

    const selectedSort =
        historySort.value;


    // Apply Search and Filters

    const filteredHistory = history.filter(record => {

        // Searchable transaction information

        const searchableText = [

            record.transactionId,

            record.donorName,

            record.categoryName

        ].join(" ").toLowerCase();


        // Check search query

        const matchesSearch =

            searchQuery === "" ||

            searchableText.includes(searchQuery);


        // Check donation category

        const matchesCategory =

            selectedCategory === "all" ||

            record.categoryId === selectedCategory;


        // Check payment method

        const matchesPayment =

            selectedPayment === "all" ||

            record.paymentMethod === selectedPayment;


        // All active conditions must match

        return (

            matchesSearch &&

            matchesCategory &&

            matchesPayment

        );

    });


    // Sort Matching Transactions

    filteredHistory.sort((a, b) => {

        const newestFirst =

            Date.parse(b.createdAt) -

            Date.parse(a.createdAt);

        switch (selectedSort) {

            case "oldest":

                return Date.parse(a.createdAt) -

                       Date.parse(b.createdAt);


            case "highest":

                return b.amount - a.amount ||

                       newestFirst;


            case "lowest":

                return a.amount - b.amount ||

                       newestFirst;


            case "newest":

            default:

                return newestFirst;

        }

    });

    return filteredHistory;

}


// ==========================================
// Reset Filter Control Values
// ==========================================

function resetHistoryFilterValues() {

    historySearch.value = "";

    historyCategoryFilter.value = "all";

    historyPaymentFilter.value = "all";

    historySort.value = "newest";

}


// ==========================================
// Reset Filters and Refresh History
// ==========================================

function resetDonationHistoryFilters() {

    resetHistoryFilterValues();

    renderDonationHistory();

}


// ==========================================
// Render No Matching Transactions
// ==========================================

function renderNoMatchingDonations() {

    const emptyState = createElement(

        "div",

        "wg-history-no-results"

    );


    const icon = createElement(

        "span",

        "wg-history-no-results-icon",

        "🔍"

    );

    icon.setAttribute("aria-hidden", "true");


    const heading = createElement(

        "h3",

        "",

        "No Matching Donations"

    );


    const description = createElement(

        "p",

        "",

        "Try changing your search or resetting the filters."

    );


    const resetButton = createElement(

        "button",

        "wg-history-reset-btn",

        "Reset Filters"

    );

    resetButton.type = "button";

    resetButton.addEventListener(

        "click",

        resetDonationHistoryFilters

    );


    emptyState.append(

        icon,

        heading,

        description,

        resetButton

    );

    historyList.appendChild(emptyState);

}


// ==========================================
// Initialize Filter Event Listeners
// ==========================================

function initializeHistoryFilters() {

    populateHistoryFilters();

    resetHistoryFilterValues();


    // Live Search

    historySearch.addEventListener(

        "input",

        renderDonationHistory

    );


    // Category Filter

    historyCategoryFilter.addEventListener(

        "change",

        renderDonationHistory

    );


    // Payment Filter

    historyPaymentFilter.addEventListener(

        "change",

        renderDonationHistory

    );


    // Sorting

    historySort.addEventListener(

        "change",

        renderDonationHistory

    );


    // Reset Filters

    historyResetFilters.addEventListener(

        "click",

        resetDonationHistoryFilters

    );


    console.log(

        "WildGuard donation history filters initialized!"

    );

}


// ==========================================
// Render Complete Donation History
// ==========================================


export function renderDonationHistory() {

    if (

        !historySection ||

        !historyOwner ||

        !historyTotalAmount ||

        !historyTotalCount ||

        !historyRecordCount ||

        !historyList ||

        !historySearch ||

        !historyCategoryFilter ||

        !historyPaymentFilter ||

        !historySort

    ) {

        return;

    }


    // ======================================
    // Check Current Donation Owner
    // ======================================

    
const currentOwnerId = getDonationOwner();

// ==========================================
// Member-Only Dashboard Protection
// ==========================================

if (isMemberOnlyHistory && currentOwnerId === null) {
    // Hide history when no member is logged in

    historySection.hidden = true;

    // Remove previously displayed member information

    historyOwner.textContent = "";

    historyTotalAmount.textContent = formatCurrency(0);

    historyTotalCount.textContent = "0";

    historyRecordCount.textContent =
        "0 transactions found";

    historyList.replaceChildren();

    // Clear search and filter values

    resetHistoryFilterValues();

    lastHistoryOwnerId = undefined;

    return;
}

// Reset filters when the account changes

if (lastHistoryOwnerId !== currentOwnerId) {
    resetHistoryFilterValues();

    lastHistoryOwnerId = currentOwnerId;
}

// Show the dashboard history for an active member

if (isMemberOnlyHistory) {
    historySection.hidden = false;
}



    // ======================================
    // Retrieve Complete Donation History
    // ======================================

    const history = getDonationHistory();


    // Update current donor information

    renderDonationOwner();


    // Update statistics using complete history

    renderDonationStatistics(history);


    // ======================================
    // Apply Search, Filters and Sorting
    // ======================================

    const filteredHistory =

        filterAndSortDonations(history);


    // Update matching transaction count

    historyRecordCount.textContent =

        `Showing ${filteredHistory.length} ` +

        `of ${history.length} ` +

        `${history.length === 1

            ? "transaction"

            : "transactions"}`;


    // Remove previous donation cards

    historyList.replaceChildren();


    // ======================================
    // Handle Empty Donation History
    // ======================================

    if (history.length === 0) {

        renderEmptyHistory();

        return;

    }


    // ======================================
    // Handle No Matching Transactions
    // ======================================

    if (filteredHistory.length === 0) {

        renderNoMatchingDonations();

        return;

    }


    // ======================================
    // Create Matching Donation Cards
    // ======================================

    const fragment =

        document.createDocumentFragment();


    filteredHistory.forEach(record => {

        fragment.appendChild(

            createDonationCard(record)

        );

    });


    // Display matching transactions

    historyList.appendChild(fragment);

}



// ==========================================
// Position Donation History on Dashboard
// ==========================================

function positionDashboardDonationHistory() {
    // No changes required on the donation page

    if (!isMemberOnlyHistory) {
        return true;
    }

    const dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        console.warn(
            "WildGuard donation history: dashboardContent not found."
        );

        return false;
    }

    // Locate the existing donation statistics section

    const donationStatistics = document.getElementById(
        "wgDashboardDonations"
    );

    // Place history immediately below donation statistics

    if (
        donationStatistics &&
        dashboardContent.contains(donationStatistics)
    ) {
        donationStatistics.after(historySection);
    } else {
        dashboardContent.appendChild(historySection);
    }

    return true;
}

// ==========================================
// Initialize Donation History
// ==========================================

function initializeDonationHistory() {

    const requiredElements = [

    historySection,

    historyOwner,

    historyTotalAmount,

    historyTotalCount,

    historyRecordCount,

    historyList,

    historySearch,

    historyCategoryFilter,

    historyPaymentFilter,

    historySort,

    historyResetFilters

];

    if (requiredElements.some(element => !element)) {

        console.warn(

            "WildGuard donation history interface " +

            "could not initialize: missing HTML elements."

        );

        return;

    }

    if (!positionDashboardDonationHistory()) {
    return;
}

    initializeHistoryFilters();

    // Initial History Rendering

    renderDonationHistory();


    // Update After Successful Donation

    window.addEventListener(

        "wildguard:donation-history-updated",

        renderDonationHistory

    );


    // Synchronize Across Browser Tabs

    window.addEventListener("storage", event => {

        if (

            event.key === null ||

            event.key === "wildguard_session_v1" ||

            event.key === "wildguard_users_v1" ||

            event.key.startsWith(

                "wildguard_donation_history_"

            )

        ) {

            renderDonationHistory();

        }

    });


    // Refresh When Returning to Page

    window.addEventListener(

        "pageshow",

        renderDonationHistory

    );


    // Refresh When Browser Tab Gains Focus

    window.addEventListener(

        "focus",

        renderDonationHistory

    );


    console.log(

        "WildGuard donation history interface initialized!"

    );

    console.log(

        "WildGuard personalized donation history initialized!"

    );

    console.log(

        "WildGuard live donation history synchronization initialized!"

    );

}


// ==========================================
// Start Donation History
// ==========================================

initializeDonationHistory();
