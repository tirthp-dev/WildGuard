
// =====================================
// WildGuard - Member Dashboard
// =====================================


import {
    getDashboardStatistics,
    renderDashboardStatistics,
    renderRecentAttempts
} from "./modules/dashboard-statistics.js";

import {
    renderPerformanceChart
} from "./modules/performance-chart.js";

import {
    renderAchievements
} from "./modules/achievements.js";

import {
    renderDifficultyAnalysis
} from "./modules/difficulty-analysis.js";

import {

    getCurrentUser,

    getSession,

    logoutUser

} from "./modules/session.js";


// DOM Elements

const dashboardContent =
    document.getElementById("dashboardContent");

const logoutBtn =
    document.getElementById("logoutBtn");

const dashboardMessage =
    document.getElementById("dashboardMessage");


// Personalized Learning Dashboard Elements

const performanceChart =
    document.getElementById("performanceChart");

const performanceMetric =
    document.getElementById("performanceMetric");

const performanceRange =
    document.getElementById("performanceRange");

const dashboardRecentAttempts =
    document.getElementById("dashboardRecentAttempts");

let dashboardQuizHistory = [];
  
// Achievement and Analysis Elements

const dashboardAchievements =
    document.getElementById("dashboardAchievements");

const dashboardDifficultyAnalysis =
    document.getElementById("dashboardDifficultyAnalysis");

// Format Date

function formatDate(value, includeTime = false) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    const options = {

        day: "numeric",

        month: "long",

        year: "numeric"

    };

    if (includeTime) {

        options.hour = "numeric";

        options.minute = "2-digit";
    }

    return date.toLocaleString("en-IN", options);
}


// Generate Profile Initials

function getInitials(name) {

    return name.trim()

        .split(/\s+/)

        .filter(Boolean)

        .slice(0, 2)

        .map(word => Array.from(word)[0].toUpperCase())

        .join("") || "WG";
}


// Display User Information

function renderDashboard(user, session) {

    const firstName =
        user.fullName.trim().split(/\s+/)[0];

    document.getElementById("welcomeName")
        .textContent = `Welcome, ${firstName}!`;

    document.getElementById("profileName")
        .textContent = user.fullName;

    document.getElementById("profileEmail")
        .textContent = user.email;

    document.getElementById("profileAvatar")
        .textContent = getInitials(user.fullName);

    document.getElementById("memberSince")
        .textContent = formatDate(user.createdAt);

    document.getElementById("lastLogin")
        .textContent = formatDate(session.loginAt, true);

    document.getElementById("memberId")
        .textContent = user.id;

    dashboardContent.hidden = false;
}


// Check Active Demo Session


// Render Interactive Performance Graph

function updatePerformanceGraph() {

    if (!getCurrentUser()) {

        if (performanceChart) {

            performanceChart.replaceChildren();

        }

        return;
    }

    renderPerformanceChart(

        performanceChart,

        dashboardQuizHistory,

        performanceMetric
            ? performanceMetric.value
            : "percentage",

        performanceRange
            ? performanceRange.value
            : "10"

    );
}


// Render Personalized Learning Dashboard

function renderLearningDashboard(user) {

    if (!user || !user.id) return;

    const stats = getDashboardStatistics(
        user.id
    );

    dashboardQuizHistory = stats.history;

    renderDashboardStatistics(stats);

    renderRecentAttempts(

        dashboardRecentAttempts,

        stats.recentAttempts

    );

    updatePerformanceGraph();

    // Render Achievement Badges

renderAchievements(

    dashboardAchievements,

    dashboardQuizHistory

);


// Render Difficulty Performance Analysis

renderDifficultyAnalysis(

    dashboardDifficultyAnalysis,

    dashboardQuizHistory

);

    console.log(
        "Personalized learning dashboard updated!"
    );
}


function initializeDashboard() {

    const user = getCurrentUser();

    const session = getSession();

    if (!user || !session) {

        dashboardContent.hidden = true;

        window.location.replace(
            "microproject_login.html"
        );

        return;
    }

    renderDashboard(user, session);

    renderLearningDashboard(user);
}


// Logout Functionality

logoutBtn.addEventListener("click", () => {

    const confirmed = window.confirm(

        "Are you sure you want to logout?"

    );

    if (!confirmed) {
        return;
    }

    const success = logoutUser();

    if (!success) {

        dashboardMessage.textContent =
            "Unable to logout. Please check browser storage.";

        return;
    }

    window.location.replace("index.html");

});



// Synchronize Dashboard Across Browser Tabs

window.addEventListener("storage", event => {

    const key = event.key;

    if (

        key === null ||

        key === "wildguard_session_v1" ||

        key === "wildguard_users_v1" ||

        (
            typeof key === "string" &&
            key.startsWith(
                "wildguard_quiz_history_user_v1_"
            )
        )

    ) {

        initializeDashboard();

    }

});



// Recheck Session When Returning Using Browser Back

window.addEventListener(

    "pageshow",

    initializeDashboard

);


// Initialize Dashboard

initializeDashboard();

console.log("WildGuard Dashboard initialized!");



// Performance Metric Selection

if (performanceMetric) {

    performanceMetric.addEventListener(
        "change",
        initializeDashboard
    );

}


// Performance Range Selection

if (performanceRange) {

    performanceRange.addEventListener(
        "change",
        initializeDashboard
    );

}

console.log(
    "Interactive performance graph initialized!"
);
