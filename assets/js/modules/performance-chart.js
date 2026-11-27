
// ==========================================
// WildGuard - Interactive Performance Chart
// ==========================================

const SVG_NS = "http://www.w3.org/2000/svg";


// Create SVG Element

function createSVG(tag, attributes = {}) {

    const element = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attributes).forEach(
        ([name, value]) => {

            element.setAttribute(name, value);

        }
    );

    return element;
}


// Create SVG Text

function createText(text, attributes = {}) {

    const element = createSVG(
        "text",
        attributes
    );

    element.textContent = text;

    return element;
}


// Keep Chart Values Between 0 and 100

function normalizePercentage(value) {

    return Math.max(
        0,
        Math.min(100, Number(value) || 0)
    );
}


// Display Selected Quiz Attempt Details

function renderSelectedAttempt(container, point) {

    const attempt = point.attempt;

    container.replaceChildren();

    const heading = document.createElement("h3");

    heading.className = "wg-selected-heading";

    heading.textContent =
        `Attempt #${point.attemptNumber}`;

    container.appendChild(heading);


    const date = document.createElement("p");

    date.className = "wg-selected-date";

    date.textContent =
        new Date(attempt.date).toLocaleString("en-IN", {

            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"

        });

    container.appendChild(date);


    const seconds = Math.max(
        0,
        Math.floor(attempt.timeTaken)
    );

    const duration =
        String(Math.floor(seconds / 60))
            .padStart(2, "0") +
        ":" +
        String(seconds % 60)
            .padStart(2, "0");


    const difficulty =
        attempt.difficulty.charAt(0).toUpperCase() +
        attempt.difficulty.slice(1);


    const details = [

        ["Quiz Score", `${attempt.percentage}%`],

        ["Accuracy", `${attempt.accuracy}%`],

        ["Correct Answers",
            `${attempt.score}/${attempt.total}`],

        ["Difficulty", difficulty],

        ["Time Taken", duration],

        ["Total Questions", attempt.total]

    ];


    const grid = document.createElement("div");

    grid.className = "wg-selected-grid";


    details.forEach(([label, value]) => {

        const card = document.createElement("div");

        card.className = "wg-selected-stat";


        const title = document.createElement("span");

        title.textContent = label;


        const result = document.createElement("strong");

        result.textContent = value;


        card.append(title, result);

        grid.appendChild(card);

    });


    container.appendChild(grid);

}


// Render Performance Chart

