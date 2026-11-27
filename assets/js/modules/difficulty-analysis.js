
// ==========================================
// WildGuard - Difficulty Performance Analysis
// ==========================================

const DIFFICULTIES = [
    "easy",
    "medium",
    "hard",
    "mixed"
];


// Capitalize Difficulty Name

function capitalize(value) {

    return value.charAt(0).toUpperCase() +
        value.slice(1);

}


// Calculate Difficulty Statistics

export function calculateDifficultyAnalysis(history) {

    return DIFFICULTIES.map(difficulty => {

        const records = history.filter(

            record =>
                record.difficulty === difficulty

        );

        const attempts = records.length;


        const averageScore = attempts

            ? Math.round(

                records.reduce(
                    (sum, record) =>
                        sum + record.percentage,
                    0
                ) / attempts

            )

            : null;


        const averageAccuracy = attempts

            ? Math.round(

                records.reduce(
                    (sum, record) =>
                        sum + record.accuracy,
                    0
                ) / attempts

            )

            : null;


        const bestScore = attempts

            ? records.reduce(
                (best, record) =>
                    Math.max(
                        best,
                        record.percentage
                    ),
                0
            )

            : null;


        return {

            difficulty,

            name: capitalize(difficulty),

            attempts,

            averageScore,

            averageAccuracy,

            bestScore

        };

    });

}


// Identify Strongest and Weakest Difficulty

export function identifyDifficultyStrengths(analysis) {

    const attempted = analysis.filter(

        record => record.attempts > 0

    );


    if (attempted.length === 0) {

        return {
            strongest: [],
            weakest: [],
            comparable: false
        };

    }


    const highest = Math.max(

        ...attempted.map(
            record => record.averageScore
        )

    );


    const lowest = Math.min(

        ...attempted.map(
            record => record.averageScore
        )

    );


    return {

        strongest: attempted.filter(
            record => record.averageScore === highest
        ),

        weakest: attempted.length > 1

            ? attempted.filter(
                record => record.averageScore === lowest
            )

            : [],

        comparable: attempted.length > 1

    };

}


// Generate Personalized Recommendation

export function getDifficultyRecommendation(analysis) {

    const totalAttempts = analysis.reduce(

        (sum, record) =>
            sum + record.attempts,

        0

    );


    // New Member

    if (totalAttempts === 0) {

        return {

            difficulty: "easy",

            message:
                "Start with an Easy wildlife quiz " +
                "to build your foundational knowledge."

        };

    }


    // Encourage Unattempted Modes

    const unattempted = analysis.find(

        record => record.attempts === 0

    );


    if (unattempted) {

        return {

            difficulty: unattempted.difficulty,

            message:
                `You haven't attempted ${unattempted.name} ` +
                "mode yet. Try this difficulty to " +
                "expand your wildlife knowledge."

        };

    }


    // Find Lowest Performing Difficulty

    const ranked = [...analysis].sort(

        (a, b) =>
            a.averageScore - b.averageScore ||
            a.attempts - b.attempts

    );


    const weakest = ranked[0];


    // Recommend Improvement

    if (weakest.averageScore < 80) {

        return {

            difficulty: weakest.difficulty,

            message:
                `Your average score in ${weakest.name} ` +
                `mode is ${weakest.averageScore}%. ` +
                "Practise this difficulty to improve " +
                "your wildlife knowledge."

        };

    }


    // Strong Overall Performance

    return {

        difficulty: "hard",

        message:
            "Excellent progress! Your average score " +
            "is at least 80% in every difficulty. " +
            "Challenge yourself with another Hard quiz."

    };

}


// Create Difficulty Performance Row

function createDifficultyRow(record) {

    const row = document.createElement("div");

    row.className = "wg-analysis-row";


    const header = document.createElement("div");

    header.className = "wg-analysis-row-header";


    const title = document.createElement("strong");

    title.textContent = record.name;


    const score = document.createElement("strong");

    score.textContent = record.attempts

        ? `${record.averageScore}%`

        : "N/A";


    header.append(title, score);


    const progress = document.createElement("progress");

    progress.className =
        `wg-analysis-progress wg-analysis-${record.difficulty}`;

    progress.max = 100;

    progress.value = record.averageScore ?? 0;

    progress.setAttribute(

        "aria-label",

        `${record.name} average quiz score`

    );


    const details = document.createElement("p");

    details.className = "wg-analysis-details";

    details.textContent = record.attempts

        ? `${record.attempts} attempt(s)` +
          ` | Best: ${record.bestScore}%` +
          ` | Accuracy: ${record.averageAccuracy}%`

        : "No attempts yet";


    row.append(
        header,
        progress,
        details
    );

    return row;

}


// Create Strength or Weakness Card

function createInsightCard(title, records, type) {

    const card = document.createElement("article");

    card.className =
        `wg-insight-card wg-insight-${type}`;


    const label = document.createElement("p");

    label.textContent = title;


    const name = document.createElement("h3");

    name.textContent = records.length

        ? records.map(record => record.name).join(", ")

        : "Not available";


    const details = document.createElement("p");

    details.textContent = records.length

        ? `${records[0].averageScore}% average score`

        : "More quiz attempts are needed.";


    card.append(
        label,
        name,
        details
    );

    return card;

}


// Render Difficulty Analysis

export function renderDifficultyAnalysis(container, history) {

    if (!container) return;

    container.replaceChildren();


    const analysis =
        calculateDifficultyAnalysis(history);

    const strengths =
        identifyDifficultyStrengths(analysis);

    const recommendation =
        getDifficultyRecommendation(analysis);


    // Difficulty Comparison Panel

    const comparison = document.createElement("div");

    comparison.className =
        "wg-analysis-comparison";


    analysis.forEach(record => {

        comparison.appendChild(
            createDifficultyRow(record)
        );

    });


    // Strength and Weakness Cards

    const insights = document.createElement("div");

    insights.className = "wg-insight-grid";


    const allTied =

        strengths.comparable &&

        strengths.strongest.length ===
        analysis.filter(
            record => record.attempts > 0
        ).length;


    insights.append(

        createInsightCard(

            "Strongest Difficulty",

            strengths.strongest,

            "strong"

        ),

        createInsightCard(

            allTied

                ? "Equal Performance"

                : "Needs Improvement",

            strengths.weakest,

            "weak"

        )

    );


    // Personalized Recommendation Panel

    const recommendationCard =
        document.createElement("div");

    recommendationCard.className =
        "wg-recommendation-card";


    const heading = document.createElement("h3");

    heading.textContent =
        "💡 Personalized Recommendation";


    const message = document.createElement("p");

    message.textContent =
        recommendation.message;


    const practiceLink = document.createElement("a");

    practiceLink.className =
        "wg-learning-button";


    practiceLink.href =

        "microproject_quiz.html?difficulty=" +

        encodeURIComponent(
            recommendation.difficulty
        );


    practiceLink.textContent =

        `Practise ${capitalize(
            recommendation.difficulty
        )} Quiz →`;


    recommendationCard.append(
        heading,
        message,
        practiceLink
    );


    // Assemble Analysis Dashboard

    container.append(
        comparison,
        insights,
        recommendationCard
    );

    console.log(
        "Difficulty performance analysis updated!",
        analysis
    );

}
