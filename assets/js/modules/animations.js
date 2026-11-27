
export function initializeAnimations() {
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
        return;
    }

    // Animate existing homepage content
    const selectors = [
        "#sndp",
        ".wildlife-gallery",
        ".wg-stats"
    ];

    const elements = document.querySelectorAll(
        selectors.join(", ")
    );

    const observer = new IntersectionObserver(
        (entries, observerInstance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("wg-visible");
                    observerInstance.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.08,
            rootMargin: "0px 0px 40px 0px"
        }
    );

    elements.forEach(element => {
        element.classList.add("wg-reveal");
        observer.observe(element);
    });

    console.log("WildGuard scroll animations ready");
}
