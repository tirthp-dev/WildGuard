
export function initializeNavigation() {
    const learnMoreBtn =
        document.getElementById("learnMoreBtn");

    const nextSection =
        document.getElementById("sndp");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // Learn More button
    if (learnMoreBtn && nextSection) {
        learnMoreBtn.addEventListener("click", () => {
            nextSection.scrollIntoView({
                behavior: reducedMotion.matches
                    ? "auto"
                    : "smooth",
                block: "start"
            });
        });
    }

    // Identify the current page
    const currentPage =
        window.location.pathname.split("/").pop()
        || "index.html";

    const navLinks =
        document.querySelectorAll(".bar a[href]");

    navLinks.forEach(link => {
        const href = link.getAttribute("href");

        if (!href) return;

        // Mark homepage link as current
        if (
            href === "#fstp" &&
            currentPage === "index.html"
        ) {
            link.setAttribute("aria-current", "page");
            return;
        }

        if (href.startsWith("#")) return;

        const linkPage = href.split("/").pop();

        if (linkPage === currentPage) {
            link.setAttribute("aria-current", "page");
        }
    });

    console.log("WildGuard navigation ready");
}
