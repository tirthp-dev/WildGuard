
import {
    getSpeciesById,
    conservationStatuses
} from "../data/species-data.js";

import {
    getSpeciesDetails,
    getRelatedSpecies
} from "../data/species-details-data.js";

import {
    getSpeciesOwner,
    getSpeciesState,
    isFavourite,
    toggleFavourite,
    recordSpeciesView,
    clearRecentSpecies,
    SPECIES_UPDATE_EVENT
} from "./species-storage.js";

let dialog = null;
let selectedId = null;
let imageProvider = () => "";
let returnFocus = null;

function element(tag, className = "", content) {
    const node = document.createElement(tag);

    node.className = className;

    if (content !== undefined) {
        node.textContent = content;
    }

    return node;
}

function button(label, action, className = "wg-se-button") {
    const node = element("button", className, label);

    node.type = "button";
    node.addEventListener("click", action);

    return node;
}

function createDialog() {
    if (dialog) return;

    dialog = element("dialog", "wg-sp-dialog");
    dialog.id = "wgSpeciesDialog";

    dialog.setAttribute(
        "aria-labelledby",
        "wgSpeciesDialogTitle"
    );

    const close = button("Close ×", () => dialog.close());

    close.classList.add("wg-sp-close");

    const body = element("div", "wg-sp-dialog-body");
    body.id = "wgSpeciesDialogBody";

    dialog.append(close, body);
    document.body.appendChild(dialog);

    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });

    dialog.addEventListener("close", () => {
        selectedId = null;

        if (returnFocus?.isConnected) {
            returnFocus.focus();
        } else {
            document.getElementById("wgSpeciesSearch")?.focus();
        }

        returnFocus = null;
    });
}

function addInformation(container, label, value) {
    const row = element("p", "wg-sp-information");

    row.append(
        element("strong", "", label + ": "),
        document.createTextNode(value)
    );

    container.appendChild(row);
}

function createListSection(title, items) {
    const section = element("section", "wg-sp-section");
    const list = element("ul", "wg-sp-list");

    items.forEach(item => {
        list.appendChild(element("li", "", item));
    });

    section.append(
        element("h3", "", title),
        list
    );

    return section;
}

function updateFavouriteButton(node, id) {
    const owner = getSpeciesOwner();

    let saved = false;

    try {
        saved = owner && isFavourite(id);
    } catch {
        saved = false;
    }

    node.textContent = !owner
        ? "♡ Login to Save"
        : saved
            ? "♥ Remove Favourite"
            : "♡ Save to Favourites";

    node.setAttribute("aria-pressed", String(Boolean(saved)));
}

export function createFavouriteButton(id) {
    const node = button("", () => {
        if (!getSpeciesOwner()) {
            window.location.href = "microproject_login.html";
            return;
        }

        const result = toggleFavourite(id);

        if (!result.success) {
            alert("Unable to update favourites. Please try again.");
            return;
        }

        updateFavouriteButton(node, id);
    }, "wg-se-button wg-sp-favourite");

    node.dataset.favouriteSpecies = id;

    updateFavouriteButton(node, id);

    return node;
}

export function openSpeciesDetails(id) {
    const species = getSpeciesDetails(id);

    if (!species) return false;

    createDialog();

    if (!dialog.open) {
        returnFocus = document.activeElement;
    }

    selectedId = id;

    const body = document.getElementById("wgSpeciesDialogBody");

    const title = element("h2", "", species.name);
    title.id = "wgSpeciesDialogTitle";

    const scientific = element(
        "p",
        "wg-se-scientific",
        species.scientificName
    );

    const status = element(
        "span",
        `wg-se-status wg-se-status-${species.status.toLowerCase()}`,
        conservationStatuses[species.status].label
    );

    const header = element("div", "wg-sp-profile-header");

    header.append(title, scientific, status);

    const src = imageProvider(id);

    if (src) {
        const image = element("img", "wg-sp-profile-image");

        image.alt = species.name;
        image.src = src;

        image.addEventListener("error", () => {
            image.hidden = true;
        }, { once: true });

        header.prepend(image);
    }

    const facts = element("section", "wg-sp-section");

    facts.appendChild(
        element("h3", "", "Scientific & Biological Information")
    );

    addInformation(facts, "Scientific Name", species.scientificName);
    addInformation(facts, "Animal Class", species.animalClass);
    addInformation(facts, "Family", species.family);
    addInformation(facts, "Diet", species.diet);
    addInformation(facts, "Lifespan", species.lifespan);
    addInformation(facts, "Behaviour", species.behaviour);
    addInformation(facts, "Habitat", species.habitats.join(", "));
    addInformation(facts, "Region", species.regions.join(", "));

    const related = element("section", "wg-sp-section");

    related.appendChild(
        element("h3", "", "Related Wildlife")
    );

    const relatedGrid = element("div", "wg-sp-related");

    getRelatedSpecies(id).forEach(item => {
        relatedGrid.appendChild(
            button(item.name, () => {
                openSpeciesDetails(item.id);
            })
        );
    });

    if (!relatedGrid.children.length) {
        relatedGrid.appendChild(
            element("p", "", "No related entries available.")
        );
    }

    related.appendChild(relatedGrid);

    const reference = element(
        "a",
        "wg-se-button",
        "Read External Reference ↗"
    );

    reference.href = species.sourceUrl;
    reference.target = "_blank";
    reference.rel = "noopener noreferrer";

    const actions = element("div", "wg-sp-actions");

    actions.append(
        createFavouriteButton(id),
        reference
    );

    const note = element(
        "p",
        "wg-sp-note",
        "Educational reference information. Lifespan and behaviour vary by species and environment. Consult authoritative conservation sources for current assessments."
    );

    body.replaceChildren(
        header,
        element("p", "", species.description),
        actions,
        facts,
        createListSection("Major Threats", species.threats),
        createListSection("Conservation Measures", species.conservation),
        related,
        note
    );

    if (!dialog.open) {
        dialog.showModal();
    }

    dialog.scrollTop = 0;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });

    recordSpeciesView(id);

    return true;
}

