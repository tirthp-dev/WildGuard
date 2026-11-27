
import { newsArticles } from "../data/news-data.js";

export function initializeNews() {
    const newsContainer = document.querySelector("#sndp .news");

    if (!newsContainer) {
        console.warn("Latest News container not found");
        return;
    }

    // Clear old static cards
    newsContainer.replaceChildren();

    newsContainer.classList.add("wg-news-carousel");

    // Create cards using JavaScript
    newsArticles.forEach(article => {
        const card = document.createElement("a");

        card.className = "wg-news-card";
        card.href = article.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";

        const date = document.createElement("h4");
        date.textContent = article.date;

        const content = document.createElement("div");
        content.className = "wg-news-content";

        const image = document.createElement("img");
        image.src = article.image;
        image.alt = article.title;
        image.loading = "lazy";

        const title = document.createElement("p");
        title.textContent = article.title;

        content.append(image, title);
        card.append(date, content);

        newsContainer.appendChild(card);
    });

    // Create carousel controls
    const controls = document.createElement("div");
    controls.className = "wg-news-controls";

    const previous = document.createElement("button");
    previous.type = "button";
    previous.textContent = "← Previous";
    previous.setAttribute("aria-label", "Previous news article");

    const next = document.createElement("button");
    next.type = "button";
    next.textContent = "Next →";
    next.setAttribute("aria-label", "Next news article");

    controls.append(previous, next);
    newsContainer.after(controls);

    const cards = Array.from(
        newsContainer.querySelectorAll(".wg-news-card")
    );

    let currentIndex = 0;

    function showArticle(index) {
        currentIndex =
            (index + cards.length) % cards.length;

        cards[currentIndex].scrollIntoView({
            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "instant" : "smooth",
            block: "nearest",
            inline: "start"
        });
    }

    previous.addEventListener("click", () => {
        showArticle(currentIndex - 1);
    });

    next.addEventListener("click", () => {
        showArticle(currentIndex + 1);
    });

    console.log(
        `WildGuard news ready: ${newsArticles.length} articles`
    );
}
