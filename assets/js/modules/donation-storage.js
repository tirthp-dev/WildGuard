
// ==========================================
// WildGuard - Donation Transaction Storage
// Phase 2.3.6A
// ==========================================

import { getCurrentUser } from "./session.js";

import { donationCategories } from "../data/donation-data.js";

import { validateDonorName } from "./donation-validation.js";


// ==========================================
// Storage Configuration
// ==========================================

const GUEST_STORAGE_KEY =
    "wildguard_donation_history_v1";

const MEMBER_STORAGE_PREFIX =
    "wildguard_donation_history_user_v1_";

const MIN_DONATION = 100;

const MAX_DONATION = 100000000;


const PAYMENT_METHODS = Object.freeze({

    cash: "Cash",

    debit: "Debit Card",

    credit: "Credit Card",

    mobilewallets: "Mobile Wallet",

    banktransfer: "Bank Transfer / NEFT",

    checks: "Cheque",

    upi: "UPI"

});


// ==========================================
// Retrieve Current Donation Owner
// ==========================================

export function getDonationOwner() {

    const user = getCurrentUser();

    return user ? user.id : null;

}


// ==========================================
// Retrieve Current Donor Name
// ==========================================

export function getDonationOwnerName() {

    const user = getCurrentUser();

    return user ? user.fullName : "Guest Donor";

}


// ==========================================
// Generate Account-Specific Storage Key
// ==========================================

export function getDonationHistoryKey(

    ownerId = getDonationOwner()

) {

    if (ownerId === null) {

        return GUEST_STORAGE_KEY;

    }

    if (

        typeof ownerId !== "string" ||

        !ownerId.startsWith("WG-") ||

        ownerId.length <= 3

    ) {

        throw new Error("Invalid donation owner ID.");

    }

    return MEMBER_STORAGE_PREFIX + ownerId;

}


// ==========================================
// Validate Donation Transaction
// ==========================================

export function isValidDonationTransaction(record) {

    if (!record || typeof record !== "object") {

        return false;

    }


    // Validate Transaction ID

    if (

        typeof record.transactionId !== "string" ||

        !/^WG-DEMO-[0-9A-F]{8}(?:-[0-9A-F]{4}){3}-[0-9A-F]{12}$/i

            .test(record.transactionId)

    ) {

        return false;

    }


    // Validate Donation Owner

    if (

        record.ownerId !== null &&

        (

            typeof record.ownerId !== "string" ||

            !record.ownerId.startsWith("WG-") ||

            record.ownerId.length <= 3

        )

    ) {

        return false;

    }


    // Validate Donor Name

    if (

        typeof record.donorName !== "string" ||

        validateDonorName(record.donorName)

    ) {

        return false;

    }


    // Validate Donation Amount

    if (

        !Number.isSafeInteger(record.amount) ||

        record.amount < MIN_DONATION ||

        record.amount > MAX_DONATION

    ) {

        return false;

    }


    // Validate Currency

    if (record.currency !== "INR") {

        return false;

    }


    // Validate Donation Category

    const category = donationCategories.find(

        item => item.id === record.categoryId

    );

    if (

        !category ||

        category.name !== record.categoryName

    ) {

        return false;

    }


    // Validate Payment Method

    if (

        !Object.hasOwn(

            PAYMENT_METHODS,

            record.paymentMethod

        ) ||

        PAYMENT_METHODS[record.paymentMethod] !==
            record.paymentLabel

    ) {

        return false;

    }


    // Validate Transaction Date

    if (

        typeof record.createdAt !== "string" ||

        !Number.isFinite(Date.parse(record.createdAt))

    ) {

        return false;

    }


    // Validate Transaction Status

    if (

        record.status !== "simulated_success" ||

        record.isDemo !== true

    ) {

        return false;

    }

    return true;

}


// ==========================================
// Create Safe Storage Record
// ==========================================

function createStorageRecord(transaction, donorName) {

    return {

        transactionId: transaction.transactionId,

        ownerId: transaction.ownerId,

        donorName: donorName.trim(),

        categoryId: transaction.categoryId,

        categoryName: transaction.categoryName,

        amount: transaction.amount,

        currency: transaction.currency,

        paymentMethod: transaction.paymentMethod,

        paymentLabel: transaction.paymentLabel,

        createdAt: transaction.createdAt,

        status: transaction.status,

        isDemo: transaction.isDemo

    };

}


// ==========================================
// Read Stored Donation Records
// ==========================================

function readStoredRecords(ownerId) {

    const storageKey = getDonationHistoryKey(ownerId);

    const storedData = localStorage.getItem(storageKey);

    if (storedData === null) {

        return [];

    }

    const parsedData = JSON.parse(storedData);

    if (!Array.isArray(parsedData)) {

        throw new Error(

            "Donation history has an invalid storage format."

        );

    }

    return parsedData;

}


