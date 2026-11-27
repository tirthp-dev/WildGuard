
import {
    saveQuizAttempt,
    renderQuizHistory
} from "./modules/quiz-history.js";

import {
    calculateQuizResult,
    renderQuizResult
} from "./modules/quiz-results.js";

import { quizQuestions } from "./data/quiz-data.js";

import {
    getQuizOwner,
    getQuizOwnerName
} from "./modules/quiz-storage.js";

// DOM Elements

const form = document.getElementById("wildlifeQuiz");
const questionsContainer = document.getElementById("questionsContainer");
const resultDiv = document.getElementById("result");

const quizSetup = document.getElementById("quizSetup");
const quizHistoryContainer = document.getElementById("quizHistory");
const difficultySelect = document.getElementById("difficulty");
const startButton = document.getElementById("startQuiz");
const newQuizButton = document.getElementById("newQuiz");

const questionCounter = document.getElementById("questionCounter");
const quizTimer = document.getElementById("quizTimer");
const difficultyDisplay = document.getElementById("difficultyDisplay");

const answeredCounter = document.getElementById("answeredCounter");
const progressPercentage = document.getElementById("progressPercentage");
const quizProgress = document.getElementById("quizProgress");

const questionNavigator = document.getElementById("questionNavigator");

const previousButton = document.getElementById("previousQuestion");
const nextButton = document.getElementById("nextQuestion");

const quizOwnerDisplay =
    document.getElementById("quizOwnerDisplay");

const activeQuizOwnerDisplay =
    document.getElementById("activeQuizOwnerDisplay");
// Quiz Configuration

const QUESTIONS_PER_QUIZ = 10;

const TIME_LIMITS = {
    easy: 15,
    medium: 25,
    hard: 40,
    mixed: 25
};


// Quiz State

let activeQuestions = [];
let userAnswers = {};
let currentQuestionIndex = 0;

let selectedDifficulty = "mixed";
let quizSubmitted = false;

let remainingTime = 0;
let deadline = 0;
let timerInterval = null;

// Individual Question Timer State

let questionTimeRemaining = {};
let lockedQuestions = new Set();
let quizStartedAt = 0;

// Personalized Quiz State

let quizOwnerId = null;

let quizOwnerName = "Guest";

// Fisher-Yates Shuffle


// Display Current Quiz Participant

function updateQuizOwnerDisplay() {

    const ownerId = getQuizOwner();

    const ownerName = getQuizOwnerName();

    if (!quizOwnerDisplay) return;

    quizOwnerDisplay.textContent = ownerId

        ? `Playing as: ${ownerName}`

        : "Playing as: Guest";

}


function shuffleArray(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];

    }

    return shuffled;
}

// Select Random Questions

function selectQuestions(difficulty) {

    const availableQuestions = difficulty === "mixed"
        ? quizQuestions
        : quizQuestions.filter(question =>
            question.difficulty === difficulty
        );

    return shuffleArray(availableQuestions)
        .slice(0, QUESTIONS_PER_QUIZ)
        .map(question => ({

            ...question,

            shuffledOptions: shuffleArray(
                question.options.map((option, index) => ({
                    text: option,
                    value: index
                }))
            )

        }));
}

// Start Quiz

