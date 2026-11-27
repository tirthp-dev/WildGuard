
import {
    initializeSpeciesDetails,
    openSpeciesDetails,
    createFavouriteButton
} from "./species-details.js";

import {
    speciesData,
    conservationStatuses,
    getSpeciesCategories,
    getSpeciesHabitats,
    getSpeciesRegions,
    getSpeciesStatistics,
    filterSpecies
} from "../data/species-data.js";

const $ = id => document.getElementById(id);

let originalImages = [];

// ==========================================
// DOM Helpers
// ==========================================

function createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content !== undefined) {
        element.textContent = content;
    }

    return element;
}

// ==========================================
// Preserve Original Animal Images
// ==========================================

function captureOriginalImages() {
    const cards = document.querySelectorAll(
        ".container > .category .card"
    );

    originalImages = Array.from(cards).map(card => {
        const image = card.querySelector("img");

        return {
            src: image?.getAttribute("src") || "",
            alt: image?.getAttribute("alt") ||
                card.textContent.trim()
        };
    });

    return originalImages.length === speciesData.length &&
        originalImages.every(image => image.src);
}

// ==========================================
// Populate Filter Options
// ==========================================

function populateSelect(id, values) {
    const select = $(id);

    values.forEach(value => {
        const option = document.createElement("option");

        option.value = value;
        option.textContent = value;

        select.appendChild(option);
    });
}

function populateFilters() {
    populateSelect(
        "wgSpeciesCategory",
        getSpeciesCategories()
    );

    populateSelect(
        "wgSpeciesHabitat",
        getSpeciesHabitats()
    );

    populateSelect(
        "wgSpeciesRegion",
        getSpeciesRegions()
    );

    const availableStatuses = new Set(
        speciesData.map(species => species.status)
    );

    Object.entries(conservationStatuses)
        .filter(([code]) => availableStatuses.has(code))
        .sort((a, b) => a[1].priority - b[1].priority)
        .forEach(([code, details]) => {
            const option = document.createElement("option");

            option.value = code;
            option.textContent = details.label;

            $("wgSpeciesStatus").appendChild(option);
        });
}

// ==========================================
// Read Current Filters
// ==========================================

function getCurrentFilters() {
    return {
        search: $("wgSpeciesSearch").value,
        category: $("wgSpeciesCategory").value,
        status: $("wgSpeciesStatus").value,
        habitat: $("wgSpeciesHabitat").value,
        region: $("wgSpeciesRegion").value,
        sort: $("wgSpeciesSort").value
    };
}

// ==========================================
// Dynamic Statistics
// ==========================================

function renderStatistics(records) {
    const container = $("wgSpeciesStats");
    const stats = getSpeciesStatistics(records);

    const values = [
        ["Total Wildlife Entries", stats.total],
        ["Critically Endangered", stats.criticallyEndangered],
        ["Endangered", stats.endangered],
        ["Vulnerable", stats.vulnerable],
        ["Variable Status", stats.variableStatus],
        ["Animal Categories", stats.categories]
    ];

    const fragment = document.createDocumentFragment();

    values.forEach(([label, value]) => {
        const card = createElement("div", "wg-se-stat");

        card.append(
            createElement("strong", "", value),
            createElement("span", "", label)
        );

        fragment.appendChild(card);
    });

    container.replaceChildren(fragment);
}

// ==========================================
// Image Creation and Error Handling
// ==========================================

function createSpeciesImage(species) {
    const wrapper = createElement("div", "wg-se-image");

    const original = originalImages[species.imageIndex];

    const image = document.createElement("img");

    image.alt = `Photo of ${species.name}`;
    image.loading = "lazy";
    image.decoding = "async";

    function showFallback() {
        wrapper.replaceChildren(
            createElement(
                "span",
                "wg-se-image-fallback",
                `Image unavailable — ${species.name}`
            )
        );
    }

    image.addEventListener(
        "error",
        showFallback,
        { once: true }
    );

    wrapper.appendChild(image);

    if (original?.src) {
        image.src = original.src;
    } else {
        showFallback();
    }

    return wrapper;
}

// ==========================================
// Dynamic Species Cards
// ==========================================