// ==========================================
// Retrieve Donation History
// ==========================================

export function getDonationHistory(

    ownerId = getDonationOwner()

) {

    // Only Retrieve Current Account Records

    if (ownerId !== getDonationOwner()) {

        return [];

    }

    try {

        const records = readStoredRecords(ownerId);

        const seenIds = new Set();

        return records

            .filter(record => {

                if (

                    !isValidDonationTransaction(record) ||

                    record.ownerId !== ownerId ||

                    seenIds.has(record.transactionId)

                ) {

                    return false;

                }

                seenIds.add(record.transactionId);

                return true;

            })

            .map(record => {

                return createStorageRecord(

                    record,

                    record.donorName

                );

            })

            .sort((a, b) => {

                return (

                    Date.parse(b.createdAt) -

                    Date.parse(a.createdAt)

                );

            });

    } catch (error) {

        console.error(

            "Unable to read WildGuard donation history:",

            error

        );

        return [];

    }

}


// ==========================================
// Save Successful Donation Transaction
// ==========================================

export function saveDonationTransaction(

    transaction,

    donorName

) {

    if (

        !transaction ||

        typeof donorName !== "string"

    ) {

        return {

            success: false,

            reason: "invalid_transaction"

        };

    }


    // Prepare Safe Transaction Record

    const record = createStorageRecord(

        transaction,

        donorName

    );


    // Validate Transaction

    if (!isValidDonationTransaction(record)) {

        return {

            success: false,

            reason: "invalid_transaction"

        };

    }


    // Verify Current Account

    if (record.ownerId !== getDonationOwner()) {

        return {

            success: false,

            reason: "account_changed"

        };

    }


    try {

        const storageKey = getDonationHistoryKey(

            record.ownerId

        );


        // Retrieve Existing Transactions

        const history = readStoredRecords(

            record.ownerId

        );


        // Prevent Duplicate Transactions

        const existingRecord = history.find(

            item =>

                item?.transactionId === record.transactionId

        );

        if (existingRecord) {

            return {

                success: false,

                reason: "duplicate_transaction"

            };

        }


        // Verify Account Again Before Saving

        if (record.ownerId !== getDonationOwner()) {

            return {

                success: false,

                reason: "account_changed"

            };

        }


        // Add New Transaction

        history.unshift(record);


        // Save Updated Donation History

        localStorage.setItem(

            storageKey,

            JSON.stringify(history)

        );


        // Log Non-Personal Information Only

        console.log(

            "WildGuard donation transaction saved:",

            {

                transactionId: record.transactionId,

                amount: record.amount,

                category: record.categoryName,

                donorType: record.ownerId

                    ? "member"

                    : "guest",

                status: record.status

            }

        );


        // Notify Other Components on Current Page

        window.dispatchEvent(

            new CustomEvent(

                "wildguard:donation-history-updated"

            )

        );


        return {

            success: true,

            reason: "saved"

        };

    } catch (error) {

        console.error(

            "Unable to save WildGuard donation transaction:",

            error

        );

        return {

            success: false,

            reason: "storage_error"

        };

    }

}


// ==========================================
// Find Transaction by ID
// ==========================================

export function getDonationById(transactionId) {

    const history = getDonationHistory();

    return history.find(

        record => record.transactionId === transactionId

    ) || null;

}


// ==========================================
// Calculate Donation Statistics
// ==========================================

export function getDonationStatistics(

    history = getDonationHistory()

) {

    const currentOwner = getDonationOwner();

    const seenIds = new Set();

    const records = Array.isArray(history)

        ? history.filter(record => {

            if (

                !isValidDonationTransaction(record) ||

                record.ownerId !== currentOwner ||

                seenIds.has(record.transactionId)

            ) {

                return false;

            }

            seenIds.add(record.transactionId);

            return true;

        })

        : [];


    // Total Donations

    const totalDonations = records.length;


    // Total Contribution

    const totalAmount = records.reduce(

        (sum, record) => sum + record.amount,

        0

    );


    // Highest Donation

    const highestDonation = records.reduce(

        (highest, record) =>

            Math.max(highest, record.amount),

        0

    );


    // Average Donation

    const averageDonation = totalDonations > 0

        ? Math.round(totalAmount / totalDonations)

        : 0;


    // Number of Different Causes Supported

    const supportedCauses = new Set(

        records.map(record => record.categoryId)

    ).size;


    // Most Recent Donation

    const latestDonation = records.reduce(

        (latest, record) => {

            if (

                !latest ||

                Date.parse(record.createdAt) >

                Date.parse(latest.createdAt)

            ) {

                return record;

            }

            return latest;

        },

        null

    );


    return {

        totalDonations,

        totalAmount,

        highestDonation,

        averageDonation,

        supportedCauses,

        latestDonation

    };

}


console.log(

    "WildGuard donation storage module loaded!"

);
