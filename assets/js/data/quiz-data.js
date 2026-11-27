
export const quizQuestions = [
    {
        id: 1,
        difficulty: "easy",
        question: "What is the primary cause of habitat loss for wildlife globally?",
        options: [
            "Natural disasters",
            "Agricultural expansion and urbanization",
            "Extreme weather conditions",
            "Disease outbreaks"
        ],
        answers: [1],
        explanation: "Agricultural expansion and urbanization destroy and fragment natural wildlife habitats."
    },
    {
        id: 2,
        difficulty: "medium",
        question: "Which conservation status indicates an extremely high risk of extinction in the wild?",
        options: [
            "Vulnerable",
            "Near Threatened",
            "Critically Endangered",
            "Least Concern"
        ],
        answers: [2],
        explanation: "Critically Endangered species face an extremely high risk of extinction in the wild."
    },
    {
        id: 3,
        difficulty: "medium",
        question: "Why is poaching a major threat to wildlife? (Select two)",
        options: [
            "It reduces wildlife populations",
            "It supports natural population cycles",
            "It improves natural habitats",
            "It disrupts ecological balance"
        ],
        answers: [0, 3],
        explanation: "Poaching reduces animal populations and disrupts the balance of ecosystems."
    },
    {
        id: 4,
        difficulty: "easy",
        question: "Which is a major impact of plastic pollution on marine animals?",
        options: [
            "Increased food availability",
            "Entanglement and mistaken ingestion",
            "Improved breeding grounds",
            "Increased habitat availability"
        ],
        answers: [1],
        explanation: "Marine animals can become trapped in plastic or mistake it for food."
    },
    {
        id: 5,
        difficulty: "easy",
        question: "What is the main purpose of a National Park?",
        options: [
            "Commercial logging",
            "Protecting wildlife and natural habitats",
            "Urban development",
            "Industrial waste storage"
        ],
        answers: [1],
        explanation: "National parks protect biodiversity, wildlife and natural ecosystems."
    },
    {
        id: 6,
        difficulty: "easy",
        question: "Which animal is protected under India's Project Tiger?",
        options: [
            "Leopard",
            "Lion",
            "Cheetah",
            "Bengal Tiger"
        ],
        answers: [3],
        explanation: "Project Tiger was launched to protect India's tiger populations and their habitats."
    },
    {
        id: 7,
        difficulty: "easy",
        question: "How can individuals contribute to wildlife protection? (Select all that apply)",
        options: [
            "Reduce meat consumption",
            "Use reusable shopping bags",
            "Always leave lights on at night",
            "Recycle paper and plastic"
        ],
        answers: [0, 1, 3],
        explanation: "Reducing resource consumption, reusing materials and recycling can help reduce environmental pressure."
    },
    {
        id: 8,
        difficulty: "medium",
        question: "What is an invasive species?",
        options: [
            "A species that moves frequently",
            "A non-native species that causes environmental harm",
            "A species found only in one region",
            "A species that naturally adapts quickly"
        ],
        answers: [1],
        explanation: "Invasive species can harm native wildlife and disrupt ecosystems."
    },
    {
        id: 9,
        difficulty: "medium",
        question: "What does the IUCN Red List primarily assess?",
        options: [
            "Global pollution levels",
            "The extinction risk of species",
            "Quality of life in zoos",
            "Annual deforestation rates"
        ],
        answers: [1],
        explanation: "The IUCN Red List assesses the extinction risk of species."
    },
    {
        id: 10,
        difficulty: "hard",
        question: "What is the increasing concentration of pollutants such as DDT at higher levels of a food chain called?",
        options: [
            "Biomagnification",
            "Photosynthesis",
            "Hydroponics",
            "Symbiosis"
        ],
        answers: [0],
        explanation: "Biomagnification occurs when persistent pollutants become more concentrated at higher trophic levels."
    }
    
];

// Additional wildlife questions

function createQuestion(id, difficulty, question, options, answer, explanation) {
    return {
        id,
        difficulty,
        question,
        options,
        answers: [answer],
        explanation
    };
}

