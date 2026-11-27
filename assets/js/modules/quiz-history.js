
// WildGuard Quiz History and Personal Best

import {
    getQuizOwner,
    getQuizOwnerName,
    getStoredQuizHistory,
    setStoredQuizHistory,
    clearStoredQuizHistory
} from "./quiz-storage.js";

const DIFFICULTIES = [
    "easy",
    "medium",
    "hard",
    "mixed"
];

// Retrieve saved quiz history

export function getQuizHistory(
    ownerId = getQuizOwner()
) {

    const history = getStoredQuizHistory(ownerId);

    return history.filter(record =>

        record &&
        DIFFICULTIES.includes(record.difficulty) &&
        Number.isFinite(record.score) &&
        Number.isFinite(record.total) &&
        record.total > 0 &&
        record.score >= 0 &&
        record.score <= record.total &&
        Number.isFinite(record.percentage) &&
        Number.isFinite(record.accuracy) &&
        Number.isFinite(record.timeTaken) &&
        Number.isFinite(Date.parse(record.date))

    );
}



// Save completed quiz attempt

export function saveQuizAttempt({
    result,
    difficulty,
    timeTaken,
    timedOut,
    ownerId = getQuizOwner()
}) {

    const history = getQuizHistory(ownerId);

    const attempt = {

        date: new Date().toISOString(),

        difficulty: difficulty,

        score: result.correct,

        total: result.total,

        percentage: result.percentage,

        accuracy: Number(result.accuracy),

        correct: result.correct,

        incorrect: result.incorrect,

        unanswered: result.skipped,

        timeTaken: timeTaken,

        timedOut: Boolean(timedOut)

    };

    const updatedHistory = [
        attempt,
        ...history
    ];

    try {

        setStoredQuizHistory(
            updatedHistory,
            ownerId
        );

        console.log(
            "Quiz attempt saved successfully!"
        );

        console.log(
            "Quiz owner:",
            ownerId || "Guest"
        );

        return true;

    } catch (error) {

        console.warn(
            "Unable to save quiz history:",
            error
        );

        return false;
    }
}



// Calculate performance statistics

export function getQuizStatistics(history) {

    const totalAttempts = history.length;

    if (totalAttempts === 0) {
        return {
            totalAttempts: 0,
            personalBest: null,
            averageScore: 0,
            averageAccuracy: 0
        };
    }

    const personalBest = history.reduce(
        (best, current) =>
            current.percentage > best.percentage
                ? current
                : best
    );

    const averageScore = history.reduce(
        (sum, record) => sum + record.percentage,
        0
    ) / totalAttempts;

    const averageAccuracy = history.reduce(
        (sum, record) => sum + record.accuracy,
        0
    ) / totalAttempts;

    return {
        totalAttempts,
        personalBest,
        averageScore: Math.round(averageScore),
        averageAccuracy: Math.round(averageAccuracy)
    };
}

// Difficulty-wise performance

function getDifficultyStatistics(history, difficulty) {

    const attempts = history.filter(
        record => record.difficulty === difficulty
    );

    const average = attempts.length
        ? Math.round(
            attempts.reduce(
                (sum, record) => sum + record.percentage,
                0
            ) / attempts.length
        )
        : 0;

    return {
        attempts: attempts.length,
        average
    };
}

// Format quiz duration

function formatTime(seconds) {

    const time = Math.max(0, Math.floor(seconds));

    const minutes = Math.floor(time / 60);
    const remaining = time % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remaining).padStart(2, "0")
    );
}

// Format attempt date