function createSpeciesCard(species) {
    const card = createElement("article", "wg-se-card");

    card.dataset.speciesId = species.id;
    card.dataset.category = species.category;
    card.dataset.status = species.status;

    const image = createSpeciesImage(species);

    const content = createElement("div", "wg-se-card-content");

    const tags = createElement("div", "wg-se-tags");

    tags.append(
        createElement(
            "span",
            "wg-se-category",
            species.category
        ),

        createElement(
            "span",
            `wg-se-status wg-se-status-${species.status.toLowerCase()}`,
            conservationStatuses[species.status].label
        )
    );

    const title = createElement(
        "h3",
        "wg-se-name",
        species.name
    );

    const scientificName = createElement(
        "p",
        "wg-se-scientific",
        species.scientificName
    );

    const description = createElement(
        "p",
        "wg-se-description",
        species.description
    );

    const habitat = createElement("p", "wg-se-information");

    habitat.append(
        createElement("strong", "", "Habitat: "),
        document.createTextNode(
            species.habitats.join(", ")
        )
    );

    const region = createElement("p", "wg-se-information");

    region.append(
        createElement("strong", "", "Region: "),
        document.createTextNode(
            species.regions.join(", ")
        )
    );

    const sourceLink = createElement(
    "button",
    "wg-se-button wg-se-learn",
    "View Species Profile"
    );

    sourceLink.type = "button";

    sourceLink.addEventListener("click", () => {
        openSpeciesDetails(species.id);
    });

    const favouriteButton = createFavouriteButton(species.id);

    const actions = createElement("div", "wg-sp-actions");

    actions.append(sourceLink, favouriteButton);

    content.append(
    tags,
    title,
    scientificName,
    description,
    habitat,
    region,
    actions
    );

    card.append(image, content);

    return card;
}

// ==========================================
// Render Filtered Results
// ==========================================

export function renderSpeciesExplorer() {
    const grid = $("wgSpeciesGrid");

    if (!grid) {
        return;
    }

    const records = filterSpecies(
        getCurrentFilters()
    );

    renderStatistics(records);

    $("wgSpeciesCount").textContent =
        `Showing ${records.length} of ${speciesData.length} wildlife entries`;

    if (records.length === 0) {
        const empty = createElement(
            "div",
            "wg-se-empty"
        );

        empty.append(
            createElement("h3", "", "No Wildlife Found"),

            createElement(
                "p",
                "",
                "Try a different search or change your filters."
            )
        );

        const resetButton = createElement(
            "button",
            "wg-se-button",
            "Clear All Filters"
        );

        resetButton.type = "button";

        resetButton.addEventListener("click", () => {
            resetSpeciesFilters();
            $("wgSpeciesSearch").focus();
        });

        empty.appendChild(resetButton);

        grid.replaceChildren(empty);

        return;
    }

    const fragment = document.createDocumentFragment();

    records.forEach(species => {
        fragment.appendChild(
            createSpeciesCard(species)
        );
    });

    grid.replaceChildren(fragment);
}

// ==========================================
// Reset Filters
// ==========================================

export function resetSpeciesFilters() {
    $("wgSpeciesSearch").value = "";
    $("wgSpeciesCategory").value = "all";
    $("wgSpeciesStatus").value = "all";
    $("wgSpeciesHabitat").value = "all";
    $("wgSpeciesRegion").value = "all";
    $("wgSpeciesSort").value = "default";

    renderSpeciesExplorer();
}

// ==========================================
// Initialize Species Explorer
// ==========================================

function initializeSpeciesExplorer() {
    const explorer = $("wgSpeciesExplorer");

    if (!explorer ||
        explorer.dataset.initialized === "true") {
        return;
    }

    const requiredIds = [
        "wgSpeciesStats",
        "wgSpeciesSearch",
        "wgSpeciesCategory",
        "wgSpeciesStatus",
        "wgSpeciesHabitat",
        "wgSpeciesRegion",
        "wgSpeciesSort",
        "wgSpeciesCount",
        "wgSpeciesReset",
        "wgSpeciesGrid"
    ];

    if (requiredIds.some(id => !$(id))) {
        console.warn(
            "WildGuard species explorer elements are missing."
        );
        return;
    }

    if (!captureOriginalImages()) {
        console.warn(
            "Original species images could not be matched."
        );
        return;
    }

    populateFilters();

    initializeSpeciesDetails(id => {
    const species = speciesData.find(item => item.id === id);

    return species
        ? originalImages[species.imageIndex]?.src || ""
        : "";
});

    $("wgSpeciesSearch").addEventListener(
        "input",
        renderSpeciesExplorer
    );

    [
        "wgSpeciesCategory",
        "wgSpeciesStatus",
        "wgSpeciesHabitat",
        "wgSpeciesRegion",
        "wgSpeciesSort"
    ].forEach(id => {
        $(id).addEventListener(
            "change",
            renderSpeciesExplorer
        );
    });

    $("wgSpeciesReset").addEventListener(
        "click",
        resetSpeciesFilters
    );

    renderSpeciesExplorer();

    explorer.hidden = false;

    document.querySelectorAll(
        ".container > .category"
    ).forEach(section => {
        section.hidden = true;
    });

    explorer.dataset.initialized = "true";

    console.log(
        "WildGuard species explorer initialized!"
    );
}

initializeSpeciesExplorer();

const requestedSpecies =
    new URLSearchParams(window.location.search).get("species");

if (
    requestedSpecies &&
    document.getElementById("wgSpeciesExplorer")
        ?.dataset.initialized === "true"
) {
    openSpeciesDetails(requestedSpecies);
}