function startQuiz() {

    stopTimer();

    selectedDifficulty = difficultySelect.value;

    activeQuestions = selectQuestions(selectedDifficulty);

    if (activeQuestions.length === 0) {
        alert("No questions available.");
        return;
    }

    userAnswers = {};
    currentQuestionIndex = 0;
    quizSubmitted = false;

    // Capture quiz participant

quizOwnerId = getQuizOwner();

quizOwnerName = getQuizOwnerName();

if (activeQuizOwnerDisplay) {

    activeQuizOwnerDisplay.textContent =
        `Playing as: ${quizOwnerName}`;

}

    lockedQuestions.clear();
    questionTimeRemaining = {};
    quizStartedAt = Date.now();

    activeQuestions.forEach(question => {
        questionTimeRemaining[question.id] =
            (TIME_LIMITS[question.difficulty] || 25) * 1000;
    });

    remainingTime = Math.ceil(
        questionTimeRemaining[activeQuestions[0].id] / 1000
    );

    resultDiv.replaceChildren();
    resultDiv.style.display = "none";

    newQuizButton.hidden = true;

    quizSetup.hidden = true;
    form.hidden = false;

    difficultyDisplay.textContent =
        selectedDifficulty.charAt(0).toUpperCase() +
        selectedDifficulty.slice(1);

    quizProgress.max = activeQuestions.length;

    renderQuestion();
    updateProgress();
    startTimer();

    console.log("Quiz started:", selectedDifficulty);

    console.log(
        "Selected question IDs:",
        activeQuestions.map(question => question.id)
    );
}

// Render Current Question

function renderQuestion() {

    questionsContainer.replaceChildren();

    const question = activeQuestions[currentQuestionIndex];

    if (!question) {
        return;
    }

    questionCounter.textContent =
        `${currentQuestionIndex + 1} / ${activeQuestions.length}`;

    const card = document.createElement("div");
    card.className = "card";

    const questionText = document.createElement("p");
    questionText.className = "ques";
    questionText.id = "currentQuestionText";

    questionText.textContent =
        `${currentQuestionIndex + 1}. ${question.question}`;

    card.appendChild(questionText);

    const optionsGroup = document.createElement("div");

    optionsGroup.setAttribute("role", "group");

    optionsGroup.setAttribute(
        "aria-labelledby",
        "currentQuestionText"
    );

    const savedAnswers = userAnswers[question.id] || [];

    question.shuffledOptions.forEach(option => {

        const label = document.createElement("label");
        label.className = "choice";

        const input = document.createElement("input");

        input.type = question.answers.length > 1
            ? "checkbox"
            : "radio";

        input.name = `q${question.id}`;
        input.value = option.value;

        input.checked = savedAnswers.includes(option.value);

        input.addEventListener("change", saveAnswer);

        label.appendChild(input);

        label.appendChild(
            document.createTextNode(option.text)
        );

        optionsGroup.appendChild(label);

    });

    card.appendChild(optionsGroup);

    questionsContainer.appendChild(card);

    previousButton.disabled = findAvailableQuestion(-1) === -1;

    nextButton.disabled = findAvailableQuestion(1) === -1;

    renderNavigator();
}

// Save Selected Answers

function saveAnswer() {

    if (quizSubmitted) {
        return;
    }

    const question = activeQuestions[currentQuestionIndex];

    if (!question || lockedQuestions.has(question.id)) {
        return;
    }

    if (Date.now() >= deadline) {
        expireCurrentQuestion();
        return;
    }

    const selectedInputs = questionsContainer.querySelectorAll(
        "input:checked"
    );

    userAnswers[question.id] = Array.from(selectedInputs)
        .map(input => Number(input.value));

    updateProgress();
    renderNavigator();
}


// Navigate Between Questions

function goToQuestion(index) {

    if (quizSubmitted) {
        return;
    }

    if (index < 0 || index >= activeQuestions.length) {
        return;
    }

    if (index === currentQuestionIndex) {
        return;
    }

    const currentQuestion =
        activeQuestions[currentQuestionIndex];

    const targetQuestion = activeQuestions[index];

    if (lockedQuestions.has(targetQuestion.id)) {
        return;
    }

    if (Date.now() >= deadline) {
        expireCurrentQuestion();
        return;
    }

    questionTimeRemaining[currentQuestion.id] =
        Math.max(0, deadline - Date.now());

    stopTimer();

    currentQuestionIndex = index;

    renderQuestion();
    startTimer();
}

// Question Navigator

