
import { galleryImages } from "../data/gallery-data.js";

export function initializeGallery() {
    let foundCount = 0;
    let loadedCount = 0;

    for (let i = 1; i <= galleryImages.length; i++) {

        const image = document.querySelector(
            `img[alt="photo${i}"]`
        );

        if (!image) {
            console.warn(`Gallery photo${i} not found`);
            continue;
        }

        foundCount++;

        image.addEventListener("load", () => {
            loadedCount++;
            console.log(
                `Gallery image ${i} loaded (${loadedCount}/${foundCount})`
            );
        });

        image.addEventListener("error", () => {
            console.error(
                `Gallery image ${i} failed to load: ${image.src}`
            );
        });

        image.src = galleryImages[i - 1];
        image.decoding = "async";
    }

    console.log(
        `WildGuard gallery: ${foundCount} images assigned`
    );
}
