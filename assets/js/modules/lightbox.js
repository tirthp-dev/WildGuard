
export function initializeLightbox() {
    const images = Array.from(
        document.querySelectorAll('img[alt^="photo"]')
    ).filter(img => /^photo\d+$/.test(img.alt))
     .sort((a, b) =>
         Number(a.alt.slice(5)) - Number(b.alt.slice(5))
     );

    if (!images.length) {
        console.warn("No gallery images found for lightbox.");
        return;
    }

    // Create the lightbox HTML dynamically
    const lightbox = document.createElement("div");
    lightbox.className = "wg-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Wildlife image viewer");
    lightbox.hidden = true;

    lightbox.innerHTML = `
        <button class="wg-lightbox-close"
                aria-label="Close gallery">×</button>

        <button class="wg-lightbox-prev"
                aria-label="Previous image">❮</button>

        <div class="wg-lightbox-content">
            <img class="wg-lightbox-image"
                 alt="Wildlife photograph">

            <p class="wg-lightbox-counter"
               aria-live="polite"></p>
        </div>

        <button class="wg-lightbox-next"
                aria-label="Next image">❯</button>
    `;

    document.body.appendChild(lightbox);

    const displayImage =
        lightbox.querySelector(".wg-lightbox-image");

    const counter =
        lightbox.querySelector(".wg-lightbox-counter");

    const closeBtn =
        lightbox.querySelector(".wg-lightbox-close");

    const prevBtn =
        lightbox.querySelector(".wg-lightbox-prev");

    const nextBtn =
        lightbox.querySelector(".wg-lightbox-next");

    let currentIndex = 0;
    let previousFocus = null;

    function showImage(index) {
        currentIndex =
            (index + images.length) % images.length;

        const selected = images[currentIndex];

        displayImage.src = selected.currentSrc || selected.src;
        displayImage.alt = `Wildlife photo ${currentIndex + 1}`;

        counter.textContent =
            `${currentIndex + 1} / ${images.length}`;
    }

    function openLightbox(index) {
        previousFocus = document.activeElement;
        showImage(index);

        lightbox.hidden = false;
        document.body.classList.add("wg-lightbox-open");

        closeBtn.focus();
    }

    function closeLightbox() {
        lightbox.hidden = true;
        document.body.classList.remove("wg-lightbox-open");

        if (previousFocus?.focus) {
            previousFocus.focus();
        }
    }

    function isOpen() {
        return !lightbox.hidden;
    }

    images.forEach((img, index) => {
        img.classList.add("wg-gallery-clickable");
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute(
            "aria-label",
            `Open wildlife photo ${index + 1}`
        );

        img.addEventListener("click", () => {
            openLightbox(index);
        });

        img.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openLightbox(index);
            }
        });
    });

    closeBtn.addEventListener("click", closeLightbox);

    prevBtn.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    nextBtn.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (!isOpen()) return;

        if (event.key === "Escape") {
            closeLightbox();
        } else if (event.key === "ArrowRight") {
            showImage(currentIndex + 1);
        } else if (event.key === "ArrowLeft") {
            showImage(currentIndex - 1);
        } else if (event.key === "Tab") {
            const controls = [closeBtn, prevBtn, nextBtn];
            const first = controls[0];
            const last = controls[controls.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    console.log(
        `WildGuard lightbox ready: ${images.length} images`
    );
}
