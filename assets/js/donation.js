
// ==========================================
// WildGuard - Interactive Donation System
// Phase 2.3.2
// ==========================================

import {
    donationCategories
} from "./data/donation-data.js";

import {
    validateDonorName,
    validateDonorMobile,
    validateDonorEmail,
    validateDonationCategory,
    validateDonationPayment
} from "./modules/donation-validation.js";

import {
    getCurrentUser
} from "./modules/session.js";

import {
    openDonationPayment
} from "./modules/donation-payment.js";

// Donation Configuration

const MIN_DONATION = 100;

const MAX_DONATION = 100000000;

const DEFAULT_DONATION = 1000;

const PRESET_AMOUNTS = [
    100,
    500,
    1000,
    2000,
    5000
];


// Payment Method Names

const PAYMENT_METHODS = {

    cash: "Cash",

    debit: "Debit Card",

    credit: "Credit Card",

    mobilewallets: "Mobile Wallet",

    banktransfer: "Bank Transfer / NEFT",

    checks: "Cheque",

    upi: "UPI"

};


// ==========================================
// DOM Elements
// ==========================================

const donationForm =
    document.getElementById("donationForm");

const donorName =
    document.getElementById("donorName");


const donorMobile =
    document.getElementById("donorMobile");

const donorEmail =
    document.getElementById("donorEmail");

const donorAccountNotice =
    document.getElementById("donorAccountNotice");

const donationCategoriesContainer =
    document.getElementById("donationCategories");

const categoryError =
    document.getElementById("categoryError");

const paymentError =
    document.getElementById("paymentError");

const summaryCategory =
    document.getElementById("summaryCategory");


const amountButtons =
    document.querySelectorAll(".wg-amount-btn");

const customAmountContainer =
    document.getElementById("customAmountContainer");

const customAmount =
    document.getElementById("customAmount");

const amountError =
    document.getElementById("amountError");

const paymentInputs =
    document.querySelectorAll(
        'input[name="paymentMethod"]'
    );

const summaryName =
    document.getElementById("summaryName");

const summaryAmount =
    document.getElementById("summaryAmount");

const summaryPayment =
    document.getElementById("summaryPayment");

const summaryTotal =
    document.getElementById("summaryTotal");

const proceedDonation =
    document.getElementById("proceedDonation");

const donationMessage =
    document.getElementById("donationMessage");


// ==========================================
// Donation State
// ==========================================

let selectedAmount = DEFAULT_DONATION;

let isCustomAmount = false;

let selectedPayment = "";

let selectedCategory = "wildlife-rescue";

let activeDonorId = null;



// ==========================================
// Render Donation Categories
// ==========================================

function renderDonationCategories() {

    donationCategoriesContainer.replaceChildren();


    donationCategories.forEach(category => {

        const card = document.createElement("button");

        card.type = "button";

        card.className = "wg-category-card";

        card.dataset.category = category.id;

        card.setAttribute("aria-pressed", "false");

        card.setAttribute(
            "aria-label",
            category.name
        );


        // Category Header

        const header = document.createElement("span");

        header.className = "wg-category-card-header";


        // Category Icon

        const icon = document.createElement("span");

        icon.className = "wg-category-icon";

        icon.textContent = category.icon;

        icon.setAttribute("aria-hidden", "true");


        // Selection Indicator

        const check = document.createElement("span");

        check.className = "wg-category-check";

        check.textContent = "✓";

        check.setAttribute("aria-hidden", "true");


        header.append(icon, check);


        // Category Name

        const name = document.createElement("span");

        name.className = "wg-category-name";

        name.textContent = category.name;


        // Category Description

        const description =
            document.createElement("span");

        description.className =
            "wg-category-description";

        description.textContent =
            category.description;


        // Assemble Category Card

        card.append(
            header,
            name,
            description
        );


        // Category Click Event

        card.addEventListener("click", () => {

            selectDonationCategory(category.id);

        });


        donationCategoriesContainer.appendChild(card);

    });


    updateCategoryCards();

}


// ==========================================
// Update Selected Category Highlighting
// ==========================================

function updateCategoryCards() {

    const cards =
        donationCategoriesContainer.querySelectorAll(
            ".wg-category-card"
        );


    cards.forEach(card => {

        const isSelected =

            card.dataset.category === selectedCategory;


        card.classList.toggle(
            "is-selected",
            isSelected
        );


        card.setAttribute(
            "aria-pressed",
            String(isSelected)
        );

    });

}