function renderNavigator() {

    questionNavigator.replaceChildren();

    activeQuestions.forEach((question, index) => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "question-number";
        button.textContent = index + 1;

        const isAnswered =
            (userAnswers[question.id] || []).length > 0;

        const isLocked =
            lockedQuestions.has(question.id);

        if (isAnswered) {
            button.classList.add("answered");
        }

        if (index === currentQuestionIndex) {
            button.classList.add("current");
            button.setAttribute("aria-current", "step");
        }

        if (isLocked) {

            button.classList.add("locked");
            button.disabled = true;

            button.title = isAnswered
                ? "Time expired - Answer saved"
                : "Time expired - Question skipped";

            button.setAttribute(
                "aria-label",
                `Question ${index + 1}, ${button.title}`
            );

        } else {

            button.setAttribute(
                "aria-label",
                `Question ${index + 1}, ${
                    isAnswered ? "answered" : "unanswered"
                }`
            );

            button.addEventListener("click", () => {
                goToQuestion(index);
            });
        }

        questionNavigator.appendChild(button);
    });
}
// Count Answered Questions

function getAnsweredCount() {

    return activeQuestions.filter(question =>
        (userAnswers[question.id] || []).length > 0
    ).length;
}

// Update Progress Bar

function updateProgress() {

    const answered = getAnsweredCount();

    const total = activeQuestions.length;

    const percentage = total === 0
        ? 0
        : Math.round((answered / total) * 100);

    answeredCounter.textContent =
        `Answered: ${answered} / ${total}`;

    progressPercentage.textContent =
        `${percentage}%`;

    quizProgress.value = answered;
}

// Countdown Timer

// Individual Question Countdown Timer

function updateTimerDisplay() {

    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;

    quizTimer.textContent =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;

    quizTimer.classList.toggle(
        "timer-warning",
        remainingTime <= 5
    );
}

function startTimer() {

    stopTimer();

    const question = activeQuestions[currentQuestionIndex];

    if (!question || quizSubmitted) {
        return;
    }

    deadline = Date.now() +
        questionTimeRemaining[question.id];

    remainingTime = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
    );

    updateTimerDisplay();

    timerInterval = setInterval(() => {

        remainingTime = Math.max(
            0,
            Math.ceil((deadline - Date.now()) / 1000)
        );

        updateTimerDisplay();

        if (remainingTime === 0) {
            expireCurrentQuestion();
        }

    }, 100);
}