function formatDate(date) {

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Capitalize difficulty name

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

// Clear saved history

export function clearQuizHistory(
    ownerId = getQuizOwner()
) {

    try {

        clearStoredQuizHistory(ownerId);

        console.log(
            "Quiz history cleared successfully!"
        );

        return true;

    } catch (error) {

        console.warn(
            "Unable to clear quiz history:",
            error
        );

        return false;
    }
}


// Create difficulty performance bars

function createDifficultyHTML(history) {

    return DIFFICULTIES.map(difficulty => {

        const stats = getDifficultyStatistics(
            history,
            difficulty
        );

        const percentage = Math.max(
            0,
            Math.min(100, stats.average)
        );

        return `
            <div class="wg-difficulty-row">

                <div class="wg-difficulty-label">
                    <span>
                        ${capitalize(difficulty)}
                        (${stats.attempts} attempts)
                    </span>

                    <strong>
                        ${stats.attempts ? percentage + "%" : "N/A"}
                    </strong>
                </div>

                <progress
                    class="wg-history-progress"
                    max="100"
                    value="${percentage}"
                    aria-label="${capitalize(difficulty)} average score">
                </progress>

            </div>
        `;

    }).join("");
}

// Generate history table

function createHistoryTable(history) {

    if (history.length === 0) {
        return `
            <div class="wg-history-empty">
                <h3>No quiz attempts yet</h3>
                <p>
                    Complete your first wildlife quiz
                    to start tracking your progress.
                </p>
            </div>
        `;
    }

    const rows = history.map(record => `
        <tr>
            <td>${formatDate(record.date)}</td>
            <td>${capitalize(record.difficulty)}</td>
            <td>${record.score}/${record.total}</td>
            <td>${record.percentage}%</td>
            <td>${record.accuracy}%</td>
            <td>${formatTime(record.timeTaken)}</td>
        </tr>
    `).join("");

    return `
        <div class="wg-history-table-wrapper">

            <table class="wg-history-table">

                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Difficulty</th>
                        <th>Score</th>
                        <th>Percentage</th>
                        <th>Accuracy</th>
                        <th>Time</th>
                    </tr>
                </thead>

                <tbody>
                    ${rows}
                </tbody>

            </table>

        </div>
    `;
}

// Render quiz history dashboard

export function renderQuizHistory(container) {

    if (!container) return;

    const ownerId = getQuizOwner();

    const ownerName = getQuizOwnerName();

    const history = getQuizHistory(ownerId);

    const stats = getQuizStatistics(history);

    const best = stats.personalBest
        ? `${stats.personalBest.score}/${stats.personalBest.total}`
        : "—";

    container.innerHTML = `

        <h2 class="wg-history-title">
            Your Wildlife Journey
        </h2>

        <p class="wg-history-subtitle">
            Track your wildlife knowledge and progress.
        </p>

        <div class="wg-history-stats">

            <div class="wg-history-stat">
                <strong>${best}</strong>
                <span>Personal Best</span>
            </div>

            <div class="wg-history-stat">
                <strong>${stats.totalAttempts}</strong>
                <span>Total Attempts</span>
            </div>

            <div class="wg-history-stat">
                <strong>${stats.averageScore}%</strong>
                <span>Average Score</span>
            </div>

            <div class="wg-history-stat">
                <strong>${stats.averageAccuracy}%</strong>
                <span>Average Accuracy</span>
            </div>

        </div>

        <h3 class="wg-history-heading">
            Difficulty-wise Performance
        </h3>

        ${createDifficultyHTML(history)}

        <h3 class="wg-history-heading">
            Quiz Attempt History
        </h3>

        ${createHistoryTable(history)}

        <button
            type="button"
            id="clearQuizHistory"
            class="wg-clear-history"
            ${history.length === 0 ? "disabled" : ""}>

            Clear Quiz History

        </button>

        <p class="wg-history-note">
            Quiz records are stored locally in this browser.
        </p>
    `;

    const clearButton = container.querySelector(
        "#clearQuizHistory"
    );

    const subtitle = container.querySelector(
    ".wg-history-subtitle"
);

subtitle.textContent = ownerId
    ? `Track your wildlife knowledge and progress, ${ownerName}.`
    : "You are viewing guest quiz history.";

    
clearButton.addEventListener("click", () => {

    if (getQuizOwner() !== ownerId) {

        renderQuizHistory(container);

        alert(
            "The active account has changed. " +
            "Please check the updated history."
        );

        return;
    }

    const confirmed = window.confirm(

        `Are you sure you want to delete all ` +
        `quiz history for ${ownerName}? ` +
        `This action cannot be undone.`

    );

    if (!confirmed) return;

    if (getQuizOwner() !== ownerId) {

        renderQuizHistory(container);

        return;
    }

    if (clearQuizHistory(ownerId)) {

        renderQuizHistory(container);

    } else {

        alert("Quiz history could not be cleared.");

    }
});


    console.log(
        "Quiz history dashboard initialized!",
        stats
    );
}
