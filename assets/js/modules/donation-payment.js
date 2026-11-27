
// ==========================================
// WildGuard - Simulated Donation Payment
// Phase 2.3.4
// ==========================================

import { getCurrentUser } from "./session.js";

import {

    downloadDonationReceipt,

    printDonationReceipt

} from "./donation-receipt.js";

import {

    saveDonationTransaction

} from "./donation-storage.js";


// ==========================================
// Payment Configuration
// ==========================================

const PROCESSING_TIME = 2000;

let paymentDialog = null;

let activeDonation = null;

let paymentState = "idle";

let processingTimer = null;

let transaction = null;

let previousFocus = null;

let simulationOutcome = "success";

let completionCallback = null;


// ==========================================
// Format Currency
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

function formatTransactionDate(date) {

    return new Date(date).toLocaleString("en-IN", {

        day: "numeric",

        month: "long",

        year: "numeric",

        hour: "2-digit",

        minute: "2-digit",

        second: "2-digit"

    });

}


// ==========================================
// Generate Unique Demo Transaction ID
// ==========================================

function generateTransactionId() {

    return "WG-DEMO-" + crypto.randomUUID().toUpperCase();

}


// ==========================================
// Retrieve Current Account ID
// ==========================================

function getCurrentAccountId() {

    const user = getCurrentUser();

    return user ? user.id : null;

}


// ==========================================
// Verify Donation Account
// ==========================================

