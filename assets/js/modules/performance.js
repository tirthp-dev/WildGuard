
export function initializePerformance() {
    const images = document.querySelectorAll("img");

    let monitoredImages = 0;

    images.forEach((img) => {
        // Avoid changing the original image URL
        // or its existing layout and dimensions.

        img.decoding = "async";

        const rect = img.getBoundingClientRect();

        // Prioritize images already near the viewport.
        const nearViewport =
            rect.top < window.innerHeight + 200 &&
            rect.bottom > -200;

        if (nearViewport) {
            img.loading = "eager";
        } else {
            img.loading = "lazy";
        }

        // Monitor errors without replacing images.
        img.addEventListener("error", () => {
            console.warn(
                "WildGuard image failed:",
                img.currentSrc || img.src
            );
        });

        monitoredImages++;
    });

    console.log(
        `WildGuard performance: ${monitoredImages} images checked`
    );
}
