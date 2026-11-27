// WildGuard Advanced Quiz Result System

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Calculate quiz performance

export function calculateQuizResult(questions, responses) {
    let correct = 0;
    let incorrect = 0;
    let skipped = 0;

    const review = questions.map((question, index) => {
        const response = responses[index];

        const selected = Array.isArray(response)
            ? response
            : response == null || response === ""
                ? []
                : [response];

        const expected = Array.isArray(question.answers)
            ? question.answers
            : [question.answers];

        let status;

        if (selected.length === 0) {
            status = "skipped";
            skipped++;
        } else if (
            selected.length === expected.length &&
            expected.every(answer => selected.includes(answer))
        ) {
            status = "correct";
            correct++;
        } else {
            status = "incorrect";
            incorrect++;
        }

        return {
            question,
            selected,
            expected,
            status
        };
    });

    const total = questions.length;
    const attempted = correct + incorrect;

    const percentage = total
        ? Math.round((correct / total) * 100)
        : 0;

    const accuracy = attempted
        ? ((correct / attempted) * 100).toFixed(1)
        : "0.0";

    return {
        total,
        correct,
        incorrect,
        skipped,
        attempted,
        percentage,
        accuracy,
        review
    };
}

// Assign performance rank

function getRank(percentage) {
    if (percentage === 100) {
        return {
            title: "Wildlife Guardian",
            message: "Perfect score! Outstanding knowledge."
        };
    }

    if (percentage >= 80) {
        return {
            title: "Conservation Advocate",
            message: "Excellent wildlife conservation knowledge!"
        };
    }

    if (percentage >= 50) {
        return {
            title: "Eco-Learner",
            message: "Good effort! Keep exploring wildlife."
        };
    }

    return {
        title: "Green Beginner",
        message: "Every great guardian starts somewhere!"
    };
}

// Format elapsed time

function formatTime(seconds) {
    const time = Math.max(0, Math.floor(seconds || 0));

    const minutes = Math.floor(time / 60);
    const remainingSeconds = time % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}

// Animate circular score indicator

function animateScore(container, target) {
    const ring = container.querySelector(".wg-score-ring");
    const text = container.querySelector(".wg-score-percent");

    if (!ring || !text) return;

    function update(value) {
        ring.style.setProperty("--score", `${value}%`);
        text.textContent = `${Math.round(value)}%`;
    }

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {
        update(target);
        return;
    }

    const duration = 1000;
    const start = performance.now();

    function animate(now) {
        if (!ring.isConnected) return;

        const progress = Math.min(
            (now - start) / duration,
            1
        );

        update(target * progress);

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }

    requestAnimationFrame(animate);
}

// Generate answer review

function createReviewHTML(review) {
    return review.map((item, index) => {
        const statusLabels = {
            correct: "Correct",
            incorrect: "Incorrect",
            skipped: "Unanswered"
        };

const yourAnswer = item.selected.length
    ? item.selected.map(index =>
        item.question.options[index]
    ).join(", ")
    : "Not answered";

const correctAnswer = item.expected.map(index =>
    item.question.options[index]
).join(", ");

        return `
            <article class="wg-review-card
                            wg-review-${item.status}">

                <div class="wg-review-status">
                    Question ${index + 1}
                    — ${statusLabels[item.status]}
                </div>

                <div class="wg-review-question">
                    ${escapeHTML(item.question.question)}
                </div>

                <p class="wg-review-answer">
                    <strong>Your answer:</strong>
                    ${escapeHTML(yourAnswer)}
                </p>

                <p class="wg-review-answer
                          wg-correct-answer">
                    <strong>Correct answer:</strong>
                    ${escapeHTML(correctAnswer)}
                </p>

                ${item.question.explanation ? `
                    <div class="wg-explanation">
                        <strong>Explanation:</strong>
                        ${escapeHTML(item.question.explanation)}
                    </div>
                ` : ""}

            </article>
        `;
    }).join("");
}

// Render the complete result dashboard

export function renderQuizResult({
    container,
    result,
    difficulty,
    timeTaken,
    timedOut = false,
    onRestart
}) {
    const rank = getRank(result.percentage);

    container.classList.add("wg-result");

    container.innerHTML = `
        <h2 class="wg-result-title">
            Quiz Performance Report
        </h2>

        <p class="wg-result-subtitle">
    ${timedOut
    ? "All question time limits have expired. Quiz completed!"
    : "Quiz completed successfully!"}
</p>

        <div class="wg-score-ring">
            <div class="wg-score-inner">

                <span class="wg-score-percent">
                    0%
                </span>

                <span class="wg-score-text">
                    ${result.correct} / ${result.total} Score
                </span>

            </div>
        </div>

        <h3 class="wg-rank">
            ${rank.title}
        </h3>

        <p class="wg-rank-message">
            ${rank.message}
        </p>

        <div class="wg-result-stats">

            <div class="wg-stat wg-stat-correct">
                <strong>${result.correct}</strong>
                <span>Correct</span>
            </div>

            <div class="wg-stat wg-stat-incorrect">
                <strong>${result.incorrect}</strong>
                <span>Incorrect</span>
            </div>

            <div class="wg-stat wg-stat-skipped">
                <strong>${result.skipped}</strong>
                <span>Unanswered</span>
            </div>

        </div>

        <div class="wg-result-details">

            <div class="wg-detail">
                <span>Difficulty</span>
                <strong>${escapeHTML(difficulty)}</strong>
            </div>

            <div class="wg-detail">
                <span>Time Taken</span>
                <strong>${formatTime(timeTaken)}</strong>
            </div>

            <div class="wg-detail">
                <span>Accuracy</span>
                <strong>${result.accuracy}%</strong>
            </div>

        </div>

        <h3 class="wg-review-heading">
            Detailed Answer Review
        </h3>

        ${createReviewHTML(result.review)}

        <button type="button"
                class="wg-result-btn"
                id="wgRestartQuiz">
            Attempt New Quiz
        </button>
    `;

    container.style.display = "block";

    container
        .querySelector("#wgRestartQuiz")
        .addEventListener("click", onRestart);

    animateScore(container, result.percentage);

    container.scrollIntoView({
        behavior: window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth",
        block: "start"
    });

    console.log("Advanced quiz result generated!", {
        score: result.correct,
        total: result.total,
        incorrect: result.incorrect,
        skipped: result.skipped,
        percentage: result.percentage,
        accuracy: result.accuracy
    });
}