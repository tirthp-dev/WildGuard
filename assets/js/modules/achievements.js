
// ==========================================
// WildGuard - Achievement System
// ==========================================

const DIFFICULTIES = [
    "easy",
    "medium",
    "hard",
    "mixed"
];


// Create Achievement Object

function createAchievement(
    id,
    icon,
    name,
    description,
    current,
    target,
    unit = ""
) {

    const progress = Math.min(
        100,
        Math.max(
            0,
            Math.floor((current / target) * 100)
        )
    );

    return {
        id,
        icon,
        name,
        description,
        current,
        target,
        unit,
        progress,
        unlocked: current >= target
    };
}


// Calculate All Achievements

export function calculateAchievements(history) {

    const totalAttempts = history.length;


    // Highest Quiz Score

    const highestScore = history.reduce(
        (best, record) =>
            Math.max(best, record.percentage),
        0
    );


    // Highest Hard Mode Score

    const highestHardScore = history
        .filter(record =>
            record.difficulty === "hard"
        )
        .reduce(
            (best, record) =>
                Math.max(best, record.percentage),
            0
        );


    // Total Correct Answers

    const totalCorrect = history.reduce(
        (sum, record) =>
            sum + record.score,
        0
    );


    // Completed Difficulty Modes

    const completedModes = new Set(

        history
            .map(record => record.difficulty)
            .filter(difficulty =>
                DIFFICULTIES.includes(difficulty)
            )

    );


    // Achievement Definitions

    return [

        createAchievement(
            "nature-beginner",
            "🌱",
            "Nature Beginner",
            "Complete your first wildlife quiz.",
            totalAttempts,
            1
        ),

        createAchievement(
            "nature-explorer",
            "🧭",
            "Nature Explorer",
            "Complete five wildlife quizzes.",
            totalAttempts,
            5
        ),

        createAchievement(
            "quiz-champion",
            "🏆",
            "Quiz Champion",
            "Score at least 80% in any quiz.",
            highestScore,
            80,
            "%"
        ),

        createAchievement(
            "perfect-scorer",
            "🎯",
            "Perfect Scorer",
            "Achieve a perfect score of 100%.",
            highestScore,
            100,
            "%"
        ),

        createAchievement(
            "wildlife-expert",
            "🦁",
            "Wildlife Expert",
            "Score at least 80% in Hard mode.",
            highestHardScore,
            80,
            "%"
        ),

        createAchievement(
            "earth-guardian",
            "🌍",
            "Earth Guardian",
            "Complete twenty wildlife quizzes.",
            totalAttempts,
            20
        ),

        createAchievement(
            "knowledge-master",
            "🧠",
            "Knowledge Master",
            "Answer 100 questions correctly in total.",
            totalCorrect,
            100
        ),

        createAchievement(
            "wildlife-all-rounder",
            "🥇",
            "Wildlife All-Rounder",
            "Complete quizzes in all four modes.",
            completedModes.size,
            4
        )

    ];

}


// Calculate Achievement Summary

export function getAchievementSummary(achievements) {

    const total = achievements.length;

    const unlocked = achievements.filter(
        achievement => achievement.unlocked
    ).length;

    const locked = total - unlocked;

    const percentage = total

        ? Math.round((unlocked / total) * 100)

        : 0;

    return {
        total,
        unlocked,
        locked,
        percentage
    };

}


// Create Individual Achievement Card

function createAchievementCard(achievement) {

    const card = document.createElement("article");

    card.className = achievement.unlocked

        ? "wg-achievement-card wg-achievement-unlocked"

        : "wg-achievement-card wg-achievement-locked";


    // Card Header

    const header = document.createElement("div");

    header.className = "wg-achievement-header";


    const icon = document.createElement("span");

    icon.className = "wg-achievement-icon";

    icon.textContent = achievement.icon;

    icon.setAttribute("aria-hidden", "true");


    const status = document.createElement("span");

    status.className = "wg-achievement-status";

    status.textContent = achievement.unlocked

        ? "✓ Unlocked"

        : "🔒 Locked";


    header.append(icon, status);


    // Achievement Name

    const name = document.createElement("h3");

    name.textContent = achievement.name;


    // Achievement Description

    const description = document.createElement("p");

    description.className =
        "wg-achievement-description";

    description.textContent =
        achievement.description;


    // Progress Bar

    const progress = document.createElement("progress");

    progress.className = "wg-achievement-progress";

    progress.max = 100;

    progress.value = achievement.progress;

    progress.setAttribute(
        "aria-label",
        `${achievement.name} progress`
    );


    // Progress Information

    const progressText = document.createElement("p");

    progressText.className =
        "wg-achievement-progress-text";

    if (achievement.unlocked) {

        progressText.textContent =
            "Achievement completed!";

    } else {

        progressText.textContent =

            `${achievement.current}${achievement.unit}` +

            ` / ${achievement.target}${achievement.unit}` +

            ` • ${achievement.progress}% completed`;

    }


    // Assemble Card

    card.append(
        header,
        name,
        description,
        progress,
        progressText
    );

    return card;

}


// Render Achievement Dashboard

export function renderAchievements(container, history) {

    if (!container) return;

    container.replaceChildren();


    const achievements =
        calculateAchievements(history);

    const summary =
        getAchievementSummary(achievements);


    // Overall Achievement Summary

    const summaryCard = document.createElement("div");

    summaryCard.className =
        "wg-achievement-summary";


    const summaryHeader = document.createElement("div");

    summaryHeader.className =
        "wg-achievement-summary-header";


    const summaryTitle = document.createElement("strong");

    summaryTitle.textContent =
        "Achievement Progress";


    const percentage = document.createElement("strong");

    percentage.className =
        "wg-achievement-percentage";

    percentage.textContent =
        `${summary.percentage}%`;


    summaryHeader.append(
        summaryTitle,
        percentage
    );


    const overallProgress =
        document.createElement("progress");

    overallProgress.className =
        "wg-achievement-overall-progress";

    overallProgress.max = 100;

    overallProgress.value = summary.percentage;

    overallProgress.setAttribute(
        "aria-label",
        "Overall achievement completion"
    );


    const summaryText = document.createElement("p");

    summaryText.textContent =

        `${summary.unlocked} of ${summary.total} ` +

        `achievements unlocked`;


    summaryCard.append(
        summaryHeader,
        overallProgress,
        summaryText
    );


    // Achievement Cards Grid

    const grid = document.createElement("div");

    grid.className = "wg-achievement-grid";


    achievements.forEach(achievement => {

        grid.appendChild(
            createAchievementCard(achievement)
        );

    });


    // Assemble Achievement Section

    container.append(
        summaryCard,
        grid
    );

    console.log(
        "WildGuard achievements updated:",
        summary
    );

}