function stopTimer() {

    if (timerInterval !== null) {

        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Find the next available question

function findAvailableQuestion(direction) {

    let index = currentQuestionIndex + direction;

    while (
        index >= 0 &&
        index < activeQuestions.length
    ) {

        const question = activeQuestions[index];

        if (!lockedQuestions.has(question.id)) {
            return index;
        }

        index += direction;
    }

    return -1;
}

// Lock expired question

function expireCurrentQuestion() {

    if (quizSubmitted) {
        return;
    }

    const question = activeQuestions[currentQuestionIndex];

    if (!question || lockedQuestions.has(question.id)) {
        return;
    }

    stopTimer();

    questionTimeRemaining[question.id] = 0;

    lockedQuestions.add(question.id);

    const isAnswered =
        (userAnswers[question.id] || []).length > 0;

    console.log(
        `Question ${currentQuestionIndex + 1} expired.`,
        isAnswered ? "Answer saved." : "Question skipped."
    );

    renderNavigator();

    // Finish only when every question is locked

    if (lockedQuestions.size === activeQuestions.length) {

        submitQuiz(true);
        return;
    }

    // Find next unlocked question

    let nextIndex = findAvailableQuestion(1);

    // Return to earlier unfinished questions if needed

    if (nextIndex === -1) {
        nextIndex = findAvailableQuestion(-1);
    }

    if (nextIndex !== -1) {

        currentQuestionIndex = nextIndex;

        renderQuestion();
        updateProgress();
        startTimer();

        showTimerNotice(isAnswered);
    }
}

// Display question expiry notification

function showTimerNotice(isAnswered) {

    const notice = document.createElement("p");

    notice.className = "wg-timer-notice";

    notice.setAttribute("role", "status");

    notice.textContent = isAnswered
        ? "Time's up! Previous answer saved."
        : "Time's up! Previous question skipped.";

    questionsContainer.prepend(notice);
}
// Advanced Quiz Result System

function displayResult(result, timedOut, timeTaken) {

    form.hidden = true;

    newQuizButton.hidden = true;

    renderQuizResult({
        container: resultDiv,
        result: result,
        difficulty: selectedDifficulty,
        timeTaken: timeTaken,
        timedOut: timedOut,
        onRestart: resetQuiz
    });
}


// Submit Quiz


 function submitQuiz(timedOut = false) {

    if (quizSubmitted || activeQuestions.length === 0) {
        return;
    }

    const unanswered =
        activeQuestions.length - getAnsweredCount();

    if (!timedOut) {

        const message = unanswered > 0
            ? `You have ${unanswered} unanswered question(s). Submit anyway?`
            : "Are you sure you want to submit the quiz?";

        if (!window.confirm(message)) {

            if (Date.now() >= deadline) {
                expireCurrentQuestion();
            }

            return;
        }
    }

    quizSubmitted = true;

    stopTimer();

    // Calculate total elapsed quiz time

    const timeTaken = Math.max(
        0,
        Math.floor((Date.now() - quizStartedAt) / 1000)
    );

    // Arrange answers in question order

    const responses = activeQuestions.map(question =>
        userAnswers[question.id] || []
    );

    // Calculate advanced results

    const result = calculateQuizResult(
        activeQuestions,
        responses
    );

    // Save completed quiz attempt

    const historySaved = saveQuizAttempt({
    result: result,
    difficulty: selectedDifficulty,
    timeTaken: timeTaken,
    timedOut: timedOut,
    ownerId: quizOwnerId
});
  

    // Display performance dashboard

    displayResult(result, timedOut, timeTaken);

    // Display saved quiz participant

if (historySaved) {

    const ownerNotice = document.createElement("p");

    ownerNotice.textContent =
        `Quiz attempt saved for: ${quizOwnerName}`;

    ownerNotice.setAttribute("role", "status");

    ownerNotice.style.textAlign = "center";

    resultDiv.appendChild(ownerNotice);

}

    if (!historySaved) {

        const notice = document.createElement("p");

        notice.textContent =
            "Quiz completed, but this attempt could not " +
            "be permanently saved in your browser.";

        notice.setAttribute("role", "status");

        resultDiv.appendChild(notice);
    }

    console.log("Quiz completed. Score:", result.correct);

    console.log("Quiz performance:", {
        difficulty: selectedDifficulty,
        total: result.total,
        correct: result.correct,
        incorrect: result.incorrect,
        unanswered: result.skipped,
        percentage: result.percentage,
        accuracy: result.accuracy,
        timeTaken: timeTaken,
        timedOut: timedOut,
        lockedQuestions: lockedQuestions.size
    });
}
    

// Reset Quiz

function resetQuiz() {

    stopTimer();

    activeQuestions = [];
    userAnswers = {};

    lockedQuestions.clear();
    questionTimeRemaining = {};
    quizStartedAt = 0;
    remainingTime = 0;
    deadline = 0;

    currentQuestionIndex = 0;
    quizSubmitted = false;

    questionsContainer.replaceChildren();
    questionNavigator.replaceChildren();

    resultDiv.replaceChildren();
    resultDiv.classList.remove("wg-result");
    resultDiv.style.display = "none";

    form.hidden = true;
    newQuizButton.hidden = true;
    quizSetup.hidden = false;

// Refresh quiz performance history

quizOwnerId = null;

quizOwnerName = "Guest";

updateQuizOwnerDisplay();

renderQuizHistory(quizHistoryContainer);

startButton.focus();
}

// Event Listeners

startButton.addEventListener("click", startQuiz);

newQuizButton.addEventListener("click", resetQuiz);

previousButton.addEventListener("click", (event) => {

    event.preventDefault();

    const index = findAvailableQuestion(-1);

    if (index !== -1) {
        goToQuestion(index);
    }
});

nextButton.addEventListener("click", (event) => {

    event.preventDefault();

    const index = findAvailableQuestion(1);

    if (index !== -1) {
        goToQuestion(index);
    }
});

form.addEventListener("submit", event => {

    event.preventDefault();

    submitQuiz();

});

// Initialization

console.log("WildGuard Quiz initialized successfully!");

console.log(`Question bank loaded: ${quizQuestions.length}`);

console.log("Interactive quiz controls initialized!");

// Initialize Quiz History

renderQuizHistory(quizHistoryContainer);

console.log("Quiz history system initialized!");

// Phase 2.1.6 - Question Bank Validation

function validateQuestionBank() {

    const ids = new Set();
    const errors = [];

    quizQuestions.forEach((question, index) => {

        if (question.id == null) {
            errors.push(`Missing ID at position ${index}`);
        }

        if (ids.has(question.id)) {
            errors.push(`Duplicate ID: ${question.id}`);
        }

        ids.add(question.id);

        if (
            !Array.isArray(question.options) ||
            question.options.length < 2
        ) {
            errors.push(
                `Invalid options for question ${question.id}`
            );
        }

        if (
            !["easy", "medium", "hard"]
                .includes(question.difficulty)
        ) {
            errors.push(
                `Invalid difficulty for question ${question.id}`
            );
        }
    });

    console.table({
        total: quizQuestions.length,
        uniqueIDs: ids.size,
        easy: quizQuestions.filter(
            q => q.difficulty === "easy"
        ).length,
        medium: quizQuestions.filter(
            q => q.difficulty === "medium"
        ).length,
        hard: quizQuestions.filter(
            q => q.difficulty === "hard"
        ).length
    });

    if (errors.length === 0) {
        console.log("Question bank validation passed!");
    } else {
        console.error("Question bank errors:", errors);
    }
}

validateQuestionBank();


// Personalized Quiz Initialization

updateQuizOwnerDisplay();


// Refresh Current Account Information

function refreshQuizAccount() {

    updateQuizOwnerDisplay();

    if (!quizSetup.hidden) {

        renderQuizHistory(
            quizHistoryContainer
        );

    }
}


// Synchronize Account and History Changes

window.addEventListener("storage", event => {

    if (

        event.key === null ||

        event.key === "wildguard_session_v1" ||

        event.key === "wildguard_users_v1" ||

        event.key === "wildguard_quiz_history_v1" ||

        (
            typeof event.key === "string" &&
            event.key.startsWith(
                "wildguard_quiz_history_user_v1_"
            )
        )

    ) {

        refreshQuizAccount();

    }
});


// Refresh When Returning to Quiz Page

window.addEventListener(
    "pageshow",
    refreshQuizAccount
);

console.log(
    "Personalized quiz integration initialized!"
);


// ==========================================
// WildGuard - Recommended Quiz Difficulty
// ==========================================

function applyRecommendedDifficulty() {

    const params = new URLSearchParams(
        window.location.search
    );


    const recommendedDifficulty =
        params.get("difficulty");


    const validDifficulties = [

        "easy",

        "medium",

        "hard",

        "mixed"

    ];


    if (
        !validDifficulties.includes(
            recommendedDifficulty
        )
    ) {

        return;

    }


    const difficultySelect =
        document.getElementById("difficulty");


    if (!difficultySelect) return;


    difficultySelect.value =
        recommendedDifficulty;


    difficultySelect.dispatchEvent(

        new Event("change", {
            bubbles: true
        })

    );


    console.log(

        "Recommended difficulty selected:",

        recommendedDifficulty

    );

}


// Apply Recommended Difficulty on Page Load

applyRecommendedDifficulty();