// ==========================================
// Select Donation Category
// ==========================================

function selectDonationCategory(categoryId) {

    const error = validateDonationCategory(
        categoryId,
        donationCategories
    );

    if (error) {

        categoryError.textContent = error;

        return;

    }


    selectedCategory = categoryId;

    categoryError.textContent = "";

    showDonationMessage("");

    updateCategoryCards();

    updateDonationSummary();

}


// ==========================================
// Format Indian Currency
// ==========================================



function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR",

        minimumFractionDigits: 0,

        maximumFractionDigits: 0

    }).format(amount);

}


// ==========================================
// Validate Donation Amount
// ==========================================

function validateAmount(amount) {

    if (!Number.isFinite(amount)) {

        return "Please enter a donation amount.";

    }

    if (!Number.isInteger(amount)) {

        return "Please enter a whole rupee amount.";

    }

    if (amount < MIN_DONATION) {

        return `Minimum donation is ${
            formatCurrency(MIN_DONATION)
        }.`;

    }

    if (amount > MAX_DONATION) {

        return `Maximum donation is ${
            formatCurrency(MAX_DONATION)
        }.`;

    }

    return "";

}


// ==========================================
// Retrieve Current Donation Amount
// ==========================================

function getDonationAmount() {

    if (isCustomAmount) {

        return customAmount.valueAsNumber;

    }

    return selectedAmount;

}


// ==========================================
// Display Donor Field Validation
// ==========================================

function showDonorFieldError(input, message) {

    const errorElement =
        document.getElementById(
            `${input.id}Error`
        );


    if (errorElement) {

        errorElement.textContent = message;

    }


    input.classList.toggle(
        "is-invalid",
        Boolean(message)
    );


    input.classList.toggle(
        "is-valid",
        !message
    );


    input.setAttribute(
        "aria-invalid",
        String(Boolean(message))
    );


    return !message;

}


// ==========================================
// Validate Individual Donor Field
// ==========================================

function validateDonorField(input) {

    let error = "";


    switch (input.id) {

        case "donorName":

            error = validateDonorName(input.value);

            break;


        case "donorMobile":

            error = validateDonorMobile(input.value);

            break;


        case "donorEmail":

            error = validateDonorEmail(input.value);

            break;


        default:

            return false;

    }


    return showDonorFieldError(input, error);

}


// ==========================================
// Validate All Donor Fields
// ==========================================

function validateAllDonorFields() {

    const fields = [

        donorName,

        donorMobile,

        donorEmail

    ];


    let firstInvalidField = null;


    fields.forEach(input => {

        const isValid = validateDonorField(input);


        if (!isValid && !firstInvalidField) {

            firstInvalidField = input;

        }

    });


    if (firstInvalidField) {

        firstInvalidField.focus();

        return false;

    }


    return true;

}


// ==========================================
// Initialize Live Donor Validation
// ==========================================

function initializeDonorValidation() {

    const fields = [

        donorName,

        donorMobile,

        donorEmail

    ];


    fields.forEach(input => {

        input.addEventListener("input", () => {

            showDonationMessage("");

            validateDonorField(input);

        });


        input.addEventListener("blur", () => {

            validateDonorField(input);

        });

    });

}


// ==========================================
// Display Amount Validation Error
// ==========================================

function showAmountError(message) {

    amountError.textContent = message;

    if (isCustomAmount) {

        customAmount.setAttribute(

            "aria-invalid",

            String(Boolean(message))

        );

    } else {

        customAmount.removeAttribute(
            "aria-invalid"
        );

    }

}


// ==========================================
// Display Donation Message
// ==========================================

function showDonationMessage(message, type = "") {

    donationMessage.textContent = message;

    donationMessage.className =

        "wg-donation-message" +

        (type ? ` ${type}` : "");

}


// ==========================================
// Update Amount Button Highlighting
// ==========================================

function updateAmountButtons() {

    amountButtons.forEach(button => {

        const value = button.dataset.amount;

        const isSelected = isCustomAmount

            ? value === "custom"

            : value === String(selectedAmount);


        button.classList.toggle(

            "is-selected",

            isSelected

        );


        button.setAttribute(

            "aria-pressed",

            String(isSelected)

        );

    });

}


// ==========================================
// Update Payment Method Highlighting
// ==========================================

