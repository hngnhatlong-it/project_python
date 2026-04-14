// ============================================================
// IT-VOCAB - Quiz JavaScript
// ============================================================

let questions = [];
let currentQuestionIndex = 0;
let userAnswers = {};
let correctCount = 0;
let incorrectCount = 0;
let timerInterval = null;
let timerSeconds = 0;
let quizStarted = false;

// ===== INIT =====
function initQuiz(questionData) {
    questions = questionData;

    if (questions.length === 0) {
        document.getElementById('questionCard').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-question-circle empty-state-icon"></i>
                <h4>Chưa có câu hỏi nào</h4>
                <p>Chủ đề này chưa có câu hỏi quiz</p>
            </div>`;
        return;
    }

    document.getElementById('totalQ').textContent = questions.length;
    buildQuestionMap();
    loadQuestion(0);
    startTimer();
    quizStarted = true;
}

// ===== BUILD QUESTION MAP =====
function buildQuestionMap() {
    const mapEl = document.getElementById('questionMap');
    if (!mapEl) return;

    mapEl.innerHTML = '';
    questions.forEach((q, i) => {
        const dot = document.createElement('button');
        dot.className = 'question-dot';
        dot.id = `qdot-${i}`;
        dot.textContent = i + 1;
        dot.style.cssText = `
            width:32px;height:32px;border-radius:8px;border:1px solid var(--border-light);
            background:var(--bg-glass);color:var(--text-muted);font-size:0.75rem;font-weight:600;
            cursor:pointer;transition:var(--transition);
        `;
        dot.addEventListener('click', () => {
            if (userAnswers[currentQuestionIndex] !== undefined || currentQuestionIndex === i) {
                loadQuestion(i);
            }
        });
        mapEl.appendChild(dot);
    });

    updateQuestionMap();
}

function updateQuestionMap() {
    questions.forEach((q, i) => {
        const dot = document.getElementById(`qdot-${i}`);
        if (!dot) return;

        if (i === currentQuestionIndex) {
            dot.style.background = 'var(--primary)';
            dot.style.borderColor = 'var(--primary)';
            dot.style.color = 'white';
        } else if (userAnswers[i] !== undefined) {
            const isCorrect = checkAnswer(i, userAnswers[i]);
            dot.style.background = isCorrect ? 'rgba(86,207,178,0.3)' : 'rgba(255,107,107,0.3)';
            dot.style.borderColor = isCorrect ? 'var(--accent-green)' : 'var(--accent)';
            dot.style.color = isCorrect ? 'var(--accent-green)' : 'var(--accent)';
        } else {
            dot.style.background = 'var(--bg-glass)';
            dot.style.borderColor = 'var(--border-light)';
            dot.style.color = 'var(--text-muted)';
        }
    });
}

// ===== LOAD QUESTION =====
function loadQuestion(index) {
    currentQuestionIndex = index;
    const question = questions[index];

    document.getElementById('currentQ').textContent = index + 1;

    // Progress
    const progress = ((index + 1) / questions.length) * 100;
    animateProgressBar('quizProgress', progress);

    // Type and difficulty badge
    const typeEl = document.getElementById('questionTypeBadge');
    const typeConfig = {
        'multiple_choice': { text: '📋 Trắc Nghiệm', class: 'rgba(108,99,255,0.15)', textColor: 'var(--primary)', borderColor: 'rgba(108,99,255,0.3)' },
        'fill_blank': { text: '✏️ Điền Từ', class: 'rgba(62,207,207,0.15)', textColor: 'var(--secondary)', borderColor: 'rgba(62,207,207,0.3)' },
        'matching': { text: '🔗 Ghép Nghĩa', class: 'rgba(255,179,71,0.15)', textColor: 'var(--accent-orange)', borderColor: 'rgba(255,179,71,0.3)' },
        'write': { text: '🖊️ Viết Từ', class: 'rgba(255,107,107,0.15)', textColor: 'var(--accent)', borderColor: 'rgba(255,107,107,0.3)' },
    };

    const typeInfo = typeConfig[question.type] || typeConfig['multiple_choice'];
    typeEl.textContent = typeInfo.text;
    typeEl.style.background = typeInfo.class;
    typeEl.style.color = typeInfo.textColor;
    typeEl.style.borderColor = typeInfo.borderColor;

    // Difficulty
    document.getElementById('questionDifficulty').className = `badge-difficulty badge-${question.difficulty || 'medium'}`;
    document.getElementById('questionDifficulty').textContent = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }[question.difficulty] || 'Medium';

    // Question text
    document.getElementById('questionText').textContent = question.question;

    // Render answers based on type
    renderAnswers(question);

    // Navigation buttons
    document.getElementById('prevQBtn').disabled = index === 0;

    const isLast = index === questions.length - 1;
    const isAnswered = userAnswers[index] !== undefined;

    document.getElementById('nextQBtn').style.display = isLast ? 'none' : 'inline-flex';
    document.getElementById('submitBtn').style.display = isLast ? 'inline-flex' : 'none';
    document.getElementById('nextQBtn').disabled = !isAnswered;

    updateQuestionMap();
    updateScoreDisplay();
}

// ===== RENDER ANSWERS =====
function renderAnswers(question) {
    const container = document.getElementById('answersContainer');
    const existingAnswer = userAnswers[currentQuestionIndex];
    const isAnswered = existingAnswer !== undefined;

    if (question.type === 'multiple_choice') {
        container.innerHTML = question.options.map((opt, i) => {
            const letter = ['A', 'B', 'C', 'D'][i];
            const optText = opt.replace(/^[A-D]\.\s*/, '');
            let optClass = 'quiz-option';
            let optStyle = '';

            if (isAnswered) {
                if (letter === question.correct) {
                    optClass += ' correct';
                } else if (letter === existingAnswer) {
                    optClass += ' incorrect';
                }
            } else if (letter === existingAnswer) {
                optClass += ' selected';
            }

            return `
                <button class="${optClass}" onclick="selectOption('${letter}')" id="opt-${letter}"
                        style="width:100%;text-align:left;margin-bottom:0.5rem;${isAnswered ? 'cursor:default;' : ''}">
                    <div class="option-label">${letter}</div>
                    <span>${optText}</span>
                    ${isAnswered && letter === question.correct ? '<i class="fas fa-check-circle ms-auto" style="color:var(--accent-green);"></i>' : ''}
                    ${isAnswered && letter === existingAnswer && letter !== question.correct ? '<i class="fas fa-times-circle ms-auto" style="color:var(--accent);"></i>' : ''}
                </button>`;
        }).join('');

        // Explanation
        if (isAnswered && question.explanation) {
            container.innerHTML += `
                <div class="mt-3 p-3" style="background:rgba(108,99,255,0.08);border-radius:10px;border-left:3px solid var(--primary);">
                    <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.3rem;">
                        <i class="fas fa-lightbulb"></i> Giải thích
                    </div>
                    <div style="font-size:0.85rem;color:var(--text-secondary);">${question.explanation}</div>
                </div>`;
        }

    } else if (question.type === 'fill_blank' || question.type === 'write') {
        const answered = isAnswered;
        const isCorrect = answered && checkAnswer(currentQuestionIndex, existingAnswer);

        container.innerHTML = `
            <div style="margin-bottom:0.75rem;">
                <input type="text" id="fillInput"
                    class="form-control-custom"
                    placeholder="Nhập câu trả lời của bạn..."
                    value="${existingAnswer || ''}"
                    ${answered ? 'disabled' : ''}
                    style="font-size:1rem;${answered ? (isCorrect ? 'border-color:var(--accent-green);color:var(--accent-green);' : 'border-color:var(--accent);color:var(--accent);') : ''}"
                    onkeypress="if(event.key==='Enter') submitFill()">
                ${!answered ? `<button class="btn btn-primary mt-2" onclick="submitFill()">
                    <i class="fas fa-check"></i> Xác Nhận
                </button>` : ''}
            </div>
            ${answered ? `
                <div class="p-3 mt-1" style="border-radius:10px;background:${isCorrect ? 'rgba(86,207,178,0.1)' : 'rgba(255,107,107,0.1)'};border:1px solid ${isCorrect ? 'var(--accent-green)' : 'var(--accent)'};">
                    <div style="font-size:0.8rem;font-weight:600;color:${isCorrect ? 'var(--accent-green)' : 'var(--accent)'};">
                        ${isCorrect ? '✓ Chính xác!' : '✗ Chưa đúng'}
                    </div>
                    ${!isCorrect ? `<div style="font-size:0.85rem;color:var(--text-secondary);margin-top:0.25rem;">Đáp án đúng: <strong>${question.correct}</strong></div>` : ''}
                    ${question.explanation ? `<div style="font-size:0.8rem;color:var(--text-muted);margin-top:0.25rem;">${question.explanation}</div>` : ''}
                </div>` : ''}`;

        if (!answered) {
            setTimeout(() => {
                const input = document.getElementById('fillInput');
                if (input) input.focus();
            }, 100);
        }
    }
}

// ===== SELECT OPTION (Multiple Choice) =====
function selectOption(letter) {
    if (userAnswers[currentQuestionIndex] !== undefined) return; // Already answered

    userAnswers[currentQuestionIndex] = letter;
    const isCorrect = checkAnswer(currentQuestionIndex, letter);

    if (isCorrect) {
        correctCount++;
        showToast('✓ Chính xác!', 'success', 1500);
    } else {
        incorrectCount++;
        showToast('✗ Chưa đúng, hãy xem đáp án bên dưới', 'warning', 1500);
    }

    updateScoreDisplay();
    loadQuestion(currentQuestionIndex); // Reload to show results

    // Auto advance after 1.5s
    if (currentQuestionIndex < questions.length - 1) {
        document.getElementById('nextQBtn').disabled = false;
        setTimeout(nextQuestion, 1500);
    } else {
        document.getElementById('submitBtn').style.display = 'inline-flex';
    }
}

// ===== SUBMIT FILL BLANK =====
function submitFill() {
    const input = document.getElementById('fillInput');
    if (!input || !input.value.trim()) {
        showToast('Vui lòng nhập câu trả lời!', 'warning');
        return;
    }

    userAnswers[currentQuestionIndex] = input.value.trim();
    const isCorrect = checkAnswer(currentQuestionIndex, userAnswers[currentQuestionIndex]);

    if (isCorrect) {
        correctCount++;
        showToast('✓ Chính xác!', 'success', 1500);
    } else {
        incorrectCount++;
        showToast('✗ Chưa đúng', 'warning', 1500);
    }

    updateScoreDisplay();
    loadQuestion(currentQuestionIndex);

    if (currentQuestionIndex < questions.length - 1) {
        document.getElementById('nextQBtn').disabled = false;
    } else {
        document.getElementById('submitBtn').style.display = 'inline-flex';
    }
}

// ===== CHECK ANSWER =====
function checkAnswer(index, answer) {
    const question = questions[index];
    if (!answer || !question.correct) return false;

    if (question.type === 'multiple_choice') {
        return answer === question.correct;
    } else {
        return answer.toLowerCase().trim() === question.correct.toLowerCase().trim();
    }
}

// ===== NAVIGATION =====
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        loadQuestion(currentQuestionIndex + 1);
    }
}

function prevQuestion() {
    if (currentQuestionIndex > 0) {
        loadQuestion(currentQuestionIndex - 1);
    }
}

// ===== SCORE DISPLAY =====
function updateScoreDisplay() {
    const answered = Object.keys(userAnswers).length;
    const score = answered > 0 ? Math.round((correctCount / answered) * 100) : 0;

    document.getElementById('liveScore').textContent = score;
    document.getElementById('correctCount').textContent = correctCount;
    document.getElementById('incorrectCount').textContent = incorrectCount;
    document.getElementById('scoreChip').textContent = `${correctCount}/${answered} đúng`;
}

// ===== TIMER =====
function startTimer() {
    timerInterval = setInterval(() => {
        timerSeconds++;
        const mins = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
        const secs = (timerSeconds % 60).toString().padStart(2, '0');
        const timerEl = document.getElementById('timer');
        if (timerEl) timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
}

// ===== SUBMIT QUIZ =====
async function submitQuiz() {
    clearInterval(timerInterval);

    // Check if any questions unanswered
    const unanswered = questions.length - Object.keys(userAnswers).length;
    if (unanswered > 0) {
        const confirmed = confirm(`Bạn còn ${unanswered} câu chưa trả lời. Vẫn muốn nộp bài?`);
        if (!confirmed) {
            startTimer();
            return;
        }
    }

    // Calculate final score
    let finalCorrect = 0;
    questions.forEach((q, i) => {
        if (checkAnswer(i, userAnswers[i])) finalCorrect++;
    });

    const score = Math.round((finalCorrect / questions.length) * 100);
    const timeTaken = timerSeconds;

    // Prepare results data
    const resultData = {
        answers: userAnswers,
        correct: finalCorrect,
        total: questions.length,
        score: score,
        time: timeTaken,
        questions: questions
    };

    // Save to session storage for result page
    Storage.set('quizResult', resultData);

    // Try to save to server
    try {
        const topicId = new URLSearchParams(window.location.search).get('topic') || 1;
        await API.post('/api/quiz/submit', {
            topic_id: topicId,
            correct: finalCorrect,
            total: questions.length,
            score: score,
            time_taken: timeTaken
        });
    } catch (e) {
        // Continue without saving
    }

    // Redirect to results page
    window.location.href = '/quiz/result';
}

// ===== KEYBOARD =====
document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const q = questions[currentQuestionIndex];
    if (!q) return;

    if (q.type === 'multiple_choice') {
        if (e.key >= '1' && e.key <= '4') {
            const letters = ['A', 'B', 'C', 'D'];
            selectOption(letters[parseInt(e.key) - 1]);
        }
    }

    if (e.key === 'ArrowRight' && userAnswers[currentQuestionIndex] !== undefined) {
        nextQuestion();
    }
    if (e.key === 'ArrowLeft') {
        prevQuestion();
    }
});
