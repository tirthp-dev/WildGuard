
export function initializeAccessibility() {
    const main =
        document.querySelector("main") ||
        document.querySelector("#sndp");

    // Prepare main content for keyboard navigation
    if (main) {
        if (!main.id) {
            main.id = "main-content";
        }

        if (main.tagName !== "MAIN") {
            main.setAttribute("role", "main");
        }

        main.setAttribute("tabindex", "-1");
    }

    // Create skip-to-content link
    if (main && !document.querySelector(".wg-skip-link")) {
        const skipLink = document.createElement("a");

        skipLink.href = `#${main.id}`;
        skipLink.className = "wg-skip-link";
        skipLink.textContent = "Skip to main content";

        document.body.prepend(skipLink);

        skipLink.addEventListener("click", event => {
            event.preventDefault();

            main.focus({ preventScroll: true });

            main.scrollIntoView({
                behavior: "auto",
                block: "start"
            });
        });
    }

    // Report images with missing alt attributes
    document.querySelectorAll("img:not([alt])")
        .forEach(img => {
            console.warn(
                "Image needs an accessibility review:",
                img.src
            );
        });

    // Label homepage background video
    const heroVideo =
        document.getElementById("heroVideo");

    if (heroVideo) {
        heroVideo.setAttribute(
            "aria-label",
            "WildGuard wildlife homepage background video"
        );
    }

    console.log("WildGuard accessibility initialized");
}

