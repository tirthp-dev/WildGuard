
// ==========================================
// WildGuard - Dashboard Navigation
// Phase 2.3.7F
// ==========================================

import { getCurrentUser } from "./session.js";

let dashboardContent = null;
let navigationSection = null;
let backToTopButton = null;
let navigationItems = [];
let activeTarget = null;
let framePending = false;
let activeOwnerId = null;

// ==========================================
// Navigation Configuration
// ==========================================

const navigationGroups = [
    {
        name: "My Account",
        items: [
            {
                label: "Member Profile",
                icon: "👤",
                selectors: [".profile-card"]
            }
        ]
    },
    {
        name: "Learning Journey",
        items: [
            {
                label: "Quiz Statistics",
                icon: "📚",
                selectors: ["#learningDashboardTitle"]
            },
            {
                label: "Quiz Performance",
                icon: "📈",
                selectors: ["#performanceChart"]
            },
            {
                label: "Quiz Achievements",
                icon: "🏆",
                selectors: ["#achievementTitle"]
            },
            {
                label: "Difficulty Analysis",
                icon: "📊",
                selectors: ["#difficultyAnalysisTitle"]
            }
        ]
    },
    {
        name: "Conservation Journey",
        items: [
            {
                label: "Contributions",
                icon: "🤝",
                selectors: ["#wgDashboardDonations"]
            },
            {
                label: "Donation History",
                icon: "📋",
                selectors: ["#wgDonationHistory"]
            },
            {
                label: "Contribution Growth",
                icon: "📈",
                selectors: [
                    "#wgDonationGrowth",
                    "#wgDonationGrowthChart",
                    "#wgContributionGrowth"
                ],
                keywords: /contribution growth|donation growth/i
            },
            {
                label: "Category Breakdown",
                icon: "🌿",
                selectors: [
                    "#wgDonationCategories",
                    "#wgDonationCategoryChart",
                    "#wgDonationCategoryBreakdown"
                ],
                keywords: /category.wise|category breakdown|donation breakdown|donation by cause|contributions? by cause/i
            },
            {
                label: "Monthly Analysis",
                icon: "📅",
                selectors: ["#wgMonthlyDonationAnalysis"],
                keywords: /monthly.*(donation|contribution)|(donation|contribution).*monthly/i
            },
            {
    label: "Conservation Milestones",
    icon: "🏅",
    selectors: ["#wgDonationMilestones"]
}
        ]
    },
    {
        name: "Community Participation",
        items: [
            {
                label: "My Events",
                icon: "📅",
                selectors: ["#wgDashboardEvents"]
            },
            {
                label: "Volunteer Applications",
                icon: "🌱",
                selectors: ["#wgDashboardVolunteer"]
            }
        ]
    }
];

// ==========================================
// DOM Helpers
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

function isVisible(element) {
    return Boolean(
        element &&
        element.isConnected &&
        !element.closest("[hidden]") &&
        element.getClientRects().length
    );
}

function getScrollBehavior() {
    return window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches ? "instant" : "smooth";
}

// ==========================================
// Discover Existing Dashboard Sections
// ==========================================

function findNavigationTarget(item) {
    for (const selector of item.selectors) {
        const target = dashboardContent.querySelector(
            selector
        );

        if (target) {
            return target;
        }
    }

    // Fallback for analytics section headings.

    if (item.keywords) {
        const headings = dashboardContent.querySelectorAll(
            "h2, h3"
        );

        for (const heading of headings) {
            if (
                !navigationSection?.contains(heading) &&
                item.keywords.test(heading.textContent)
            ) {
                return heading;
            }
        }
    }

    return null;
}

// ==========================================
// Active Navigation Highlight
// ==========================================

function setActiveNavigation(target) {
    activeTarget = target;

    navigationItems.forEach(item => {
        const isActive = item.target === target;

        item.button.classList.toggle(
            "is-active",
            isActive
        );

        if (isActive) {
            item.button.setAttribute(
                "aria-current",
                "location"
            );
        } else {
            item.button.removeAttribute(
                "aria-current"
            );
        }
    });
}

