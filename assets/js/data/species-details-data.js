
import { speciesData, getSpeciesById } from "./species-data.js";

export const speciesDetails = {
    "WG-SP-001": {
        animalClass: "Mammalia",
        family: "Felidae",
        diet: "Carnivore — deer, wild boar and other mammals.",
        lifespan: "Approximately 10–15 years in the wild.",
        behaviour: "Generally solitary, territorial and an excellent swimmer.",
        threats: [
            "Habitat destruction and fragmentation",
            "Illegal poaching and wildlife trade",
            "Declining prey populations",
            "Human-wildlife conflict"
        ],
        conservation: [
            "Protect tiger reserves and natural habitats",
            "Maintain wildlife corridors",
            "Strengthen anti-poaching measures",
            "Support local conservation communities"
        ]
    },
    "WG-SP-002": {
        animalClass: "Mammalia",
        family: "Elephantidae",
        diet: "Herbivore — grasses, leaves, bark, roots and fruits.",
        lifespan: "Often 50–70 years, depending on species and conditions.",
        behaviour: "Highly intelligent and social. Females commonly live in family herds.",
        threats: [
            "Habitat loss",
            "Illegal ivory trade",
            "Human-elephant conflict",
            "Fragmentation of migration routes"
        ],
        conservation: [
            "Protect elephant corridors",
            "Prevent illegal ivory trading",
            "Reduce human-elephant conflict",
            "Preserve natural water and food resources"
        ]
    },
    "WG-SP-003": {
        animalClass: "Mammalia",
        family: "Felidae",
        diet: "Carnivore — wild sheep, goats and smaller mammals.",
        lifespan: "Approximately 10–15 years in the wild.",
        behaviour: "Solitary and adapted to steep, rocky mountain terrain.",
        threats: [
            "Climate change",
            "Illegal hunting",
            "Loss of natural prey",
            "Conflict with livestock owners"
        ],
        conservation: [
            "Protect high-altitude habitats",
            "Support predator-friendly livestock management",
            "Prevent illegal wildlife trade",
            "Monitor wild prey populations"
        ]
    },
    "WG-SP-004": {
        animalClass: "Mammalia",
        family: "Ailuridae",
        diet: "Mainly bamboo, with occasional fruits, insects and other foods.",
        lifespan: "Approximately 8–10 years in the wild.",
        behaviour: "Mostly solitary and arboreal, often active around dawn and dusk.",
        threats: [
            "Deforestation",
            "Habitat fragmentation",
            "Illegal wildlife trade",
            "Disturbance from human activities"
        ],
        conservation: [
            "Protect temperate forests",
            "Restore bamboo-rich habitats",
            "Connect fragmented forest areas",
            "Support community-based conservation"
        ]
    },
    "WG-SP-005": {
        animalClass: "Aves",
        family: "Passeridae — true sparrows",
        diet: "Seeds, grains and insects, depending on species.",
        lifespan: "Varies by species and environmental conditions.",
        behaviour: "Many species are social and live near human settlements.",
        threats: [
            "Loss of suitable nesting sites",
            "Declining insect populations",
            "Pesticide exposure",
            "Urban habitat changes"
        ],
        conservation: [
            "Preserve native vegetation",
            "Provide suitable nesting spaces",
            "Reduce unnecessary pesticide use",
            "Maintain bird-friendly urban habitats"
        ]
    },
    "WG-SP-006": {
        animalClass: "Aves",
        family: "Accipitridae or Cathartidae",
        diet: "Primarily carrion — dead animals.",
        lifespan: "Varies widely among vulture species.",
        behaviour: "Many vultures soar over large areas while searching for food.",
        threats: [
            "Poisoning",
            "Unsafe veterinary drugs",
            "Habitat disturbance",
            "Food contamination"
        ],
        conservation: [
            "Promote vulture-safe veterinary medicines",
            "Prevent poisoning of animal carcasses",
            "Protect nesting and feeding areas",
            "Support conservation breeding programmes"
        ]
    },
    "WG-SP-007": {
        animalClass: "Aves",
        family: "Otididae",
        diet: "Omnivore — insects, seeds, plants and small animals.",
        lifespan: "Reliable wild lifespan estimates are limited.",
        behaviour: "A large ground-dwelling bird adapted to open grasslands.",
        threats: [
            "Grassland destruction",
            "Collisions with overhead power lines",
            "Human disturbance",
            "Fragmentation of breeding habitats"
        ],
        conservation: [
            "Protect native grasslands",
            "Reduce dangerous power-line collisions",
            "Support conservation breeding programmes",
            "Protect breeding and nesting areas"
        ]
    },
    "WG-SP-008": {
        animalClass: "Reptilia",
        family: "Cheloniidae or Dermochelyidae",
        diet: "Varies by species — seagrass, algae, jellyfish and marine animals.",
        lifespan: "Many species can live for several decades.",
        behaviour: "Marine reptiles that often migrate long distances and nest on beaches.",
        threats: [
            "Plastic pollution",
            "Accidental capture in fishing equipment",
            "Loss of nesting beaches",
            "Climate change"
        ],
        conservation: [
            "Protect nesting beaches",
            "Reduce marine plastic pollution",
            "Promote turtle-safe fishing practices",
            "Prevent illegal collection of eggs"
        ]
    },
    "WG-SP-009": {
        animalClass: "Reptilia",
        family: "Gavialidae",
        diet: "Primarily fish.",
        lifespan: "Can live for several decades.",
        behaviour: "Highly aquatic crocodilian adapted to river environments.",
        threats: [
            "River habitat degradation",
            "Fishing-net entanglement",
            "Sand mining",
            "Changes in natural river flow"
        ],
        conservation: [
            "Protect freshwater river ecosystems",
            "Preserve sandy nesting banks",
            "Reduce fishing-net entanglement",
            "Support conservation breeding and monitoring"
        ]
    }
};

export function getSpeciesDetails(id) {
    const species = getSpeciesById(id);
    const details = speciesDetails[id];

    return species && details
        ? { ...species, ...details }
        : null;
}

export function getRelatedSpecies(id, limit = 3) {
    const current = getSpeciesById(id);

    if (!current) return [];

    return speciesData
        .filter(species => species.id !== id)
        .map(species => ({
            species,
            score:
                (species.category === current.category ? 5 : 0) +
                species.habitats.filter(h =>
                    current.habitats.includes(h)
                ).length * 2 +
                species.regions.filter(r =>
                    current.regions.includes(r)
                ).length
        }))
        .filter(item => item.score > 0)
        .sort((a, b) =>
            b.score - a.score ||
            a.species.name.localeCompare(b.species.name)
        )
        .slice(0, limit)
        .map(item => item.species);
}
