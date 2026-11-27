
import { getCurrentUser } from "./session.js";

import {
    getSpeciesById,
    speciesData,
    conservationStatuses
} from "../data/species-data.js";

import {
    getSpeciesState,
    getSpeciesPersonalStatistics,
    toggleFavourite,
    SPECIES_UPDATE_EVENT
} from "./species-storage.js";

function element(tag, className = "", content) {
    const node = document.createElement(tag);

    node.className = className;

    if (content !== undefined) {
        node.textContent = content;
    }

    return node;
}

function createProfileLink(id, label = "View Profile") {
    const link = element("a", "wg-se-button", label);

    link.href =
        "microproject_urgent.html?species=" +
        encodeURIComponent(id);

    return link;
}

function createDashboardCard(id, favourite) {
    const species = getSpeciesById(id);

    if (!species) return null;

    const card = element("article", "wg-sp-mini-card");

    card.dataset.speciesId = id;

    card.append(
        element("h3", "", species.name),
        element("p", "wg-se-scientific", species.scientificName),
        element("p", "", conservationStatuses[species.status].label),
        createProfileLink(id)
    );

    if (favourite) {
        const remove = element(
            "button",
            "wg-se-button wg-sp-remove",
            "Remove Favourite"
        );

        remove.type = "button";

        remove.addEventListener("click", () => {
            try {
                if (getSpeciesState().favourites.includes(id)) {
                    const result = toggleFavourite(id);

                    if (!result.success) {
                        alert("Unable to remove favourite.");
                    }
                }
            } catch {
                alert("Wildlife collection is unavailable.");
            }
        });

        card.appendChild(remove);
    }

    return card;
}

export function renderDashboardSpecies() {
    const dashboard = document.getElementById("dashboardContent");

    if (!dashboard) return;

    let section = document.getElementById("wgDashboardSpecies");

    if (!section) {
        section = element("section", "wg-sp-personal");

        section.id = "wgDashboardSpecies";

        dashboard.appendChild(section);
    }

    section.replaceChildren();

    const user = getCurrentUser();

    section.hidden = !user;

    if (!user) return;

    const title = element("h2", "", "My Wildlife Exploration");

    title.id = "wgDashboardSpeciesTitle";

    section.appendChild(title);

    try {
        const state = getSpeciesState();
        const stats = getSpeciesPersonalStatistics();

        const statsGrid = element("div", "wg-sp-dashboard-stats");

        const values = [
            ["Favourite Wildlife", stats.favourites],
            ["Recently Viewed", stats.recentlyViewed],
            ["Wildlife Explored", stats.explored],
            ["Categories Explored", stats.categories]
        ];

        values.forEach(([label, value]) => {
            const card = element("div", "wg-sp-stat");

            card.append(
                element("strong", "", value),
                element("span", "", label)
            );

            statsGrid.appendChild(card);
        });

        const progress = element("progress", "wg-sp-progress");

        progress.max = speciesData.length;
        progress.value = stats.explored;

        progress.setAttribute(
            "aria-label",
            "Wildlife exploration progress"
        );

        const favourites = element("div", "wg-sp-mini-grid");

        favourites.id = "wgDashboardFavouriteSpecies";

        state.favourites.forEach(id => {
            const card = createDashboardCard(id, true);

            if (card) favourites.appendChild(card);
        });

        if (!state.favourites.length) {
            favourites.appendChild(
                element("p", "", "No favourite wildlife saved yet.")
            );
        }

        const recent = element("div", "wg-sp-mini-grid");

        recent.id = "wgDashboardRecentSpecies";

        state.recent.forEach(item => {
            const card = createDashboardCard(item.id, false);

            if (card) recent.appendChild(card);
        });

        if (!state.recent.length) {
            recent.appendChild(
                element("p", "", "Start exploring to build your wildlife history.")
            );
        }

        const explore = element(
            "a",
            "wg-se-button",
            "Explore More Wildlife"
        );

        explore.href = "microproject_urgent.html";

        section.append(
            statsGrid,
            element("h3", "", "Exploration Progress"),
            progress,
            element("p", "",
                `${stats.explored} of ${speciesData.length} wildlife entries explored`
            ),
            element("h3", "", "Favourite Wildlife"),
            favourites,
            element("h3", "", "Recently Viewed"),
            recent,
            explore
        );
    } catch {
        section.appendChild(
            element("p", "", "Wildlife exploration data is currently unavailable.")
        );
    }
}

renderDashboardSpecies();

window.addEventListener(
    SPECIES_UPDATE_EVENT,
    renderDashboardSpecies
);

window.addEventListener("storage", renderDashboardSpecies);
window.addEventListener("focus", renderDashboardSpecies);
window.addEventListener("pageshow", renderDashboardSpecies);
