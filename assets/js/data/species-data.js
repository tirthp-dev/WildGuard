
export const conservationStatuses = Object.freeze({
    CR: {
        label: "Critically Endangered",
        priority: 1
    },
    EN: {
        label: "Endangered",
        priority: 2
    },
    VU: {
        label: "Vulnerable",
        priority: 3
    },
    NT: {
        label: "Near Threatened",
        priority: 4
    },
    LC: {
        label: "Least Concern",
        priority: 5
    },
    VAR: {
        label: "Varies by Species",
        priority: 6
    }
});

export const speciesData = [
    {
        id: "WG-SP-001",
        name: "Tiger",
        scientificName: "Panthera tigris",
        category: "Mammals",
        status: "EN",
        habitats: ["Forests", "Grasslands", "Wetlands"],
        regions: ["South Asia", "Southeast Asia", "East Asia"],
        description: "A powerful big cat that plays an important role in maintaining healthy ecosystems.",
        imageIndex: 0,
        sourceUrl: "https://en.wikipedia.org/wiki/Tiger"
    },
    {
        id: "WG-SP-002",
        name: "Elephant",
        scientificName: "Elephantidae",
        category: "Mammals",
        status: "VAR",
        habitats: ["Forests", "Grasslands", "Savannas"],
        regions: ["South Asia", "Southeast Asia", "Africa"],
        description: "Large, intelligent mammals that help shape habitats and disperse seeds. Conservation status varies among elephant species.",
        imageIndex: 1,
        sourceUrl: "https://en.wikipedia.org/wiki/Elephant"
    },
    {
        id: "WG-SP-003",
        name: "Snow Leopard",
        scientificName: "Panthera uncia",
        category: "Mammals",
        status: "VU",
        habitats: ["Mountains"],
        regions: ["South Asia", "Central Asia", "East Asia"],
        description: "An elusive mountain cat adapted to cold, rocky environments across high-altitude Asia.",
        imageIndex: 2,
        sourceUrl: "https://en.wikipedia.org/wiki/Snow_leopard"
    },
    {
        id: "WG-SP-004",
        name: "Red Panda",
        scientificName: "Ailurus fulgens",
        category: "Mammals",
        status: "EN",
        habitats: ["Forests", "Mountains"],
        regions: ["South Asia", "East Asia", "Southeast Asia"],
        description: "A small, tree-dwelling mammal associated with temperate forests and bamboo-rich habitats.",
        imageIndex: 3,
        sourceUrl: "https://en.wikipedia.org/wiki/Red_panda"
    },
    {
        id: "WG-SP-005",
        name: "Sparrow",
        scientificName: "Passeridae",
        category: "Birds",
        status: "VAR",
        habitats: ["Grasslands", "Urban Areas", "Farmlands"],
        regions: ["Asia", "Europe", "Africa"],
        description: "A group of small birds found in many environments. Conservation status depends on the individual species.",
        imageIndex: 4,
        sourceUrl: "https://en.wikipedia.org/wiki/Sparrow"
    },
    {
        id: "WG-SP-006",
        name: "Vulture",
        scientificName: "Accipitridae / Cathartidae",
        category: "Birds",
        status: "VAR",
        habitats: ["Grasslands", "Mountains", "Savannas"],
        regions: ["Asia", "Africa", "Europe", "Americas"],
        description: "Scavenging birds that provide essential ecosystem services by consuming animal carcasses.",
        imageIndex: 5,
        sourceUrl: "https://en.wikipedia.org/wiki/Vulture"
    },
    {
        id: "WG-SP-007",
        name: "Great Indian Bustard",
        scientificName: "Ardeotis nigriceps",
        category: "Birds",
        status: "CR",
        habitats: ["Grasslands", "Farmlands"],
        regions: ["South Asia"],
        description: "A large grassland bird threatened by habitat loss and collisions with overhead power lines.",
        imageIndex: 6,
        sourceUrl: "https://en.wikipedia.org/wiki/Great_Indian_bustard"
    },
    {
        id: "WG-SP-008",
        name: "Sea Turtle",
        scientificName: "Chelonioidea",
        category: "Reptiles",
        status: "VAR",
        habitats: ["Oceans", "Coastal Areas"],
        regions: ["Worldwide"],
        description: "Marine reptiles that migrate across oceans and depend on suitable nesting beaches. Status varies by species.",
        imageIndex: 7,
        sourceUrl: "https://en.wikipedia.org/wiki/Sea_turtle"
    },
    {
        id: "WG-SP-009",
        name: "Gharial",
        scientificName: "Gavialis gangeticus",
        category: "Reptiles",
        status: "CR",
        habitats: ["Rivers", "Wetlands"],
        regions: ["South Asia"],
        description: "A fish-eating crocodilian recognized by its long, narrow snout and dependence on river ecosystems.",
        imageIndex: 8,
        sourceUrl: "https://en.wikipedia.org/wiki/Gharial"
    }
];

// ==========================================
// Dataset Helpers
// ==========================================

export function getSpeciesById(id) {
    return speciesData.find(species =>
        species.id === id
    ) || null;
}

export function getSpeciesCategories() {
    return [...new Set(
        speciesData.map(species => species.category)
    )].sort();
}

export function getSpeciesHabitats() {
    return [...new Set(
        speciesData.flatMap(species => species.habitats)
    )].sort();
}

export function getSpeciesRegions() {
    return [...new Set(
        speciesData.flatMap(species => species.regions)
    )].sort();
}

// ==========================================
// Search, Filtering and Sorting
// ==========================================

export function filterSpecies({
    search = "",
    category = "all",
    status = "all",
    habitat = "all",
    region = "all",
    sort = "default"
} = {}) {
    const query = search.trim().toLowerCase();

    const results = speciesData.filter(species => {
        const searchableText = [
            species.name,
            species.scientificName,
            species.category,
            conservationStatuses[species.status].label,
            species.description,
            ...species.habitats,
            ...species.regions
        ].join(" ").toLowerCase();

        const matchesSearch = query
            .split(/\s+/)
            .every(word => searchableText.includes(word));

        return matchesSearch &&
            (category === "all" || species.category === category) &&
            (status === "all" || species.status === status) &&
            (habitat === "all" || species.habitats.includes(habitat)) &&
            (region === "all" || species.regions.includes(region));
    });

    switch (sort) {
        case "name-asc":
            results.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
            break;

        case "name-desc":
            results.sort((a, b) =>
                b.name.localeCompare(a.name)
            );
            break;

        case "priority":
            results.sort((a, b) =>
                conservationStatuses[a.status].priority -
                conservationStatuses[b.status].priority ||
                a.name.localeCompare(b.name)
            );
            break;

        case "category":
            results.sort((a, b) =>
                a.category.localeCompare(b.category) ||
                a.name.localeCompare(b.name)
            );
            break;
    }

    return results;
}

// ==========================================
// Explorer Statistics
// ==========================================

export function getSpeciesStatistics(records = speciesData) {
    return {
        total: records.length,

        criticallyEndangered: records.filter(species =>
            species.status === "CR"
        ).length,

        endangered: records.filter(species =>
            species.status === "EN"
        ).length,

        vulnerable: records.filter(species =>
            species.status === "VU"
        ).length,

        variableStatus: records.filter(species =>
            species.status === "VAR"
        ).length,

        threatened: records.filter(species =>
            ["CR", "EN", "VU"].includes(species.status)
        ).length,

        categories: new Set(
            records.map(species => species.category)
        ).size
    };
}
