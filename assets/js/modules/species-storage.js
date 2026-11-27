
import { getCurrentUser } from "./session.js";
import { getSpeciesById } from "../data/species-data.js";

export const SPECIES_UPDATE_EVENT =
    "wildguard:species-updated";

export const SPECIES_STORAGE_PREFIX =
    "wildguard_species_user_v1_";

const MAX_RECENT = 10;

export function getSpeciesOwner() {
    return getCurrentUser()?.id || null;
}

export function getSpeciesStorageKey() {
    const owner = getSpeciesOwner();

    return owner
        ? SPECIES_STORAGE_PREFIX + owner
        : null;
}

function emptyState() {
    return {
        favourites: [],
        recent: [],
        explored: []
    };
}

export function normalizeSpeciesState(value) {
    const data = value && typeof value === "object"
        ? value
        : {};

    function validIds(items) {
        return Array.isArray(items)
            ? [...new Set(items.filter(id =>
                typeof id === "string" &&
                Boolean(getSpeciesById(id))
            ))]
            : [];
    }

    const recent = Array.isArray(data.recent)
        ? data.recent.filter(item =>
            item &&
            getSpeciesById(item.id) &&
            typeof item.viewedAt === "string" &&
            Number.isFinite(Date.parse(item.viewedAt))
        )
        : [];

    const seen = new Set();

    return {
        favourites: validIds(data.favourites),
        recent: recent
            .sort((a, b) =>
                Date.parse(b.viewedAt) - Date.parse(a.viewedAt)
            )
            .filter(item => {
                if (seen.has(item.id)) return false;
                seen.add(item.id);
                return true;
            })
            .slice(0, MAX_RECENT)
            .map(item => ({
                id: item.id,
                viewedAt: item.viewedAt
            })),
        explored: validIds(data.explored)
    };
}

export function getSpeciesState() {
    const key = getSpeciesStorageKey();

    if (!key) return emptyState();

    const raw = localStorage.getItem(key);

    return raw
        ? normalizeSpeciesState(JSON.parse(raw))
        : emptyState();
}

function saveState(state, expectedOwner) {
    if (!expectedOwner ||
        getSpeciesOwner() !== expectedOwner) {
        return false;
    }

    localStorage.setItem(
        SPECIES_STORAGE_PREFIX + expectedOwner,
        JSON.stringify(normalizeSpeciesState(state))
    );

    window.dispatchEvent(
        new CustomEvent(SPECIES_UPDATE_EVENT)
    );

    return true;
}

export function isFavourite(id) {
    return getSpeciesState().favourites.includes(id);
}

export function toggleFavourite(id) {
    const owner = getSpeciesOwner();

    if (!owner) {
        return { success: false, reason: "login_required" };
    }

    if (!getSpeciesById(id)) {
        return { success: false, reason: "invalid_species" };
    }

    try {
        const state = getSpeciesState();
        const exists = state.favourites.includes(id);

        state.favourites = exists
            ? state.favourites.filter(item => item !== id)
            : [...state.favourites, id];

        if (!saveState(state, owner)) {
            return {
                success: false,
                reason: "account_changed"
            };
        }

        return {
            success: true,
            favourite: !exists
        };
    } catch {
        return {
            success: false,
            reason: "storage_error"
        };
    }
}

export function recordSpeciesView(id) {
    const owner = getSpeciesOwner();

    if (!owner || !getSpeciesById(id)) return false;

    try {
        const state = getSpeciesState();

        state.recent = [
            {
                id,
                viewedAt: new Date().toISOString()
            },
            ...state.recent.filter(item => item.id !== id)
        ].slice(0, MAX_RECENT);

        if (!state.explored.includes(id)) {
            state.explored.push(id);
        }

        return saveState(state, owner);
    } catch {
        return false;
    }
}

export function clearRecentSpecies() {
    const owner = getSpeciesOwner();

    if (!owner) return false;

    try {
        const state = getSpeciesState();

        state.recent = [];

        return saveState(state, owner);
    } catch {
        return false;
    }
}

export function getSpeciesPersonalStatistics() {
    const state = getSpeciesState();

    return {
        favourites: state.favourites.length,
        recentlyViewed: state.recent.length,
        explored: state.explored.length,
        categories: new Set(
            state.explored
                .map(id => getSpeciesById(id)?.category)
                .filter(Boolean)
        ).size
    };
}
