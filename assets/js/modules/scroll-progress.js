
export function initializeScrollProgress() {
    const progressBar = document.createElement("div");

    progressBar.className = "wg-scroll-progress";
    progressBar.setAttribute("aria-hidden", "true");

    document.body.appendChild(progressBar);

    let ticking = false;

    function updateProgress() {
        const scrollableHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress = scrollableHeight > 0
            ? Math.min(
                100,
                Math.max(
                    0,
                    (window.scrollY / scrollableHeight) * 100
                )
            )
            : 0;

        progressBar.style.width = `${progress}%`;
        ticking = false;
    }

    function requestUpdate() {
        if (!ticking) {
            requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }

    window.addEventListener("scroll", requestUpdate, {
        passive: true
    });

    window.addEventListener("resize", requestUpdate);
    window.addEventListener("load", requestUpdate);

    updateProgress();

    console.log("WildGuard scroll progress ready");
}