quizQuestions.push(

    // EASY QUESTIONS

    createQuestion(11, "easy",
        "Which is the largest land animal?",
        ["Lion", "African elephant", "Giraffe", "Rhinoceros"],
        1, "The African savanna elephant is the largest living land animal."),

    createQuestion(12, "easy",
        "Which animal is India's national animal?",
        ["Lion", "Elephant", "Tiger", "Leopard"],
        2, "The tiger is India's national animal."),

    createQuestion(13, "easy",
        "What do herbivores mainly eat?",
        ["Plants", "Meat", "Insects", "Fish"],
        0, "Herbivores primarily consume plant material."),

    createQuestion(14, "easy",
        "Which animal is known for its black and white stripes?",
        ["Giraffe", "Zebra", "Elephant", "Camel"],
        1, "Zebras are known for their distinctive stripes."),

    createQuestion(15, "easy",
        "Which animal is a marine mammal?",
        ["Shark", "Octopus", "Dolphin", "Tuna"],
        2, "Dolphins breathe air and nurse their young."),

    createQuestion(16, "easy",
        "What is deforestation?",
        ["Planting trees", "Clearing forests", "Cleaning rivers", "Protecting animals"],
        1, "Deforestation is the removal of forest cover."),

    createQuestion(17, "easy",
        "Which bird is India's national bird?",
        ["Sparrow", "Eagle", "Parrot", "Indian peafowl"],
        3, "The Indian peafowl is India's national bird."),

    createQuestion(18, "easy",
        "Which animal is the tallest living land animal?",
        ["Giraffe", "Elephant", "Horse", "Camel"],
        0, "Giraffes are the tallest living land animals."),

    createQuestion(19, "easy",
        "What is poaching?",
        ["Protecting animals", "Illegal hunting or capturing of wildlife", "Planting trees", "Animal rehabilitation"],
        1, "Poaching involves illegally hunting or capturing wildlife."),

    createQuestion(20, "easy",
        "Which action helps protect forests?",
        ["Illegal logging", "Dumping waste", "Planting native trees", "Starting forest fires"],
        2, "Planting suitable native trees can help restore forest habitats."),

    // MEDIUM QUESTIONS

    createQuestion(21, "medium",
        "Gir National Park is famous for which animal?",
        ["Asiatic lion", "Snow leopard", "Red panda", "One-horned rhinoceros"],
        0, "Gir is famous for its Asiatic lions."),

    createQuestion(22, "medium",
        "Kaziranga National Park is famous for which animal?",
        ["Tiger", "Greater one-horned rhinoceros", "Camel", "Polar bear"],
        1, "Kaziranga protects a major population of greater one-horned rhinoceroses."),

    createQuestion(23, "medium",
        "In which year was Project Tiger launched?",
        ["1950", "1965", "1973", "1995"],
        2, "India launched Project Tiger in 1973."),

    createQuestion(24, "medium",
        "What does biodiversity mean?",
        ["Only plant diversity", "Variety of living organisms", "Number of rivers", "Weather conditions"],
        1, "Biodiversity includes genetic, species and ecosystem diversity."),

    createQuestion(25, "medium",
        "What is an endemic species?",
        ["A species restricted naturally to a particular region", "A species found everywhere", "A domesticated species", "An extinct species"],
        0, "Endemic species naturally occur within a limited geographical area."),

    createQuestion(26, "medium",
        "Which ecosystem is especially adapted to saline coastal conditions?",
        ["Desert", "Grassland", "Mangrove forest", "Alpine meadow"],
        2, "Mangroves are adapted to coastal saline and brackish environments."),

    createQuestion(27, "medium",
        "Which river dolphin is India's national aquatic animal?",
        ["Bottlenose dolphin", "Ganges river dolphin", "Spinner dolphin", "Orca"],
        1, "The Ganges river dolphin is India's national aquatic animal."),

    createQuestion(28, "medium",
        "What is habitat fragmentation?",
        ["Joining forests", "Increasing rainfall", "Creating oceans", "Dividing continuous habitats into smaller patches"],
        3, "Fragmentation divides habitats and can restrict animal movement."),

    createQuestion(29, "medium",
        "What is the main purpose of a wildlife corridor?",
        ["Connecting separated habitats", "Building shopping centres", "Increasing traffic", "Restricting animal movement"],
        0, "Wildlife corridors allow animals to move between habitat patches."),

    createQuestion(30, "medium",
        "Which gas is absorbed by plants during photosynthesis?",
        ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"],
        2, "Plants use carbon dioxide during photosynthesis."),

    createQuestion(31, "medium",
        "What is a keystone species?",
        ["The largest animal", "A species with a disproportionately large ecological impact", "Any domesticated animal", "An extinct species"],
        1, "Keystone species strongly influence ecosystem structure and functioning."),

    createQuestion(32, "medium",
        "Which animals are important pollinators?",
        ["Bees", "Crocodiles", "Sharks", "Hippopotamuses"],
        0, "Bees transfer pollen and support plant reproduction."),

    createQuestion(33, "medium",
        "What is the primary purpose of wildlife rehabilitation?",
        ["Selling animals", "Training animals for entertainment", "Helping injured wildlife recover", "Increasing captivity"],
        2, "Rehabilitation helps injured or displaced wildlife recover for release when possible."),

    createQuestion(34, "medium",
        "What is human-wildlife conflict?",
        ["Animal migration", "Interactions causing harm to humans or wildlife", "Natural rainfall", "Plant reproduction"],
        1, "Human-wildlife conflict occurs when interactions negatively affect people or wildlife."),

    createQuestion(35, "medium",
        "Which Indian law was enacted in 1972 to protect wildlife?",
        ["Forest Rights Act", "Water Act", "Air Act", "Wild Life (Protection) Act"],
        3, "The Wild Life (Protection) Act, 1972 provides a legal framework for wildlife protection."),

    // HARD QUESTIONS

    createQuestion(36, "hard",
        "What does CITES primarily regulate?",
        ["International wildlife trade", "Weather forecasting", "Agricultural irrigation", "Urban construction"],
        0, "CITES regulates international trade in listed wild animals and plants."),

    createQuestion(37, "hard",
        "What is in-situ conservation?",
        ["Conservation in laboratories", "Conservation in natural habitats", "Conservation in museums", "Artificial cloning"],
        1, "In-situ conservation protects species within their natural environments."),

    createQuestion(38, "hard",
        "Which is an example of ex-situ conservation?",
        ["National park", "Wildlife corridor", "Seed bank", "Natural forest"],
        2, "Seed banks conserve genetic material outside natural habitats."),

    createQuestion(39, "hard",
        "What does carrying capacity describe?",
        ["Animal weight", "Migration distance", "Forest height", "Population size an environment can sustainably support"],
        3, "Carrying capacity depends on available resources and environmental conditions."),

    createQuestion(40, "hard",
        "What is genetic diversity?",
        ["Variation in genes within and among populations", "Number of ecosystems", "Amount of rainfall", "Number of predators"],
        0, "Genetic diversity helps populations adapt to environmental changes."),

    createQuestion(41, "hard",
        "What is a trophic cascade?",
        ["A seasonal migration", "Indirect ecological effects across food-chain levels", "A geological process", "A type of rainfall"],
        1, "Changes at one trophic level can indirectly affect other levels."),

    createQuestion(42, "hard",
        "What is eutrophication?",
        ["Formation of deserts", "Loss of atmospheric oxygen", "Excessive nutrient enrichment of water", "Formation of mountains"],
        2, "Excess nutrients can cause algal blooms and oxygen depletion."),

    createQuestion(43, "hard",
        "What is a population bottleneck?",
        ["A rapid increase in biodiversity", "A migration corridor", "A new habitat", "A sharp reduction in population size"],
        3, "Population bottlenecks can significantly reduce genetic diversity."),

    createQuestion(44, "hard",
        "What is ecological succession?",
        ["Change in ecological communities over time", "Daily animal movement", "Illegal wildlife trade", "Seasonal rainfall"],
        0, "Ecological succession describes changes in community composition over time."),

    createQuestion(45, "hard",
        "What does the Ramsar Convention focus on?",
        ["Desert conservation", "Wetland conservation", "Mountain tourism", "Air pollution"],
        1, "The Ramsar Convention promotes conservation and wise use of wetlands."),

    createQuestion(46, "hard",
        "What is bioaccumulation?",
        ["Formation of new species", "Movement between habitats", "Accumulation of substances within an organism", "Increase in rainfall"],
        2, "Bioaccumulation occurs when substances build up within an organism over time."),

    createQuestion(47, "hard",
        "What is an umbrella species?",
        ["An aquatic species", "A species found only in deserts", "A domesticated species", "A species whose protection benefits many other species"],
        3, "Protecting umbrella species can conserve habitats used by other organisms."),

    createQuestion(48, "hard",
        "What is a biodiversity hotspot?",
        ["A region with exceptional endemism and severe habitat loss", "A region with high temperatures", "Any large forest", "An urban industrial area"],
        0, "Biodiversity hotspots contain exceptional endemic plant diversity and have experienced major habitat loss."),

    createQuestion(49, "hard",
        "What is ecological restoration?",
        ["Removing all vegetation", "Assisting recovery of degraded ecosystems", "Increasing industrial development", "Introducing invasive species"],
        1, "Ecological restoration assists the recovery of damaged or degraded ecosystems."),

    createQuestion(50, "hard",
        "What is a minimum viable population?",
        ["The largest possible population", "The number of predators", "A population size estimated to persist with a specified probability over time", "The number of captive animals"],
        2, "Minimum viable population estimates depend on extinction risk, time horizon and environmental conditions.")

);