function createPersonalCard(id, date) {
    const species = getSpeciesById(id);

    if (!species) return null;

    const card = element("article", "wg-sp-mini-card");

    card.dataset.speciesId = id;

    const src = imageProvider(id);

    if (src) {
        const image = element("img", "wg-sp-mini-image");

        image.src = src;
        image.alt = species.name;
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.hidden = true;
        }, { once: true });

        card.appendChild(image);
    }

    card.append(
        element("h4", "", species.name),
        element("p", "", conservationStatuses[species.status].label)
    );

    if (date) {
        card.appendChild(
            element("p", "wg-sp-note",
                new Date(date).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata"
                })
            )
        );
    }

    card.appendChild(
        button("View Profile", () => openSpeciesDetails(id))
    );

    return card;
}

export function renderSpeciesPersonalPanel() {
    const panel = document.getElementById("wgSpeciesPersonal");

    if (!panel) return;

    panel.replaceChildren();

    panel.appendChild(
        element("h2", "", "My Wildlife Collection")
    );

    if (!getSpeciesOwner()) {
        const login = element("a", "wg-se-button", "Member Login");

        login.href = "microproject_login.html";

        panel.append(
            element("p", "",
                "Log in to save favourite wildlife and track your exploration journey."
            ),
            login
        );

        return;
    }

    try {
        const state = getSpeciesState();

        const favouriteGrid = element("div", "wg-sp-mini-grid");
        const recentGrid = element("div", "wg-sp-mini-grid");

        favouriteGrid.id = "wgSpeciesFavouriteList";
        recentGrid.id = "wgSpeciesRecentList";

        state.favourites.forEach(id => {
            const card = createPersonalCard(id);
            if (card) favouriteGrid.appendChild(card);
        });

        state.recent.forEach(item => {
            const card = createPersonalCard(item.id, item.viewedAt);
            if (card) recentGrid.appendChild(card);
        });

        if (!state.favourites.length) {
            favouriteGrid.appendChild(
                element("p", "", "No favourite wildlife saved yet.")
            );
        }

        if (!state.recent.length) {
            recentGrid.appendChild(
                element("p", "", "Your recently viewed wildlife will appear here.")
            );
        }

        const clear = button("Clear Recently Viewed", () => {
            if (confirm("Clear your recently viewed wildlife?")) {
                if (!clearRecentSpecies()) {
                    alert("Unable to clear browsing history.");
                }
            }
        });

        clear.disabled = state.recent.length === 0;

        panel.append(
            element("h3", "", `My Favourites (${state.favourites.length})`),
            favouriteGrid,
            element("h3", "", `Recently Viewed (${state.recent.length})`),
            recentGrid,
            clear
        );
    } catch {
        panel.appendChild(
            element("p", "", "Your wildlife collection is currently unavailable.")
        );
    }
}

function refreshPersonalization() {
    document.querySelectorAll("[data-favourite-species]")
        .forEach(node => {
            updateFavouriteButton(
                node,
                node.dataset.favouriteSpecies
            );
        });

    renderSpeciesPersonalPanel();
}

export function initializeSpeciesDetails(provider) {
    if (typeof provider === "function") {
        imageProvider = provider;
    }

    createDialog();

    if (dialog.dataset.initialized === "true") return;

    dialog.dataset.initialized = "true";

    const explorer = document.getElementById("wgSpeciesExplorer");

    if (explorer && !document.getElementById("wgSpeciesPersonal")) {
        const panel = element("section", "wg-sp-personal");

        panel.id = "wgSpeciesPersonal";

        explorer.appendChild(panel);
    }

    window.addEventListener(
        SPECIES_UPDATE_EVENT,
        refreshPersonalization
    );

    window.addEventListener("storage", refreshPersonalization);
    window.addEventListener("focus", refreshPersonalization);
    window.addEventListener("pageshow", refreshPersonalization);

    renderSpeciesPersonalPanel();
}