// ==========================================
// Navigate to Dashboard Section
// ==========================================

function navigateToSection(target) {
    if (!getCurrentUser() || !isVisible(target)) {
        return;
    }

    setActiveNavigation(target);

    // Move keyboard focus to the destination.

    const focusTarget = target.matches("h1, h2, h3")
        ? target
        : target.querySelector("h1, h2, h3") || target;

    if (!focusTarget.hasAttribute("tabindex")) {
        focusTarget.setAttribute("tabindex", "-1");
    }

    focusTarget.focus({
        preventScroll: true
    });

    target.scrollIntoView({
        behavior: getScrollBehavior(),
        block: "start"
    });
}

// ==========================================
// Create Navigation Button
// ==========================================

function createNavigationButton(item, target) {
    const button = createElement(
        "button",
        "wg-dn-link"
    );

    button.type = "button";

    const icon = createElement(
        "span",
        "wg-dn-icon",
        item.icon
    );

    icon.setAttribute("aria-hidden", "true");

    const label = createElement(
        "span",
        "wg-dn-label",
        item.label
    );

    button.append(icon, label);

    button.addEventListener("click", () => {
        navigateToSection(target);
    });

    target.classList.add("wg-dn-scroll-target");

    navigationItems.push({
        target,
        button,
        label: item.label
    });

    return button;
}

// ==========================================
// Build Navigation Interface
// ==========================================

function renderNavigation() {
    const groupsContainer = navigationSection.querySelector(
        ".wg-dn-groups"
    );

    groupsContainer.replaceChildren();

    navigationItems = [];

    const usedTargets = new Set();

    navigationGroups.forEach(group => {
        const groupElement = createElement(
            "div",
            "wg-dn-group"
        );

        const heading = createElement(
            "h3",
            "wg-dn-group-title",
            group.name
        );

        const links = createElement(
            "div",
            "wg-dn-links"
        );

        group.items.forEach(item => {
            const target = findNavigationTarget(item);

            if (!target || usedTargets.has(target)) {
                return;
            }

            usedTargets.add(target);

            links.appendChild(
                createNavigationButton(item, target)
            );
        });

        if (links.childElementCount > 0) {
            groupElement.append(heading, links);
            groupsContainer.appendChild(groupElement);
        }
    });

    setActiveNavigation(
        navigationItems.some(
            item => item.target === activeTarget
        ) ? activeTarget : null
    );

    updateScrollState();
}

// ==========================================
// Create Navigation Section
// ==========================================

function createNavigationSection() {
    const section = createElement(
        "nav",
        "wg-dn-section"
    );

    section.id = "wgDashboardNavigation";
    section.hidden = true;

    section.setAttribute(
        "aria-labelledby",
        "wgDashboardNavigationTitle"
    );

    const title = createElement(
        "h2",
        "",
        "Dashboard Navigation"
    );

    title.id = "wgDashboardNavigationTitle";

    const description = createElement(
        "p",
        "wg-dn-description",
        "Quickly explore your learning and conservation journey."
    );

    const groups = createElement(
        "div",
        "wg-dn-groups"
    );

    section.append(title, description, groups);

    return section;
}

// ==========================================
// Back-to-Top Button
// ==========================================

function createBackToTopButton() {
    const button = createElement(
        "button",
        "wg-dn-back-top",
        "↑"
    );

    button.id = "wgDashboardBackToTop";
    button.type = "button";
    button.hidden = true;

    button.setAttribute(
        "aria-label",
        "Back to top of dashboard"
    );

    button.title = "Back to top";

    button.addEventListener("click", () => {
        if (!getCurrentUser()) {
            return;
        }

        const heading = dashboardContent.querySelector(
            "h1"
        );

        if (heading) {
            if (!heading.hasAttribute("tabindex")) {
                heading.setAttribute("tabindex", "-1");
            }

            heading.focus({
                preventScroll: true
            });
        }

        window.scrollTo({
            top: 0,
            behavior: getScrollBehavior()
        });
    });

    return button;
}