function updatePaymentOptions() {

    paymentInputs.forEach(input => {

        const option = input.closest(
            ".wg-payment-option"
        );

        if (!option) return;

        option.classList.toggle(

            "is-selected",

            input.checked

        );

    });

}



// ==========================================
// Update Live Donation Summary
// ==========================================

function updateDonationSummary() {

    const amount = getDonationAmount();

    const error = validateAmount(amount);

    const validAmount = !error;

    const name = donorName.value.trim();


    // Retrieve Selected Category

    const category = donationCategories.find(

        item => item.id === selectedCategory

    );


    // Update Donor Name

    summaryName.textContent =

        name || "Guest Donor";


    // Update Donation Category

    summaryCategory.textContent = category

        ? `${category.icon} ${category.name}`

        : "Not selected";


    // Update Donation Amount

    summaryAmount.textContent = validAmount

        ? formatCurrency(amount)

        : "—";


    // Update Total Contribution

    summaryTotal.textContent = validAmount

        ? formatCurrency(amount)

        : "—";


    // Update Payment Method

    const validPayment = Object.hasOwn(

        PAYMENT_METHODS,

        selectedPayment

    );


    summaryPayment.textContent = validPayment

        ? `${PAYMENT_METHODS[selectedPayment]} (Demo)`

        : "Not selected";


    // Display Amount Validation Error

    showAmountError(error);


    // Enable Proceed Button

    proceedDonation.disabled =

        !validAmount ||

        !validPayment ||

        !category;

}



// ==========================================
// Select Donation Amount
// ==========================================

function selectDonationAmount(value) {

    showDonationMessage("");


    // Custom Amount Selected

    if (value === "custom") {

        isCustomAmount = true;

        customAmountContainer.hidden = false;

        customAmount.focus();

    } else {

        const amount = Number(value);


        // Accept Only Defined Preset Amounts

        if (!PRESET_AMOUNTS.includes(amount)) {

            return;

        }


        // Preset Amount Selected

        isCustomAmount = false;

        selectedAmount = amount;

        customAmountContainer.hidden = true;

    }


    updateAmountButtons();

    updateDonationSummary();

}


// ==========================================
// Amount Button Event Listeners
// ==========================================

amountButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectDonationAmount(
            button.dataset.amount
        );

    });

});


// ==========================================
// Custom Amount Event Listener
// ==========================================

customAmount.addEventListener("input", () => {

    showDonationMessage("");

    updateDonationSummary();

});


// ==========================================
// Donor Name Event Listener
// ==========================================

donorName.addEventListener("input", () => {

    showDonationMessage("");

    updateDonationSummary();

});


// ==========================================
// Payment Method Event Listeners
// ==========================================

paymentInputs.forEach(input => {

    input.addEventListener("change", () => {

        if (!input.checked) return;

        if (!Object.hasOwn(
            PAYMENT_METHODS,
            input.value
        )) {

            return;

        }


        selectedPayment = input.value;
        paymentError.textContent = "";

        showDonationMessage("");

        updatePaymentOptions();

        updateDonationSummary();

    });

});


function initializeDonation() {

    selectedAmount = DEFAULT_DONATION;

    isCustomAmount = false;

    selectedPayment = "";

    selectedCategory = "wildlife-rescue";

    // Reset Custom Amount Visibility

    customAmountContainer.hidden = true;

    // Reset Payment Selection

    paymentInputs.forEach(input => {

        input.checked = false;

    });

    // Initialize Donation Categories

    renderDonationCategories();

    // Initialize Donor Account

    initializeDonorAccount();

    // Initialize Live Form Validation

    initializeDonorValidation();

    // Initialize User Interface

    updateAmountButtons();

    updatePaymentOptions();

    updateDonationSummary();

    // Console Verification

    console.log(
        "WildGuard Donation System initialized!"
    );

    console.log(
        "Dynamic donation amounts initialized!"
    );

    console.log(
        "Live donation summary initialized!"
    );

    console.log(
        "Donation categories initialized!"
    );

    console.log(
        "Donation form validation initialized!"
    );

    console.log(
        "Donor account integration initialized!"
    );

}


// ==========================================
// Handle Demo Donation Proceed
// ==========================================