function isDonationAccountValid() {

    return Boolean(activeDonation) &&

        getCurrentAccountId() === activeDonation.ownerId;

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
// Create Payment Button
// ==========================================

function createButton(label, className, callback) {

    const button = createElement(

        "button",

        className,

        label

    );

    button.type = "button";

    button.addEventListener("click", callback);

    return button;

}


// ==========================================
// Create Payment Information Row
// ==========================================

function createPaymentRow(label, value) {

    const row = createElement(

        "div",

        "wg-payment-row"

    );

    const labelElement = createElement(

        "span",

        "wg-payment-label",

        label

    );

    const valueElement = createElement(

        "strong",

        "wg-payment-value",

        value

    );

    row.append(labelElement, valueElement);

    return row;

}


// ==========================================
// Create Demo Notice
// ==========================================

function createDemoNotice() {

    return createElement(

        "p",

        "wg-payment-demo-notice",

        "Educational demonstration only. No real money is transferred."

    );

}


// ==========================================
// Create Payment Dialog
// ==========================================

function createPaymentDialog() {

    if (paymentDialog) {

        return;

    }

    paymentDialog = createElement(

        "dialog",

        "wg-payment-dialog"

    );

    paymentDialog.id = "wgPaymentDialog";

    paymentDialog.setAttribute(

        "aria-labelledby",

        "wgPaymentTitle"

    );

    document.body.appendChild(paymentDialog);


    // Handle Escape Key

    paymentDialog.addEventListener("cancel", event => {

        event.preventDefault();

        if (paymentState !== "processing") {

            closePaymentDialog();

        }

    });

}


// ==========================================
// Create Payment Screen
// ==========================================

function createPaymentScreen(title, subtitle) {

    paymentDialog.replaceChildren();

    const screen = createElement(

        "div",

        "wg-payment-screen"

    );

    const heading = createElement(

        "h2",

        "wg-payment-title",

        title

    );

    heading.id = "wgPaymentTitle";

    heading.tabIndex = -1;

    const description = createElement(

        "p",

        "wg-payment-subtitle",

        subtitle

    );

    screen.append(heading, description);

    paymentDialog.appendChild(screen);

    if (paymentDialog.open) {

        heading.focus();

    }

    return screen;

}


// ==========================================
// Render Donation Review
// ==========================================

function renderPaymentReview() {

    paymentState = "review";

    const screen = createPaymentScreen(

        "Review Your Donation",

        "Please verify your details before confirming."

    );

    const details = createElement(

        "div",

        "wg-payment-details"

    );

    details.append(

        createPaymentRow(

            "Donor Name",

            activeDonation.donorName

        ),

        createPaymentRow(

            "Mobile Number",

            activeDonation.donorMobile

        ),

        createPaymentRow(

            "Email Address",

            activeDonation.donorEmail

        ),

        createPaymentRow(

            "Donor Type",

            activeDonation.ownerId

                ? "Demo Member"

                : "Guest"

        ),

        createPaymentRow(

            "Donation Cause",

            activeDonation.categoryName

        ),

        createPaymentRow(

            "Payment Method",

            activeDonation.paymentLabel + " (Demo)"

        ),

        createPaymentRow(

            "Donation Amount",

            formatCurrency(activeDonation.amount)

        ),

        createPaymentRow(

            "Additional Charges",

            formatCurrency(0)

        )

    );

    screen.appendChild(details);


    // Total Contribution

    const total = createElement(

        "div",

        "wg-payment-total"

    );

    total.append(

        createElement(

            "span",

            "",

            "Total Contribution"

        ),

        createElement(

            "strong",

            "",

            formatCurrency(activeDonation.amount)

        )

    );

    screen.appendChild(total);


    // Simulation Outcome Selection

    const simulationBox = createElement(

        "div",

        "wg-simulation-box"

    );

    const simulationLabel = createElement(

        "label",

        "",

        "Choose Simulation Outcome"

    );

    simulationLabel.htmlFor = "wgSimulationOutcome";

    const select = createElement(

        "select",

        "wg-simulation-select"

    );

    select.id = "wgSimulationOutcome";

    const successOption = createElement(

        "option",

        "",

        "Successful Payment"

    );

    successOption.value = "success";

    const failureOption = createElement(

        "option",

        "",

        "Failed Payment"

    );

    failureOption.value = "failure";

    select.append(successOption, failureOption);

    select.value = simulationOutcome;

    select.addEventListener("change", () => {

        simulationOutcome = select.value;

    });

    simulationBox.append(

        simulationLabel,

        select,

        createElement(

            "small",

            "",

            "This option is provided for testing and project demonstrations."

        )

    );

    screen.appendChild(simulationBox);


    // Action Buttons

    const actions = createElement(

        "div",

        "wg-payment-actions"

    );

    actions.append(

        createButton(

            "Confirm Demo Payment",

            "wg-payment-btn wg-payment-primary",

            startPaymentProcessing

        ),

        createButton(

            "Cancel",

            "wg-payment-btn wg-payment-secondary",

            closePaymentDialog

        )

    );

    screen.append(

        actions,

        createDemoNotice()

    );

}


// ==========================================
// Render Payment Processing
// ==========================================

function renderPaymentProcessing() {

    const screen = createPaymentScreen(

        "Processing Demo Payment",

        "Please wait while your donation is being simulated."

    );

    const processingBox = createElement(

        "div",

        "wg-payment-processing"

    );

    processingBox.setAttribute("role", "status");

    const spinner = createElement(

        "div",

        "wg-payment-spinner"

    );

    spinner.setAttribute("aria-hidden", "true");

    processingBox.append(

        spinner,

        createElement(

            "strong",

            "",

            formatCurrency(activeDonation.amount)

        ),

        createElement(

            "p",

            "",

            "Processing your simulated transaction..."

        )

    );

    screen.append(

        processingBox,

        createDemoNotice()

    );

}


// ==========================================
// Start Simulated Payment
// ==========================================

function startPaymentProcessing() {

    // Prevent Duplicate Confirmation

    if (paymentState !== "review") {

        return;

    }


    // Verify Account Before Processing

    if (!isDonationAccountValid()) {

        renderAccountChanged();

        return;

    }


    paymentState = "processing";

    renderPaymentProcessing();

    const selectedOutcome = simulationOutcome;


    processingTimer = window.setTimeout(() => {

        processingTimer = null;


        // Verify Account Again

        if (!isDonationAccountValid()) {

            renderAccountChanged();

            return;

        }


        // Simulate Failure

        if (selectedOutcome === "failure") {

            paymentState = "failed";

            renderPaymentFailure();

            return;

        }


        // Create Successful Demo Transaction

        try {

            transaction = Object.freeze({

                transactionId: generateTransactionId(),

                ownerId: activeDonation.ownerId,

                categoryId: activeDonation.categoryId,

                categoryName: activeDonation.categoryName,

                amount: activeDonation.amount,

                currency: "INR",

                paymentMethod: activeDonation.paymentMethod,

                paymentLabel: activeDonation.paymentLabel,

                createdAt: new Date().toISOString(),

                status: "simulated_success",

                isDemo: true

            });

        } catch (error) {

            console.error(

                "Unable to generate demo transaction:",

                error

            );

            paymentState = "failed";

            renderPaymentFailure();

            return;

        }


        
paymentState = "success";


// ==========================================
// Save Successful Donation Transaction
// ==========================================

const storageResult = saveDonationTransaction(

    transaction,

    activeDonation.donorName

);


// Render Existing Success Confirmation

renderPaymentSuccess();


// Display Donation Storage Status

showDonationStorageStatus(storageResult);



        // Log Non-Personal Transaction Details

        console.log(

            "WildGuard demo transaction completed:",

            {

                transactionId: transaction.transactionId,

                category: transaction.categoryName,

                amount: transaction.amount,

                currency: transaction.currency,

                paymentMethod: transaction.paymentMethod,

                createdAt: transaction.createdAt,

                status: transaction.status,

                isDemo: true

            }

        );


        // Notify Donation Page

        if (typeof completionCallback === "function") {

            try {

                completionCallback(transaction);

            } catch (error) {

                console.error(

                    "Donation completion callback failed:",

                    error

                );

            }

        }

    }, PROCESSING_TIME);

}


// ==========================================
// Display Receipt Message
// ==========================================

function showReceiptMessage(message, isError = false) {

    const messageElement = document.getElementById(

        "wgReceiptMessage"

    );

    if (!messageElement) {

        return;

    }

    messageElement.textContent = message;

    messageElement.style.color = isError

        ? "#a32929"

        : "#526b42";

}


// ==========================================
// Verify Receipt Access
// ==========================================

function canAccessReceipt() {

    return (

        paymentState === "success" &&

        transaction &&

        activeDonation &&

        isDonationAccountValid()

    );

}


// ==========================================
// Handle Receipt Download
// ==========================================

function handleReceiptDownload() {

    if (!canAccessReceipt()) {

        showReceiptMessage(

            "Receipt is unavailable for this donation session.",

            true

        );

        return;

    }

    try {

        downloadDonationReceipt(

            transaction,

            activeDonation.donorName

        );

        showReceiptMessage(

            "PDF receipt download initiated."

        );

    } catch (error) {

        showReceiptMessage(

            "Unable to generate receipt. Please check your internet connection and try again.",

            true

        );

        console.error(

            "WildGuard receipt generation failed:",

            error

        );

    }

}


// ==========================================
// Handle Receipt Printing
// ==========================================

function handleReceiptPrint() {

    if (!canAccessReceipt()) {

        showReceiptMessage(

            "Receipt is unavailable for this donation session.",

            true

        );

        return;

    }

    try {

        printDonationReceipt(

            transaction,

            activeDonation.donorName

        );

        showReceiptMessage(

            "Receipt opened. Use the PDF viewer's Print option."

        );

    } catch (error) {

        showReceiptMessage(

            "Unable to open receipt. Allow browser popups or use Download PDF Receipt.",

            true

        );

        console.error(

            "WildGuard receipt printing failed:",

            error

        );

    }

}


// ==========================================
// Display Donation Storage Status
// ==========================================

function showDonationStorageStatus(result) {

    const screen = paymentDialog.querySelector(

        ".wg-payment-screen"

    );

    if (!screen) {

        return;

    }


    // Remove Existing Storage Message

    const existingMessage = screen.querySelector(

        "#wgDonationStorageStatus"

    );

    if (existingMessage) {

        existingMessage.remove();

    }


    // Create Storage Status Message

    const message = createElement(

        "p",

        "wg-payment-demo-notice"

    );

    message.id = "wgDonationStorageStatus";

    message.setAttribute("role", "status");


    // Successfully Saved

    if (result.success) {

        message.textContent =

            "✓ Transaction saved to your donation history.";

        message.style.color = "#526b42";

    }


    // Transaction Already Saved

    else if (

        result.reason === "duplicate_transaction"

    ) {

        message.textContent =

            "This transaction already exists in donation history.";

        message.style.color = "#526b42";

    }


    // Storage Failed

    else {

        message.textContent =

            "Demo donation completed, but the transaction could not be saved to history. Download your receipt before closing.";

        message.style.color = "#a32929";

    }


    // Insert Message Before Action Buttons

    const actions = screen.querySelector(

        ".wg-payment-actions"

    );

    if (actions) {

        screen.insertBefore(message, actions);

    } else {

        screen.appendChild(message);

    }

}


// ==========================================
// Render Successful Payment
// ==========================================

function renderPaymentSuccess() {

    const screen = createPaymentScreen(

        "Demo Donation Successful!",

        "Thank you for supporting wildlife conservation."

    );

    const statusBox = createElement(

        "div",

        "wg-payment-status wg-payment-success"

    );

    const icon = createElement(

        "div",

        "wg-payment-status-icon",

        "✓"

    );

    icon.setAttribute("aria-hidden", "true");

    statusBox.append(

        icon,

        createElement(

            "strong",

            "wg-payment-success-amount",

            formatCurrency(transaction.amount)

        ),

        createElement(

            "p",

            "",

            "Simulated contribution completed."

        )

    );

    screen.appendChild(statusBox);


    // Transaction Details

    const details = createElement(

        "div",

        "wg-payment-details"

    );

    details.append(

        createPaymentRow(

            "Transaction ID",

            transaction.transactionId

        ),

        createPaymentRow(

            "Donor Name",

            activeDonation.donorName

        ),

        createPaymentRow(

            "Donation Cause",

            transaction.categoryName

        ),

        createPaymentRow(

            "Payment Method",

            transaction.paymentLabel + " (Demo)"

        ),

        createPaymentRow(

            "Date & Time",

            formatTransactionDate(transaction.createdAt)

        ),

        createPaymentRow(

            "Transaction Status",

            "Simulated Success"

        )

    );

    screen.appendChild(details);


    // Success Actions

    const actions = createElement(

        "div",

        "wg-payment-actions"

    );


// ==========================================
// Receipt Action Buttons
// ==========================================

actions.append(

    createButton(

        "Download PDF Receipt",

        "wg-payment-btn wg-payment-primary",

        handleReceiptDownload

    ),

    createButton(

        "Print Receipt",

        "wg-payment-btn wg-payment-secondary",

        handleReceiptPrint

    )

);


// Receipt Feedback Message

const receiptMessage = createElement(

    "p",

    "wg-payment-demo-notice"

);

receiptMessage.id = "wgReceiptMessage";

receiptMessage.setAttribute(

    "role",

    "status"

);

receiptMessage.setAttribute(

    "aria-live",

    "polite"

);

actions.appendChild(receiptMessage);


    actions.append(

        createButton(

            "Make Another Donation",

            "wg-payment-btn wg-payment-primary",

            () => {

                window.location.reload();

            }

        ),

        createButton(

            "Close Confirmation",

            "wg-payment-btn wg-payment-secondary",

            closePaymentDialog

        )

    );

    screen.append(

        actions,

        createDemoNotice()

    );

}


// ==========================================
// Render Failed Payment
// ==========================================

function renderPaymentFailure() {

    const screen = createPaymentScreen(

        "Demo Payment Failed",

        "The simulated payment could not be completed."

    );

    const statusBox = createElement(

        "div",

        "wg-payment-status wg-payment-failure"

    );

    const icon = createElement(

        "div",

        "wg-payment-status-icon",

        "✕"

    );

    icon.setAttribute("aria-hidden", "true");

    statusBox.append(

        icon,

        createElement(

            "strong",

            "",

            "Transaction Unsuccessful"

        ),

        createElement(

            "p",

            "",

            "No money has been deducted. Please retry or cancel."

        )

    );

    screen.appendChild(statusBox);

    const actions = createElement(

        "div",

        "wg-payment-actions"

    );

    actions.append(

        createButton(

            "Retry Payment",

            "wg-payment-btn wg-payment-primary",

            () => {

                simulationOutcome = "success";

                renderPaymentReview();

            }

        ),

        createButton(

            "Cancel Donation",

            "wg-payment-btn wg-payment-secondary",

            closePaymentDialog

        )

    );

    screen.append(

        actions,

        createDemoNotice()

    );

}


// ==========================================
// Handle Account Changes
// ==========================================

function renderAccountChanged() {

    if (processingTimer !== null) {

        window.clearTimeout(processingTimer);

        processingTimer = null;

    }

    activeDonation = null;

    transaction = null;

    completionCallback = null;

    paymentState = "cancelled";

    const screen = createPaymentScreen(

        "Account Changed",

        "Your previous donation session has been closed."

    );

    screen.append(

        createElement(

            "p",

            "wg-payment-warning",

            "Please return to the donation form and review your current account details."

        ),

        createButton(

            "Return to Donation",

            "wg-payment-btn wg-payment-primary",

            closePaymentDialog

        ),

        createDemoNotice()

    );

}


// ==========================================
// Close Payment Dialog
// ==========================================

function closePaymentDialog() {

    if (paymentState === "processing") {

        return;

    }

    if (processingTimer !== null) {

        window.clearTimeout(processingTimer);

        processingTimer = null;

    }

    if (paymentDialog) {

        paymentDialog.close();

        paymentDialog.replaceChildren();

    }

    document.body.classList.remove(

        "wg-payment-open"

    );

    activeDonation = null;

    transaction = null;

    completionCallback = null;

    paymentState = "idle";

    simulationOutcome = "success";

    if (previousFocus && previousFocus.isConnected) {

        previousFocus.focus();

    }

    previousFocus = null;

}


// ==========================================
// Open Donation Payment Review
// ==========================================

export function openDonationPayment(

    donation,

    onComplete

) {

    if (paymentState !== "idle") {

        return false;

    }

    if (

        !donation ||

        !Number.isSafeInteger(donation.amount) ||

        donation.amount < 100 ||

        donation.amount > 100000000 ||

        !donation.categoryId ||

        !donation.paymentMethod ||

        !donation.donorName ||

        !donation.donorMobile ||

        !donation.donorEmail ||

        donation.ownerId !== getCurrentAccountId()

    ) {

        return false;

    }

    createPaymentDialog();

    previousFocus = document.activeElement;

    activeDonation = Object.freeze({

        ...donation

    });

    completionCallback = onComplete;

    simulationOutcome = "success";

    transaction = null;

    renderPaymentReview();

    try {

        paymentDialog.showModal();

        document.body.classList.add(

            "wg-payment-open"

        );

        paymentDialog.querySelector(

            "#wgPaymentTitle"

        ).focus();

        return true;

    } catch (error) {

        console.error(

            "Unable to open payment dialog:",

            error

        );

        closePaymentDialog();

        return false;

    }

}


// ==========================================
// Monitor Account Changes
// ==========================================

function verifyActivePaymentAccount() {

    if (

        paymentDialog?.open &&

        activeDonation &&

        !isDonationAccountValid()

    ) {

        renderAccountChanged();

    }

}


window.addEventListener("storage", event => {

    if (

        event.key === null ||

        event.key === "wildguard_session_v1" ||

        event.key === "wildguard_users_v1"

    ) {

        verifyActivePaymentAccount();

    }

});


window.addEventListener(

    "focus",

    verifyActivePaymentAccount

);


window.addEventListener(

    "pageshow",

    verifyActivePaymentAccount

);


console.log(

    "WildGuard simulated payment module loaded!"

);
