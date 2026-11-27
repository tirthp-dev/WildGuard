
// ========================================
// WILDGUARD 2.0 - MAIN APPLICATION
// ========================================

import {
    initAuthNavigation
} from "./modules/auth-navigation.js";

// Phase 1.1 - Core functionality
import { initializeHeroVideo } from "./modules/video.js";
import { initializeNavigation } from "./modules/navigation.js";
import { initializeGallery } from "./modules/gallery.js";

// Phase 1.2 - Interactive gallery
import { initializeLightbox } from "./modules/lightbox.js";

// Phase 1.3 - Homepage effects
import { initializeAnimations } from "./modules/animations.js";
import { initializeCounters } from "./modules/counters.js";
import { initializeScrollProgress } from "./modules/scroll-progress.js";

// Phase 1.4 - Navigation and news
import { initializeMobileNav } from "./modules/mobile-nav.js";
import { initializeNews } from "./modules/news.js";

// Phase 1.5 - Website optimization
import { initializePerformance } from "./modules/performance.js";
import { initializeAccessibility } from "./modules/accessibility.js";

// ========================================
// APPLICATION INITIALIZATION
// ========================================

function initializeApp() {
    // Core functionality
    initializeHeroVideo();
    initializeNavigation();
    initializeGallery();

    // Interactive gallery
    initializeLightbox();

    // Homepage effects
    initializeAnimations();
    initializeCounters();
    initializeScrollProgress();

    // Navigation and news
    initializeMobileNav();
    initializeNews();

    // Website optimization
    initializePerformance();
    initializeAccessibility();

    console.log("WildGuard initialized successfully!");
}

// Initialize when the document is ready
if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeApp
    );
} else {
    initializeApp();
}

initAuthNavigation();
