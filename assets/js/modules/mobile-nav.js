
export function initializeMobileNav() {
    const navbar = document.querySelector(".fstp .bar");

    if (!navbar) {
        console.warn("WildGuard navbar not found");
        return;
    }

    // Prevent duplicate initialization
    if (navbar.querySelector(".wg-menu-toggle")) return;

    navbar.setAttribute("role", "navigation");
    navbar.setAttribute("aria-label", "Main navigation");

    // Create hamburger button
    const menuButton = document.createElement("button");

    menuButton.className = "wg-menu-toggle";
    menuButton.type = "button";
    menuButton.textContent = "☰";

    menuButton.setAttribute("aria-label", "Open navigation");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-controls", "wg-nav-links");

    // Group existing navigation links
    const linksContainer = document.createElement("div");

    linksContainer.className = "wg-nav-links";
    linksContainer.id = "wg-nav-links";

    const links = Array.from(
        navbar.querySelectorAll("a")
    );

    links.forEach(link => {
        linksContainer.appendChild(link);
    });

    navbar.append(menuButton, linksContainer);

    // Preserve original spacing
    const placeholder = document.createElement("div");
    placeholder.className = "wg-nav-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    navbar.parentNode.insertBefore(placeholder, navbar);

    // Keep navbar before homepage content
    document.body.prepend(navbar);

    // Open or close mobile menu
    function setMenuState(isOpen) {
        navbar.classList.toggle("wg-menu-open", isOpen);

        menuButton.textContent = isOpen ? "✕" : "☰";

        menuButton.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
    }

    function closeMenu() {
        setMenuState(false);
    }

    // Hamburger click
    menuButton.addEventListener("click", () => {
        const isOpen =
            navbar.classList.contains("wg-menu-open");

        setMenuState(!isOpen);
    });

    // Close after selecting a link
    linksContainer.addEventListener("click", event => {
        if (event.target.closest("a")) {
            if (navbar.classList.contains("wg-menu-open")) {
                menuButton.focus({ preventScroll: true });
            }

            closeMenu();
        }
    });

    // Escape key support
    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            navbar.classList.contains("wg-menu-open")
        ) {
            closeMenu();
            menuButton.focus({ preventScroll: true });
        }
    });

    // Close when clicking outside
    document.addEventListener("click", event => {
        if (!navbar.contains(event.target)) {
            closeMenu();
        }
    });

    // Close when keyboard focus leaves navigation
    navbar.addEventListener("focusout", event => {
        if (
            event.relatedTarget &&
            !navbar.contains(event.relatedTarget)
        ) {
            closeMenu();
        }
    });

    // Reset menu on desktop
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });

    console.log("WildGuard mobile navigation ready");
}
