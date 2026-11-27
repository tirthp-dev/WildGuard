
// ==========================================
// WildGuard - Donation Milestones Data
// Phase 2.3.7E
// ==========================================

import { donationCategories } from "./donation-data.js";

export const donationMilestones = Object.freeze([
    {
        id: "first-step",
        icon: "🌱",
        name: "First Step",
        description: "Complete your first simulated donation.",
        metric: "totalDonations",
        target: 1
    },
    {
        id: "helping-hand",
        icon: "🤝",
        name: "Helping Hand",
        description: "Complete 5 successful simulated donations.",
        metric: "totalDonations",
        target: 5
    },
    {
        id: "wildlife-ally",
        icon: "🦋",
        name: "Wildlife Ally",
        description: "Complete 10 successful simulated donations.",
        metric: "totalDonations",
        target: 10
    },
    {
        id: "conservation-champion",
        icon: "🛡️",
        name: "Conservation Champion",
        description: "Complete 25 successful simulated donations.",
        metric: "totalDonations",
        target: 25
    },
    {
        id: "green-supporter",
        icon: "🌿",
        name: "Green Supporter",
        description: "Reach ₹1,000 in simulated contributions.",
        metric: "totalAmount",
        target: 1000
    },
    {
        id: "wildlife-guardian",
        icon: "🐘",
        name: "Wildlife Guardian",
        description: "Reach ₹5,000 in simulated contributions.",
        metric: "totalAmount",
        target: 5000
    },
    {
        id: "forest-protector",
        icon: "🌳",
        name: "Forest Protector",
        description: "Reach ₹10,000 in simulated contributions.",
        metric: "totalAmount",
        target: 10000
    },
    {
        id: "earth-guardian",
        icon: "🌍",
        name: "Earth Guardian",
        description: "Reach ₹50,000 in simulated contributions.",
        metric: "totalAmount",
        target: 50000
    },
    {
        id: "conservation-explorer",
        icon: "🐅",
        name: "Conservation Explorer",
        description: "Support 3 different conservation causes.",
        metric: "supportedCauses",
        target: 3
    },
    {
        id: "wildlife-all-rounder",
        icon: "🏆",
        name: "Wildlife All-Rounder",
        description: `Support all ${donationCategories.length} conservation causes.`,
        metric: "supportedCauses",
        target: donationCategories.length
    }
].map(milestone => Object.freeze(milestone)));
