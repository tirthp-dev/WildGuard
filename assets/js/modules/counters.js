
export function initializeCounters() {
    const counters = document.querySelectorAll(
        ".wg-counter"
    );

    if (!counters.length) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function animateCounter(element) {
        const target = Number(element.dataset.target);

        if (!Number.isFinite(target) || target < 0) return;

        const suffix = element.dataset.suffix || "";
        const duration = 1600;

        if (reducedMotion) {
            element.textContent =
                target.toLocaleString() + suffix;
            return;
        }

        const start = performance.now();

        function update(now) {
            const progress = Math.min(
                (now - start) / duration,
                1
            );

            const eased = 1 - Math.pow(1 - progress, 3);

            const current = Math.round(target * eased);

            element.textContent =
                current.toLocaleString() + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    if (!("IntersectionObserver" in window)) {
        counters.forEach(animateCounter);
        return;
    }

    const observer = new IntersectionObserver(
        (entries, observerInstance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observerInstance.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.4 }
    );

    counters.forEach(counter => {
        observer.observe(counter);
    });

    console.log("WildGuard counters ready");
}