// ==========================================
// Track Current Scroll Position
// ==========================================

function updateScrollState() {
    if (!navigationSection || !backToTopButton) {
        return;
    }

    if (
        !getCurrentUser() ||
        dashboardContent.hidden ||
        navigationSection.hidden
    ) {
        backToTopButton.hidden = true;
        setActiveNavigation(null);
        return;
    }

    backToTopButton.hidden = window.scrollY < 500;

    const visibleTargets = navigationItems
        .filter(item => isVisible(item.target))
        .map(item => ({
            target: item.target,
            top: item.target.getBoundingClientRect().top
        }))
        .sort((a, b) => a.top - b.top);

    let current = null;

    for (const item of visibleTargets) {
        if (item.top <= 140) {
            current = item.target;
        } else {
            break;
        }
    }

    // Handle the final section near the page bottom.

    const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4;

    if (atBottom && visibleTargets.length) {
        const last = visibleTargets[
            visibleTargets.length - 1
        ];

        if (last.top < window.innerHeight) {
            current = last.target;
        }
    }

    if (current !== activeTarget) {
        setActiveNavigation(current);
    }
}

// ==========================================
// Limit Scroll Event Work
// ==========================================

function scheduleScrollUpdate() {
    if (framePending) {
        return;
    }

    framePending = true;

    window.requestAnimationFrame(() => {
        framePending = false;
        updateScrollState();
    });
}

// ==========================================
// Synchronize Member Access
// ==========================================

export function refreshDashboardNavigation() {
    if (!navigationSection) {
        return;
    }

    const currentUser = getCurrentUser();

    if (!currentUser) {
        activeOwnerId = null;
        navigationSection.hidden = true;
        backToTopButton.hidden = true;
        setActiveNavigation(null);
        return;
    }

    if (activeOwnerId !== currentUser.id) {
        activeOwnerId = currentUser.id;
        setActiveNavigation(null);
    }

    navigationSection.hidden = false;

    updateScrollState();
}

// ==========================================
// Initialize Dashboard Navigation
// ==========================================

function initializeDashboardNavigation() {
    dashboardContent = document.getElementById(
        "dashboardContent"
    );

    if (!dashboardContent) {
        return;
    }

    if (
        document.getElementById(
            "wgDashboardNavigation"
        )
    ) {
        return;
    }

    navigationSection = createNavigationSection();

    const welcomeSection = dashboardContent.querySelector(
        ".welcome-section"
    );

    if (welcomeSection) {
        welcomeSection.after(navigationSection);
    } else {
        dashboardContent.prepend(navigationSection);
    }

    backToTopButton = createBackToTopButton();

    document.body.appendChild(backToTopButton);

    // Discover sections generated by earlier modules.

    renderNavigation();

    refreshDashboardNavigation();

    // Discover any sections initialized later.

    window.addEventListener("load", () => {
        renderNavigation();
        refreshDashboardNavigation();
    }, { once: true });

    window.addEventListener(
        "scroll",
        scheduleScrollUpdate,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        scheduleScrollUpdate
    );

    window.addEventListener(
        "pageshow",
        refreshDashboardNavigation
    );

    window.addEventListener(
        "focus",
        refreshDashboardNavigation
    );

    window.addEventListener("storage", event => {
        if (
            event.key === null ||
            event.key === "wildguard_session_v1" ||
            event.key === "wildguard_users_v1"
        ) {
            refreshDashboardNavigation();
        }
    });

    console.log(
        "WildGuard dashboard navigation initialized!"
    );

    console.log(
        "WildGuard active section tracking initialized!"
    );

    console.log(
        "WildGuard back-to-top navigation initialized!"
    );

    console.log(
        `WildGuard navigation: ${navigationItems.length} sections discovered.`
    );
}

// ==========================================
// Start Dashboard Navigation
// ==========================================

initializeDashboardNavigation();
