
// ==========================================
// WildGuard - Donation Analytics Engine
// Phase 2.3.7A
// ==========================================

import {
    getDonationOwner,
    getDonationHistory,
    getDonationStatistics,
    isValidDonationTransaction
} from "./donation-storage.js";

import { donationCategories } from "../data/donation-data.js";

// ==========================================
// Analytics Configuration
// ==========================================

const ANALYTICS_TIME_ZONE = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: ANALYTICS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
});

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: ANALYTICS_TIME_ZONE,
    month: "short",
    year: "numeric"
});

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
// Prepare Valid Analytics Records
// ==========================================

function prepareAnalyticsRecords(history) {
    const currentOwner = getDonationOwner();
    const seenIds = new Set();

    if (!Array.isArray(history)) {
        return [];
    }

    return history
        .filter(record => {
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
        .sort((a, b) => {
            return Date.parse(a.createdAt) -
                Date.parse(b.createdAt);
        });
}

// ==========================================
// Generate Date Key
// ==========================================

function getDateKey(date) {
    const parts = dateFormatter.formatToParts(
        new Date(date)
    );

    const year = parts.find(
        part => part.type === "year"
    ).value;

    const month = parts.find(
        part => part.type === "month"
    ).value;

    const day = parts.find(
        part => part.type === "day"
    ).value;

    return `${year}-${month}-${day}`;
}

// ==========================================
// Calculate Percentage
// ==========================================

function calculatePercentage(value, total) {
    if (total === 0) {
        return 0;
    }

    return Math.round(
        (value / total) * 10000
    ) / 100;
}

// ==========================================
// Overall Contribution Summary
// ==========================================

export function getContributionSummary(
    history = getDonationHistory()
) {
    const records = prepareAnalyticsRecords(history);
    const statistics = getDonationStatistics(records);

    return {
        ...statistics,
        totalAvailableCauses: donationCategories.length,

        causeCoverage: calculatePercentage(
            statistics.supportedCauses,
            donationCategories.length
        ),

        firstDonation: records[0] || null,

        lowestDonation: records.length > 0
            ? records.reduce(
                (lowest, record) =>
                    Math.min(lowest, record.amount),
                records[0].amount
            )
            : 0
    };
}

// ==========================================
// Cumulative Contribution Growth
// ==========================================

export function getContributionGrowth(
    history = getDonationHistory()
) {
    const records = prepareAnalyticsRecords(history);

    let cumulativeAmount = 0;

    return records.map((record, index) => {
        cumulativeAmount += record.amount;

        return {
            donationNumber: index + 1,
            transactionId: record.transactionId,
            date: record.createdAt,
            dateKey: getDateKey(record.createdAt),
            amount: record.amount,
            cumulativeAmount: cumulativeAmount,
            categoryId: record.categoryId,
            categoryName: record.categoryName
        };
    });
}

// ==========================================
// Category-Wise Donation Analytics
// ==========================================

export function getCategoryAnalytics(
    history = getDonationHistory()
) {
    const records = prepareAnalyticsRecords(history);

    const totalAmount = records.reduce(
        (sum, record) => sum + record.amount,
        0
    );

    const categories = donationCategories.map(
        category => ({
            categoryId: category.id,
            categoryName: category.name,
            icon: category.icon,
            totalAmount: 0,
            donationCount: 0,
            percentage: 0
        })
    );

    const categoryMap = new Map(
        categories.map(category => [
            category.categoryId,
            category
        ])
    );

    records.forEach(record => {
        const category = categoryMap.get(
            record.categoryId
        );

        if (category) {
            category.totalAmount += record.amount;
            category.donationCount++;
        }
    });

    categories.forEach(category => {
        category.percentage = calculatePercentage(
            category.totalAmount,
            totalAmount
        );
    });

    return categories.sort(
        (a, b) => b.totalAmount - a.totalAmount
    );
}

// ==========================================
// Monthly Donation Analytics
// ==========================================

export function getMonthlyAnalytics(
    history = getDonationHistory()
) {
    const records = prepareAnalyticsRecords(history);
    const monthlyData = new Map();

    records.forEach(record => {
        const monthKey = getDateKey(
            record.createdAt
        ).slice(0, 7);

        if (!monthlyData.has(monthKey)) {
            monthlyData.set(monthKey, {
                monthKey: monthKey,

                monthLabel: monthFormatter.format(
                    new Date(record.createdAt)
                ),

                totalAmount: 0,
                donationCount: 0,
                averageAmount: 0,
                cumulativeAmount: 0
            });
        }

        const month = monthlyData.get(monthKey);

        month.totalAmount += record.amount;
        month.donationCount++;
    });

    let cumulativeAmount = 0;

    return Array.from(monthlyData.values())
        .sort((a, b) =>
            a.monthKey.localeCompare(b.monthKey)
        )
        .map(month => {
            cumulativeAmount += month.totalAmount;

            return {
                ...month,

                averageAmount: Math.round(
                    month.totalAmount /
                    month.donationCount
                ),

                cumulativeAmount: cumulativeAmount
            };
        });
}

// ==========================================
// Payment Method Analytics
// ==========================================

export function getPaymentMethodAnalytics(
    history = getDonationHistory()
) {
    const records = prepareAnalyticsRecords(history);

    const totalAmount = records.reduce(
        (sum, record) => sum + record.amount,
        0
    );

    const methods = Object.entries(
        PAYMENT_METHODS
    ).map(([id, label]) => ({
        paymentMethod: id,
        paymentLabel: label,
        totalAmount: 0,
        donationCount: 0,
        amountPercentage: 0,
        countPercentage: 0
    }));

    const methodMap = new Map(
        methods.map(method => [
            method.paymentMethod,
            method
        ])
    );

    records.forEach(record => {
        const method = methodMap.get(
            record.paymentMethod
        );

        if (method) {
            method.totalAmount += record.amount;
            method.donationCount++;
        }
    });

    methods.forEach(method => {
        method.amountPercentage = calculatePercentage(
            method.totalAmount,
            totalAmount
        );

        method.countPercentage = calculatePercentage(
            method.donationCount,
            records.length
        );
    });

    return methods.sort((a, b) =>
        b.donationCount - a.donationCount ||
        b.totalAmount - a.totalAmount
    );
}

// ==========================================
// Conservation Contribution Milestones
// ==========================================

export function getContributionMilestones(
    history = getDonationHistory()
) {
    const summary = getContributionSummary(history);

    const milestones = [
        {
            id: "first-contribution",
            icon: "🌱",
            title: "First Contribution",
            description: "Complete your first demo donation.",
            current: summary.totalDonations,
            target: 1,
            unit: "donations"
        },
        {
            id: "conservation-supporter",
            icon: "🌿",
            title: "Conservation Supporter",
            description: "Complete 5 demo donations.",
            current: summary.totalDonations,
            target: 5,
            unit: "donations"
        },
        {
            id: "wildlife-protector",
            icon: "🐘",
            title: "Wildlife Protector",
            description: "Contribute a total of ₹5,000.",
            current: summary.totalAmount,
            target: 5000,
            unit: "INR"
        },
        {
            id: "habitat-guardian",
            icon: "🌳",
            title: "Habitat Guardian",
            description: "Support 3 different conservation causes.",
            current: summary.supportedCauses,
            target: 3,
            unit: "causes"
        },
        {
            id: "wildlife-champion",
            icon: "🏆",
            title: "Wildlife Champion",
            description: "Contribute a total of ₹10,000.",
            current: summary.totalAmount,
            target: 10000,
            unit: "INR"
        },
        {
            id: "earth-guardian",
            icon: "🌍",
            title: "Earth Guardian",
            description: "Support every conservation cause.",
            current: summary.supportedCauses,
            target: donationCategories.length,
            unit: "causes"
        },
        {
            id: "conservation-hero",
            icon: "⭐",
            title: "Conservation Hero",
            description: "Complete 20 demo donations.",
            current: summary.totalDonations,
            target: 20,
            unit: "donations"
        },
        {
            id: "conservation-legend",
            icon: "👑",
            title: "Conservation Legend",
            description: "Contribute a total of ₹50,000.",
            current: summary.totalAmount,
            target: 50000,
            unit: "INR"
        }
    ];

    return milestones.map(milestone => ({
        ...milestone,

        unlocked:
            milestone.current >= milestone.target,

        progress: Math.min(
            100,
            calculatePercentage(
                milestone.current,
                milestone.target
            )
        )
    }));
}

// ==========================================
// Complete Donation Analytics
// ==========================================

export function getDonationAnalytics(
    history = getDonationHistory()
) {
    const records = prepareAnalyticsRecords(history);

    const summary = getContributionSummary(records);
    const growth = getContributionGrowth(records);
    const categories = getCategoryAnalytics(records);
    const monthly = getMonthlyAnalytics(records);
    const paymentMethods = getPaymentMethodAnalytics(records);
    const milestones = getContributionMilestones(records);

    const unlockedMilestones = milestones.filter(
        milestone => milestone.unlocked
    ).length;

    return {
        ownerId: getDonationOwner(),
        isDemo: true,
        generatedAt: new Date().toISOString(),

        summary,
        growth,
        categories,
        monthly,
        paymentMethods,
        milestones,

        milestoneSummary: {
            total: milestones.length,
            unlocked: unlockedMilestones,

            locked:
                milestones.length - unlockedMilestones,

            percentage: calculatePercentage(
                unlockedMilestones,
                milestones.length
            )
        }
    };
}

// ==========================================
// Module Loaded
// ==========================================

console.log(
    "WildGuard donation analytics module loaded!"
);
