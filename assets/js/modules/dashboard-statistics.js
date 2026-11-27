
// ==========================================
// WildGuard - Dashboard Statistics Module
// ==========================================



import {
    getQuizHistory,
    getQuizStatistics
} from "./quiz-history.js";


// Calculate Personalized Statistics

export function getDashboardStatistics(ownerId) {

    const history = getQuizHistory(ownerId);

    const stats = getQuizStatistics(history);

    const totalCorrect = history.reduce(
        (sum, record) => sum + record.score,
        0
    );

    const totalLearningTime = history.reduce(
        (sum, record) =>
            sum + Math.max(0, record.timeTaken),
        0
    );

    return {

        history: history,

        totalAttempts: stats.totalAttempts,

        personalBest: stats.personalBest
            ? stats.personalBest.percentage
            : null,

        averageScore: stats.averageScore,

        averageAccuracy: stats.averageAccuracy,

        totalCorrect: totalCorrect,

        totalLearningTime: totalLearningTime,

        recentAttempts: [...history]
            .sort(
                (a, b) =>
                    Date.parse(b.date) -
                    Date.parse(a.date)
            )
            .slice(0, 5)

    };
}


// Format Total Learning Time

export function formatLearningTime(seconds) {

    const total = Math.max(
        0,
        Math.floor(Number(seconds) || 0)
    );

    const hours = Math.floor(total / 3600);

    const minutes = Math.floor(
        (total % 3600) / 60
    );

    const remainingSeconds = total % 60;

    if (hours > 0) {

        return `${hours}h ${minutes}m`;

    }

    if (minutes > 0) {

        return `${minutes}m ${remainingSeconds}s`;

    }

    return `${remainingSeconds}s`;
}


// Format Attempt Duration

export function formatAttemptDuration(seconds) {

    const total = Math.max(
        0,
        Math.floor(Number(seconds) || 0)
    );

    const minutes = Math.floor(total / 60);

    const remaining = total % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remaining).padStart(2, "0")
    );
}


// Format Attempt Date

export function formatAttemptDate(date) {

    return new Date(date).toLocaleString("en-IN", {

        day: "2-digit",

        month: "short",

        year: "numeric",

        hour: "2-digit",

        minute: "2-digit"

    });
}


// Update Statistics Card

function updateStat(id, value) {

    const element = document.getElementById(id);

    if (element) {

        element.textContent = value;

    }
}


// Render Statistics Cards

export function renderDashboardStatistics(stats) {

    updateStat(
        "dashboardTotalAttempts",
        stats.totalAttempts
    );

    updateStat(
        "dashboardPersonalBest",
        stats.personalBest === null
            ? "—"
            : `${stats.personalBest}%`
    );

    updateStat(
        "dashboardAverageScore",
        stats.totalAttempts
            ? `${stats.averageScore}%`
            : "—"
    );

    updateStat(
        "dashboardCorrectAnswers",
        stats.totalCorrect
    );

    updateStat(
        "dashboardAverageAccuracy",
        stats.totalAttempts
            ? `${stats.averageAccuracy}%`
            : "—"
    );

    updateStat(
        "dashboardLearningTime",
        formatLearningTime(
            stats.totalLearningTime
        )
    );
}


// Render Recent Quiz Attempts

export function renderRecentAttempts(
    container,
    attempts
) {

    if (!container) return;

    container.replaceChildren();

    if (attempts.length === 0) {

        const empty = document.createElement("div");

        empty.className = "wg-learning-empty";

        const heading = document.createElement("h3");

        heading.textContent = "No quiz attempts yet";

        const message = document.createElement("p");

        message.textContent =
            "Complete your first wildlife quiz " +
            "to begin tracking your learning journey.";

        empty.append(heading, message);

        container.appendChild(empty);

        return;
    }

    attempts.forEach(attempt => {

        const row = document.createElement("div");

        row.className = "wg-attempt-row";


        const information = document.createElement("div");

        information.className = "wg-attempt-info";


        const title = document.createElement("h3");

        title.textContent =
            attempt.difficulty.charAt(0).toUpperCase() +
            attempt.difficulty.slice(1) +
            " Quiz";


        const date = document.createElement("p");

        date.textContent =
            formatAttemptDate(attempt.date);


        const details = document.createElement("p");

        details.textContent =
            `Score: ${attempt.score}/${attempt.total}` +
            ` | Accuracy: ${attempt.accuracy}%` +
            ` | Time: ${formatAttemptDuration(
                attempt.timeTaken
            )}`;


        information.append(
            title,
            date,
            details
        );


        const score = document.createElement("strong");

        score.className = "wg-attempt-score";

        score.textContent =
            `${attempt.percentage}%`;


        if (attempt.percentage >= 80) {

            score.classList.add("wg-score-high");

        } else if (attempt.percentage >= 50) {

            score.classList.add("wg-score-medium");

        } else {

            score.classList.add("wg-score-low");

        }


        row.append(information, score);

        container.appendChild(row);

    });
}