function handleDonationProceed() {

    // Verify Current Donor Account

    const user = getCurrentUser();

    const currentId = user ? user.id : null;

    if (currentId !== activeDonorId) {

        refreshDonorAccount();

        showDonationMessage(
            "Your account has changed. Please review your donation details again.",
            "error"
        );

        return;

    }


    // Validate Personal Information

    const validDonor = validateAllDonorFields();


    // Validate Donation Category

    const categoryValidationError =
        validateDonationCategory(
            selectedCategory,
            donationCategories
        );

    categoryError.textContent =
        categoryValidationError;


    // Validate Donation Amount

    const amount = getDonationAmount();

    const amountValidationError =
        validateAmount(amount);

    showAmountError(amountValidationError);


    // Validate Payment Method

    const paymentValidationError =
        validateDonationPayment(
            selectedPayment,
            PAYMENT_METHODS
        );

    paymentError.textContent =
        paymentValidationError;


    // Stop If Any Validation Fails

    if (
        !validDonor ||
        categoryValidationError ||
        amountValidationError ||
        paymentValidationError
    ) {

        showDonationMessage(
            "Please correct the highlighted fields before proceeding.",
            "error"
        );

        return;

    }


    // Retrieve Selected Donation Category

    const category = donationCategories.find(
        item => item.id === selectedCategory
    );


    
    // ======================================
    // Prepare Validated Donation Details
    // ======================================

    const donationDetails = {

        ownerId: activeDonorId,

        donorName: donorName.value.trim(),

        donorMobile: donorMobile.value.trim(),

        donorEmail: donorEmail.value.trim(),

        categoryId: category.id,

        categoryName: category.name,

        amount: amount,

        paymentMethod: selectedPayment,

        paymentLabel: PAYMENT_METHODS[selectedPayment]

    };


    // Clear Previous Validation Message

    showDonationMessage("");


    // Open Simulated Payment Review

    const paymentOpened = openDonationPayment(

        donationDetails,

        completedTransaction => {

            showDonationMessage(

                `Demo donation of ` +

                `${formatCurrency(completedTransaction.amount)} ` +

                `completed successfully. ` +

                "No real payment was processed.",

                "success"

            );

        }

    );


    // Handle Payment Window Error

    if (!paymentOpened) {

        showDonationMessage(

            "Unable to open the demo payment window. Please review your details and try again.",

            "error"

        );

    }


}


// ==========================================
// Proceed Button Event Listener
// ==========================================

proceedDonation.addEventListener(

    "click",

    handleDonationProceed

);


// ==========================================
// Prevent Actual Form Submission
// ==========================================

donationForm.addEventListener("submit", event => {

    event.preventDefault();

});


// ==========================================
// Reset Donor Validation Appearance
// ==========================================

function resetDonorValidation() {

    const fields = [

        donorName,

        donorMobile,

        donorEmail

    ];


    fields.forEach(input => {

        input.classList.remove(
            "is-valid",
            "is-invalid"
        );

        input.removeAttribute("aria-invalid");


        const errorElement =
            document.getElementById(
                `${input.id}Error`
            );


        if (errorElement) {

            errorElement.textContent = "";

        }

    });

}


// ==========================================
// Initialize Donor Account Information
// ==========================================

function initializeDonorAccount() {

    const user = getCurrentUser();

    activeDonorId = user ? user.id : null;


    // Clear Previous Donor Information

    donorName.value = "";

    donorMobile.value = "";

    donorEmail.value = "";

    resetDonorValidation();


    // Guest Donor

    if (!user) {

        donorAccountNotice.textContent =

            "Donating as: Guest";

        return;

    }


    // Registered Demo Member

    donorName.value = user.fullName;

    donorEmail.value = user.email;


    donorAccountNotice.textContent =

        `Donating as: ${user.fullName} (Demo Member)`;


    validateDonorField(donorName);

    validateDonorField(donorEmail);

}


// ==========================================
// Detect Account Changes
// ==========================================

function refreshDonorAccount() {

    const user = getCurrentUser();

    const currentId = user ? user.id : null;


    if (currentId === activeDonorId) {

        return;

    }


    initializeDonorAccount();

    showDonationMessage("");

    updateDonationSummary();

}

// Start Donation System

initializeDonation();

// ==========================================
// Donor Account Synchronization
// ==========================================

window.addEventListener("storage", event => {

    if (
        event.key === null ||
        event.key === "wildguard_session_v1" ||
        event.key === "wildguard_users_v1"
    ) {

        refreshDonorAccount();

    }

});


window.addEventListener(
    "pageshow",
    refreshDonorAccount
);


window.addEventListener(
    "focus",
    refreshDonorAccount
);