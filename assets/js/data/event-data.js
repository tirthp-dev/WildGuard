
// ==========================================
// WildGuard - Centralized Event Data
// ==========================================

export const eventData = [
    {
        id: "WG-EVT-001",
        title: "Urban Composting Workshop",
        category: "Awareness Program",
        startAt: "2026-12-12T10:00:00+05:30",
        endAt: "2026-12-12T12:00:00+05:30",
        location: "Community Hall, Sector 14",
        description: "Learn how to turn kitchen waste into nutrient-rich compost right from your balcony or backyard. This hands-on session covers all the basics needed to start your zero-waste journey. Bring a small container for starter materials!",
        capacity: 30,
        imageIndex: 0,
        requirements: [
            "Bring a small container",
            "Carry drinking water",
            "Wear comfortable clothes"
        ]
    },
    {
        id: "WG-EVT-002",
        title: "Revitalizing the River Bank",
        category: "Plantation Drive",
        startAt: "2026-12-20T08:00:00+05:30",
        endAt: "2026-12-20T11:00:00+05:30",
        location: "East River Trailhead",
        description: "Help us plant 500 native saplings along the river bank to prevent erosion and restore the natural habitat. Tools and gloves will be provided, but bring water and wear sturdy shoes. A great activity for families!",
        capacity: 50,
        imageIndex: 1,
        requirements: [
            "Wear sturdy shoes",
            "Carry drinking water",
            "Wear comfortable outdoor clothing"
        ]
    },
    {
        id: "WG-EVT-003",
        title: "Bird Watching & Photography Walk",
        category: "Wildlife Week",
        startAt: "2027-01-10T06:30:00+05:30",
        endAt: "2027-01-10T09:00:00+05:30",
        location: "National Park Gate 3",
        description: "A guided tour with local ornithologists to celebrate Wildlife Week. Spot migratory birds and learn photography tips for capturing wildlife ethically. Limited spots available, binoculars recommended.",
        capacity: 20,
        imageIndex: 2,
        requirements: [
            "Binoculars recommended",
            "Carry drinking water",
            "Maintain a safe distance from wildlife",
            "Avoid flash photography"
        ]
    }
];

// ==========================================
// Retrieve Event Categories
// ==========================================

export function getEventCategories() {
    return [...new Set(
        eventData.map(event => event.category)
    )];
}

// ==========================================
// Retrieve Event by ID
// ==========================================

export function getEventById(eventId) {
    return eventData.find(
        event => event.id === eventId
    ) || null;
}

// ==========================================
// Calculate Event Status
// ==========================================

export function getEventStatus(event, now = Date.now()) {
    const start = Date.parse(event.startAt);
    const end = Date.parse(event.endAt);

    if (now < start) {
        return "upcoming";
    }

    if (now < end) {
        return "ongoing";
    }

    return "completed";
}
