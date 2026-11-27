
// ==========================================
// WildGuard - Demo Donation Receipt
// Phase 2.3.5
// ==========================================


// ==========================================
// Receipt Configuration
// ==========================================

const COLORS = {

    darkGreen: [52, 75, 46],

    green: [82, 107, 66],

    lightGreen: [229, 237, 221],

    lightGray: [243, 245, 239],

    dark: [41, 41, 31],

    gray: [98, 102, 91],

    border: [215, 220, 210],

    white: [255, 255, 255]

};


// ==========================================
// Format Currency
// ==========================================

function formatCurrency(amount) {

    return "INR " + new Intl.NumberFormat("en-IN", {

        maximumFractionDigits: 0

    }).format(amount);

}


// ==========================================
// Format Receipt Date
// ==========================================

function formatReceiptDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {

        day: "numeric",

        month: "long",

        year: "numeric"

    });

}


// ==========================================
// Format Transaction Time
// ==========================================

function formatTransactionTime(date) {

    return new Date(date).toLocaleTimeString("en-IN", {

        hour: "2-digit",

        minute: "2-digit",

        second: "2-digit"

    });

}


// ==========================================
// Generate Receipt Number
// ==========================================

function generateReceiptNumber(transactionId) {

    return transactionId.replace(

        /^WG-DEMO-/,

        "WG-RCP-"

    );

}


// ==========================================
// Validate Receipt Information
// ==========================================

function validateReceiptData(transaction, donorName) {

    return Boolean(

        transaction &&

        transaction.isDemo === true &&

        transaction.status === "simulated_success" &&

        typeof transaction.transactionId === "string" &&

        /^WG-DEMO-[0-9A-F-]{36}$/i.test(
            transaction.transactionId
        ) &&

        Number.isSafeInteger(transaction.amount) &&

        transaction.amount >= 100 &&

        transaction.amount <= 100000000 &&

        transaction.currency === "INR" &&

        transaction.categoryName &&

        transaction.paymentLabel &&

        Number.isFinite(
            Date.parse(transaction.createdAt)
        ) &&

        typeof donorName === "string" &&

        donorName.trim()

    );

}


// ==========================================
// Create PDF Receipt
// ==========================================