export function renderPerformanceChart(
    container,
    history,
    metric = "percentage",
    limit = "10"
) {

    if (!container) return;

    container.replaceChildren();


    // Handle Empty History

    if (history.length === 0) {

        const empty = document.createElement("div");

        empty.className = "wg-learning-empty";

        const heading = document.createElement("h3");

        heading.textContent =
            "Your performance graph will appear here";

        const message = document.createElement("p");

        message.textContent =
            "Complete a wildlife quiz to see your progress.";

        empty.append(heading, message);

        container.appendChild(empty);

        return;
    }


    // Arrange Attempts Chronologically

    const chronological = [...history].sort(
        (a, b) =>
            Date.parse(a.date) -
            Date.parse(b.date)
    );

    const totalAttempts = chronological.length;


    // Apply Attempt Filter

    const selectedAttempts = limit === "all"

        ? chronological

        : chronological.slice(
            -Math.max(1, Number(limit) || 10)
        );


    // Determine Selected Metric

    const selectedMetric = metric === "accuracy"
        ? "accuracy"
        : "percentage";

    const metricLabel = selectedMetric === "accuracy"
        ? "Accuracy"
        : "Score";


    // Chart Dimensions

    const width = 720;

    const height = 300;

    const padding = {

        top: 25,

        right: 25,

        bottom: 50,

        left: 55

    };

    const chartWidth =
        width - padding.left - padding.right;

    const chartHeight =
        height - padding.top - padding.bottom;

    const bottom =
        padding.top + chartHeight;


    // Create Main SVG

    const svg = createSVG("svg", {

        viewBox: `0 0 ${width} ${height}`,

        class: "wg-performance-svg",

        role: "group",

        "aria-label":
            `${metricLabel} across ` +
            `${selectedAttempts.length} quiz attempts`

    });


    // Add Horizontal Grid Lines

    [0, 25, 50, 75, 100].forEach(value => {

        const y = bottom -
            (value / 100) * chartHeight;

        svg.appendChild(

            createSVG("line", {

                x1: padding.left,

                y1: y,

                x2: width - padding.right,

                y2: y,

                class: "wg-chart-gridline"

            })

        );

        svg.appendChild(

            createText(`${value}%`, {

                x: padding.left - 12,

                y: y + 4,

                "text-anchor": "end",

                class: "wg-chart-label"

            })

        );

    });


    // Calculate Chart Coordinates

    const points = selectedAttempts.map(
        (attempt, index) => {

            const value = normalizePercentage(
                attempt[selectedMetric]
            );

            const x = selectedAttempts.length === 1

                ? padding.left + chartWidth / 2

                : padding.left +
                    (
                        index /
                        (selectedAttempts.length - 1)
                    ) * chartWidth;

            const y = bottom -
                (value / 100) * chartHeight;

            return {

                x,

                y,

                value,

                attempt,

                attemptNumber:
                    totalAttempts -
                    selectedAttempts.length +
                    index + 1

            };

        }
    );


    // Draw Area Below Line

    if (points.length > 1) {

        const first = points[0];

        const last = points[points.length - 1];

        const areaPath =

            `M ${first.x} ${bottom} ` +

            points.map(
                point =>
                    `L ${point.x} ${point.y}`
            ).join(" ") +

            ` L ${last.x} ${bottom} Z`;

        svg.appendChild(

            createSVG("path", {

                d: areaPath,

                class: "wg-chart-area"

            })

        );


        // Draw Performance Line

        svg.appendChild(

            createSVG("polyline", {

                points: points.map(
                    point => `${point.x},${point.y}`
                ).join(" "),

                class: "wg-chart-line"

            })

        );

    }


// Add Interactive Chart Points and Labels

const labelInterval = Math.max(
    1,
    Math.ceil(points.length / 10)
);


const selectedAttemptDetails =
    document.createElement("div");

selectedAttemptDetails.className =
    "wg-selected-attempt";

selectedAttemptDetails.setAttribute(
    "aria-live",
    "polite"
);


// Create Selection Indicator

const selectionLine = createSVG("line", {

    class: "wg-chart-selection-line",

    y1: padding.top,

    y2: bottom

});

svg.appendChild(selectionLine);


const selectedValueLabel = createText("", {

    class: "wg-chart-selected-value",

    "text-anchor": "middle"

});

svg.appendChild(selectedValueLabel);


const pointElements = [];


// Select a Particular Attempt

function selectPoint(index) {

    const point = points[index];

    if (!point) return;


    pointElements.forEach((element, i) => {

        const isSelected = i === index;

        element.circle.classList.toggle(
            "wg-point-selected",
            isSelected
        );

        element.group.setAttribute(
            "aria-pressed",
            String(isSelected)
        );

        element.circle.setAttribute(

            "r",

            isSelected
                ? 8
                : points.length > 30 ? 3 : 5

        );

    });


    selectionLine.setAttribute("x1", point.x);

    selectionLine.setAttribute("x2", point.x);


    selectedValueLabel.setAttribute(

        "x",

        Math.max(
            25,
            Math.min(width - 25, point.x)
        )

    );

    selectedValueLabel.setAttribute(
        "y",
        Math.max(12, point.y - 14)
    );

    selectedValueLabel.textContent =
        `${point.value}%`;


    renderSelectedAttempt(
        selectedAttemptDetails,
        point
    );

}


// Create Clickable Graph Points

points.forEach((point, index) => {

    const group = createSVG("g", {

        class: "wg-chart-point-group",

        tabindex: "0",

        role: "button",

        "aria-pressed": "false",

        "aria-label":
            `Attempt ${point.attemptNumber}, ` +
            `${metricLabel}: ${point.value}%`

    });


    // Larger Invisible Touch Area

    const hitRadius = points.length === 1

        ? 20

        : Math.min(
            20,
            chartWidth /
            (points.length - 1) / 2
        );


    const hitArea = createSVG("circle", {

        cx: point.x,

        cy: point.y,

        r: hitRadius,

        fill: "transparent",

        class: "wg-chart-hit-area"

    });


    // Visible Graph Point

    const circle = createSVG("circle", {

        cx: point.x,

        cy: point.y,

        r: points.length > 30 ? 3 : 5,

        class: "wg-chart-point"

    });


    // Hover Tooltip

    const tooltip = createSVG("title");

    tooltip.textContent =
        `Attempt ${point.attemptNumber}\n` +
        `Score: ${point.attempt.percentage}%\n` +
        `Accuracy: ${point.attempt.accuracy}%\n` +
        `Difficulty: ${point.attempt.difficulty}`;


    group.append(
        hitArea,
        circle,
        tooltip
    );


    // Mouse Click and Mobile Tap

    group.addEventListener("click", () => {

        selectPoint(index);

    });


    // Keyboard Accessibility

    group.addEventListener("keydown", event => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            selectPoint(index);

        }

    });


    pointElements.push({

        group: group,

        circle: circle

    });


    svg.appendChild(group);


    // Display Attempt Number

    if (

        index % labelInterval === 0 ||

        index === points.length - 1

    ) {

        svg.appendChild(

            createText(
                point.attemptNumber,
                {

                    x: point.x,

                    y: bottom + 22,

                    "text-anchor": "middle",

                    class: "wg-chart-label"

                }
            )

        );

    }

});

    
    // Horizontal Axis Title

    svg.appendChild(

        createText("Quiz Attempt", {

            x: padding.left + chartWidth / 2,

            y: height - 7,

            "text-anchor": "middle",

            class: "wg-chart-axis-title"

        })

    );


    // Display Chart

    container.appendChild(svg);


    
// Display Interaction Instructions

const instruction = document.createElement("p");

instruction.className = "wg-chart-summary";

instruction.textContent =
    "Click or tap any graph point to view " +
    "the details of that quiz attempt.";

container.appendChild(instruction);


// Display Selected Attempt Details

container.appendChild(selectedAttemptDetails);


// Select Latest Attempt by Default

selectPoint(points.length - 1);


}