function createReceiptPDF(transaction, donorName) {

    if (!validateReceiptData(transaction, donorName)) {

        throw new Error("Invalid demo receipt information.");

    }


    // Verify PDF Library

    if (!window.jspdf?.jsPDF) {

        throw new Error("PDF library is unavailable.");

    }


    const { jsPDF } = window.jspdf;

    const doc = new jsPDF({

        orientation: "portrait",

        unit: "mm",

        format: "a4"

    });


    // Page Configuration

    const pageWidth = 210;

    const pageHeight = 297;

    const margin = 15;

    const contentWidth = pageWidth - margin * 2;

    const right = pageWidth - margin;

    const receiptNumber = generateReceiptNumber(

        transaction.transactionId

    );


    // ======================================
    // WildGuard Header
    // ======================================

    doc.setFillColor(...COLORS.darkGreen);

    doc.rect(0, 0, pageWidth, 38, "F");

    doc.setTextColor(...COLORS.white);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(27);

    doc.text("WildGuard", margin, 17);

    doc.setFont("helvetica", "normal");

    doc.setFontSize(10);

    doc.text(

        "Protecting Wildlife. Preserving Nature.",

        margin,

        26

    );


    // ======================================
    // Receipt Title
    // ======================================

    doc.setTextColor(...COLORS.dark);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(20);

    doc.text(

        "DONATION RECEIPT",

        pageWidth / 2,

        50,

        { align: "center" }

    );

    doc.setTextColor(...COLORS.gray);

    doc.setFontSize(9);

    doc.text(

        "EDUCATIONAL DEMONSTRATION",

        pageWidth / 2,

        57,

        { align: "center" }

    );

    doc.setDrawColor(...COLORS.border);

    doc.line(margin, 62, right, 62);


    // ======================================
    // Receipt Information
    // ======================================

    doc.setFont("helvetica", "normal");

    doc.setFontSize(9);

    doc.text("Receipt Number", margin, 69);

    doc.text("Receipt Date", right, 69, {

        align: "right"

    });

    doc.setTextColor(...COLORS.dark);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(9);

    const receiptLines = doc.splitTextToSize(

        receiptNumber,

        112

    );

    doc.text(receiptLines, margin, 75);

    doc.text(

        formatReceiptDate(transaction.createdAt),

        right,

        75,

        { align: "right" }

    );


    // ======================================
    // Donor Information
    // ======================================

    const donorY = 84 + Math.max(

        0,

        receiptLines.length - 1

    ) * 4;

    doc.setFontSize(13);

    const donorLines = doc.splitTextToSize(

        donorName.trim(),

        contentWidth - 12

    );

    const donorHeight = 24 + donorLines.length * 5;

    doc.setFillColor(...COLORS.lightGray);

    doc.roundedRect(

        margin,

        donorY,

        contentWidth,

        donorHeight,

        3,

        3,

        "F"

    );

    doc.setTextColor(...COLORS.gray);

    doc.setFont("helvetica", "normal");

    doc.setFontSize(9);

    doc.text(

        "RECEIVED FROM",

        margin + 6,

        donorY + 7

    );

    doc.setTextColor(...COLORS.dark);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(13);

    doc.text(

        donorLines,

        margin + 6,

        donorY + 15

    );

    doc.setFont("helvetica", "normal");

    doc.setFontSize(10);

    doc.text(

        transaction.ownerId

            ? "Registered Demo Member"

            : "Guest Donor",

        margin + 6,

        donorY + 19 + donorLines.length * 5

    );


    // ======================================
    // Donation Details Table
    // ======================================

    let y = donorY + donorHeight + 7;

    doc.setFillColor(...COLORS.darkGreen);

    doc.rect(

        margin,

        y,

        contentWidth,

        10,

        "F"

    );

    doc.setTextColor(...COLORS.white);

    doc.setFont("helvetica", "bold");

    doc.setFontSize(11);

    doc.text("Donation Details", margin + 5, y + 7);

    doc.text("Amount", right - 5, y + 7, {

        align: "right"

    });

    y += 17;

    doc.setTextColor(...COLORS.dark);

    doc.setFont("helvetica", "normal");

    doc.setFontSize(11);

    const categoryLines = doc.splitTextToSize(

        transaction.categoryName,

        105

    );

    doc.text(categoryLines, margin + 5, y);

    doc.text(

        formatCurrency(transaction.amount),

        right - 5,

        y,

        { align: "right" }

    );

    y += Math.max(1, categoryLines.length) * 5 + 5;

    doc.setDrawColor(...COLORS.border);

    doc.line(margin, y - 5, right, y - 5);

    doc.text("Additional Charges", margin + 5, y + 2);

    doc.text("INR 0", right - 5, y + 2, {

        align: "right"

    });


    // ======================================
    // Total Contribution
    // ======================================

    y += 9;

    doc.setFillColor(...COLORS.lightGreen);

    doc.roundedRect(

        margin,

        y,

        contentWidth,

        16,

        2,

        2,

        "F"

    );

    doc.setFont("helvetica", "bold");

    doc.setTextColor(...COLORS.darkGreen);

    doc.setFontSize(11);

    doc.text(

        "Total Simulated Contribution",

        margin + 5,

        y + 10

    );

    doc.setFontSize(15);

    doc.text(

        formatCurrency(transaction.amount),

        right - 5,

        y + 10,

        { align: "right" }

    );


    // ======================================
    // Transaction Information
    // ======================================

    y += 25;

    doc.setTextColor(...COLORS.dark);

    doc.setFontSize(12);

    doc.text("Transaction Information", margin, y);

    y += 8;

    const details = [

        [

            "Payment Method",

            transaction.paymentLabel + " (Demo)"

        ],

        [

            "Transaction Status",

            "Simulated Success"

        ],

        [

            "Transaction Date",

            formatReceiptDate(transaction.createdAt)

        ],

        [

            "Transaction Time",

            formatTransactionTime(transaction.createdAt)

        ],

        [

            "Currency",

            transaction.currency

        ]

    ];

    details.forEach(([label, value]) => {

        doc.setFont("helvetica", "normal");

        doc.setFontSize(10);

        doc.setTextColor(...COLORS.gray);

        doc.text(label, margin, y);

        doc.setTextColor(...COLORS.dark);

        doc.setFont("helvetica", "bold");

        doc.text(value, right, y, {

            align: "right"

        });

        y += 7;

    });


    // Transaction ID

    doc.setFont("helvetica", "normal");

    doc.setTextColor(...COLORS.gray);

    doc.setFontSize(9);

    doc.text("Transaction ID", margin, y);

    y += 5;

    doc.setTextColor(...COLORS.dark);

    doc.setFontSize(9);

    const transactionLines = doc.splitTextToSize(

        transaction.transactionId,

        contentWidth

    );

    doc.text(transactionLines, margin, y);

    y += transactionLines.length * 4 + 6;


    // ======================================
    // Thank You Message and Disclaimer
    // ======================================

    const disclaimer =

        "This is a computer-generated demonstration receipt. " +

        "No real payment has been processed. " +

        "Not valid for tax deductions or financial claims.";

    doc.setFontSize(9);

    const disclaimerLines = doc.splitTextToSize(

        disclaimer,

        contentWidth

    );

    const requiredHeight =

        24 + disclaimerLines.length * 4;

    // Prevent Content Overflow

    if (y + requiredHeight > pageHeight - 12) {

        doc.addPage();

        y = 20;

    }

    doc.setFillColor(...COLORS.lightGreen);

    doc.roundedRect(

        margin,

        y,

        contentWidth,

        15,

        2,

        2,

        "F"

    );

    doc.setFont("helvetica", "bold");

    doc.setFontSize(11);

    doc.setTextColor(...COLORS.darkGreen);

    doc.text(

        "Thank you for supporting wildlife conservation!",

        pageWidth / 2,

        y + 9,

        { align: "center" }

    );

    y += 22;

    doc.setFont("helvetica", "normal");

    doc.setFontSize(9);

    doc.setTextColor(...COLORS.gray);

    doc.text(disclaimerLines, margin, y);


    // ======================================
    // Footer and Page Numbers
    // ======================================

    const totalPages = doc.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {

        doc.setPage(page);

        doc.setFillColor(...COLORS.darkGreen);

        doc.rect(

            0,

            pageHeight - 7,

            pageWidth,

            7,

            "F"

        );

        doc.setTextColor(...COLORS.white);

        doc.setFontSize(8);

        doc.text(

            "WildGuard | Demo Receipt | " +

            page + " / " + totalPages,

            pageWidth / 2,

            pageHeight - 2.5,

            { align: "center" }

        );

    }


    // PDF Metadata

    doc.setProperties({

        title: "WildGuard Demo Donation Receipt",

        subject: "Simulated Wildlife Conservation Donation",

        author: "WildGuard",

        creator: "WildGuard Donation System",

        keywords: "WildGuard, demo, donation, receipt"

    });

    return doc;

}


// ==========================================
// Download PDF Receipt
// ==========================================

export function downloadDonationReceipt(

    transaction,

    donorName

) {

    const doc = createReceiptPDF(

        transaction,

        donorName

    );

    const filename =

        "WildGuard_Receipt_" +

        transaction.transactionId +

        ".pdf";

    doc.save(filename);

}


// ==========================================
// Open Printable PDF Receipt
// ==========================================

export function printDonationReceipt(

    transaction,

    donorName

) {

    const doc = createReceiptPDF(

        transaction,

        donorName

    );

    const pdfBlob = doc.output("blob");

    const pdfUrl = URL.createObjectURL(pdfBlob);

    const printWindow = window.open(

        pdfUrl,

        "_blank"

    );

    if (!printWindow) {

        URL.revokeObjectURL(pdfUrl);

        throw new Error(

            "Popup blocked. Please allow popups or download the receipt."

        );

    }

    printWindow.opener = null;

    // Release the temporary PDF URL later

    window.setTimeout(() => {

        URL.revokeObjectURL(pdfUrl);

    }, 300000);

}


console.log(

    "WildGuard donation receipt module loaded!"

);
