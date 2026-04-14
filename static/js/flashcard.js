// ============================================================
// IT-VOCAB - Flashcard JavaScript
// ============================================================

let cards = [];
let currentIndex = 0;
let knownCards = new Set();
let unknownCards = new Set();
let difficultWords = new Set();
let isFlipped = false;
let sessionMode = 'all'; // all, unlearned, difficult
let filteredCards = [];

// ===== INIT =====
function initFlashcard(vocabularyData) {
    cards = vocabularyData;
    filteredCards = [...cards];

    if (cards.length === 0) {
        document.getElementById('flashcardWrapper').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clone empty-state-icon"></i>
                <h4>Không có từ vựng nào</h4>
                <p>Chủ đề này chưa có từ vựng</p>
            </div>`;
        return;
    }

    // Load saved difficult words
    difficultWords = new Set(Storage.get('difficultWords', []));

    // Init UI
    updateCard();
    updateStats();
    initModeFilter();
    bindKeyboard();
    updateDifficultList();
}

// ===== LOAD CARD DATA INTO UI =====
function updateCard() {
    if (filteredCards.length === 0) {
        showEmptyMode();
        return;
    }

    const card = filteredCards[currentIndex];
    isFlipped = false;

    // Reset flip state
    const flashcard = document.getElementById('flashcard');
    flashcard.classList.remove('flipped');

    // Front
    document.getElementById('frontWord').textContent = card.word;
    document.getElementById('frontPronunciation').textContent = card.pronunciation || '';
    document.getElementById('wordType').textContent = card.wordType || card.word_type || 'noun';

    // Back
    document.getElementById('backWord').textContent = card.word;
    document.getElementById('backMeaning').textContent = card.meaningVI || card.meaning_vi || '';
    document.getElementById('backDefinition').textContent = card.meaningEN || card.meaning_en || '';

    // Example
    const exampleEN = card.exampleEN || (card.examples && card.examples[0] ? card.examples[0].sentence_en : '');
    const exampleVI = card.exampleVI || (card.examples && card.examples[0] ? card.examples[0].sentence_vi : '');

    if (exampleEN) {
        const highlighted = highlightWord(exampleEN, card.word);
        document.getElementById('backExample').innerHTML = `"${highlighted}"`;
        document.getElementById('backExampleVI').textContent = `→ ${exampleVI}`;
        document.getElementById('exampleArea').style.display = 'block';
    } else {
        document.getElementById('exampleArea').style.display = 'none';
    }

    // Update progress
    const progress = ((currentIndex + 1) / filteredCards.length) * 100;
    document.getElementById('currentCard').textContent = currentIndex + 1;
    document.getElementById('totalCards').textContent = filteredCards.length;
    animateProgressBar('flashcardProgress', progress);

    // Update buttons
    document.getElementById('prevBtn').disabled = currentIndex === 0;
    const isLast = currentIndex === filteredCards.length - 1;
    document.getElementById('nextBtn').disabled = isLast;

    // Update question map state
    updateQuestionMap();
}

// ===== FLIP =====
function flipCard() {
    const flashcard = document.getElementById('flashcard');
    isFlipped = !isFlipped;
    flashcard.classList.toggle('flipped', isFlipped);
}

// ===== NAVIGATION =====
function nextCard() {
    if (currentIndex < filteredCards.length - 1) {
        currentIndex++;
        updateCard();
        if (!isFlipped) flashcard_animate('slide-left');
    } else {
        showCompletion();
    }
}

function prevCard() {
    if (currentIndex > 0) {
        currentIndex--;
        updateCard();
    }
}

function flashcard_animate(direction) {
    const wrapper = document.getElementById('flashcardWrapper');
    wrapper.style.animation = 'none';
    wrapper.offsetHeight; // trigger reflow
    wrapper.style.animation = null;
}

// ===== MARK KNOWN / UNKNOWN =====
function markKnown() {
    const card = filteredCards[currentIndex];
    knownCards.add(card.id || currentIndex);
    unknownCards.delete(card.id || currentIndex);

    // Visual feedback
    const flashcard = document.getElementById('flashcard');
    flashcard.style.borderColor = 'var(--accent-green)';
    flashcard.style.boxShadow = '0 0 30px rgba(86,207,178,0.3)';
    setTimeout(() => {
        flashcard.style.borderColor = '';
        flashcard.style.boxShadow = '';
    }, 400);

    updateStats();
    showToast('✓ Đã nhớ từ này!', 'success', 1500);
    saveProgress();

    // Auto advance
    setTimeout(() => {
        if (currentIndex < filteredCards.length - 1) nextCard();
        else showCompletion();
    }, 400);
}

function markUnknown() {
    const card = filteredCards[currentIndex];
    unknownCards.add(card.id || currentIndex);
    knownCards.delete(card.id || currentIndex);

    // Add to difficult words
    difficultWords.add(card.id || currentIndex);
    Storage.set('difficultWords', [...difficultWords]);

    // Visual feedback
    const flashcard = document.getElementById('flashcard');
    flashcard.style.borderColor = 'var(--accent)';
    flashcard.style.boxShadow = '0 0 30px rgba(255,107,107,0.3)';
    setTimeout(() => {
        flashcard.style.borderColor = '';
        flashcard.style.boxShadow = '';
    }, 400);

    updateStats();
    updateDifficultList();
    showToast('🔖 Đã thêm vào từ khó', 'warning', 1500);
    saveProgress();

    // Auto advance
    setTimeout(() => {
        if (currentIndex < filteredCards.length - 1) nextCard();
        else showCompletion();
    }, 400);
}

// ===== SPEAK CURRENT WORD =====
function speakCurrent(event) {
    event.stopPropagation();
    const word = document.getElementById('frontWord').textContent;
    speakWord(word);

    // Visual feedback on button
    const btn = document.getElementById('audioBtn');
    btn.style.color = 'var(--secondary)';
    setTimeout(() => btn.style.color = '', 1000);
}

// ===== UPDATE STATS =====
function updateStats() {
    const total = currentIndex + 1;
    const known = knownCards.size;
    const unknown = unknownCards.size;

    document.getElementById('knownCount').textContent = known;
    document.getElementById('unknownCount').textContent = unknown;
    document.getElementById('statTotal').textContent = total;
    document.getElementById('statKnown').textContent = known;
    document.getElementById('statUnknown').textContent = unknown;

    const progressPct = total > 0 ? (known / filteredCards.length) * 100 : 0;
    animateProgressBar('sessionProgress', progressPct);
}

// ===== DIFFICULT LIST =====
function updateDifficultList() {
    const listEl = document.getElementById('difficultList');
    const countEl = document.getElementById('difficultCount');

    const difficultCardsList = filteredCards.filter(c => difficultWords.has(c.id || filteredCards.indexOf(c)));

    countEl.textContent = difficultCardsList.length;

    if (difficultCardsList.length === 0) {
        listEl.innerHTML = `
            <div class="empty-state" style="padding:1.5rem;">
                <i class="fas fa-bookmark" style="font-size:1.5rem;color:var(--text-muted);opacity:0.4;"></i>
                <p style="font-size:0.8rem;color:var(--text-muted);margin-top:0.5rem;margin-bottom:0;">Chưa có từ nào</p>
            </div>`;
        return;
    }

    listEl.innerHTML = difficultCardsList.slice(0, 5).map(c => `
        <div class="d-flex align-items-center justify-content-between py-1 border-bottom" style="border-color:var(--border-light)!important;">
            <div>
                <div style="font-size:0.8rem;font-weight:600;">${c.word}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);">${c.meaningVI || c.meaning_vi}</div>
            </div>
            <button onclick="removeDifficult(${c.id || 0})" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:0.75rem;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');

    if (difficultCardsList.length > 5) {
        listEl.innerHTML += `<div style="font-size:0.75rem;color:var(--text-muted);text-align:center;margin-top:0.5rem;">+${difficultCardsList.length - 5} từ nữa</div>`;
    }
}

function removeDifficult(id) {
    difficultWords.delete(id);
    Storage.set('difficultWords', [...difficultWords]);
    updateDifficultList();
}

// ===== MODE FILTER =====
function initModeFilter() {
    const modeContainer = document.getElementById('flashcardMode');
    if (!modeContainer) return;

    modeContainer.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', function () {
            modeContainer.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            sessionMode = this.dataset.mode;
            applyMode();
        });
    });
}

function applyMode() {
    currentIndex = 0;

    switch (sessionMode) {
        case 'unlearned':
            filteredCards = cards.filter((c, i) => !knownCards.has(c.id || i));
            break;
        case 'difficult':
            filteredCards = cards.filter((c, i) => difficultWords.has(c.id || i));
            break;
        default:
            filteredCards = [...cards];
    }

    if (filteredCards.length === 0) {
        showEmptyMode();
        return;
    }

    updateCard();
    updateStats();
}

function showEmptyMode() {
    const wrapper = document.getElementById('flashcardWrapper');
    wrapper.innerHTML = `
        <div class="empty-state" style="height:320px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <i class="fas fa-check-circle" style="font-size:3rem;color:var(--accent-green);margin-bottom:1rem;"></i>
            <h4 style="color:var(--text-secondary);">Tuyệt vời!</h4>
            <p style="color:var(--text-muted);">
                ${sessionMode === 'unlearned' ? 'Bạn đã học hết tất cả từ vựng!' :
                  sessionMode === 'difficult' ? 'Không có từ khó nào trong danh sách' :
                  'Không có từ vựng nào'}
            </p>
            <button onclick="restartSession()" class="btn btn-primary mt-2">
                <i class="fas fa-redo"></i> Học Lại
            </button>
        </div>`;
}

// ===== SHUFFLE =====
function shuffleCards() {
    for (let i = filteredCards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [filteredCards[i], filteredCards[j]] = [filteredCards[j], filteredCards[i]];
    }
    currentIndex = 0;
    updateCard();
    showToast('🔀 Đã xáo ngẫu nhiên!', 'info', 1500);
}

// ===== RESTART =====
function restartSession() {
    knownCards.clear();
    unknownCards.clear();
    currentIndex = 0;
    filteredCards = [...cards];
    sessionMode = 'all';

    // Reset mode tabs
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    const allTab = document.getElementById('modeAll');
    if (allTab) allTab.classList.add('active');

    // Close modal if open
    const modal = bootstrap.Modal.getInstance(document.getElementById('completionModal'));
    if (modal) modal.hide();

    updateCard();
    updateStats();
}

// ===== COMPLETION =====
function showCompletion() {
    document.getElementById('finalKnown').textContent = knownCards.size;
    document.getElementById('finalUnknown').textContent = unknownCards.size;

    const modal = new bootstrap.Modal(document.getElementById('completionModal'));
    modal.show();

    // Save to server if logged in
    saveProgress();
}

// ===== SAVE PROGRESS =====
async function saveProgress() {
    const cardId = filteredCards[currentIndex]?.id;
    if (!cardId) return;

    try {
        await API.post('/api/vocabulary/mark-learned', { vocabulary_id: cardId });
    } catch (e) {
        // Offline - save locally
    }
}

// ===== QUESTION MAP (navigation dots) =====
function updateQuestionMap() {
    // Could add dot navigation here
}

// ===== HIGHLIGHT WORD IN SENTENCE =====
function highlightWord(sentence, word) {
    if (!word) return sentence;
    const regex = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return sentence.replace(regex, '<span style="color:var(--primary);font-weight:600;">$1</span>');
}

// ===== KEYBOARD BINDINGS =====
function bindKeyboard() {
    document.addEventListener('keydown', function (e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.key) {
            case ' ':
            case 'ArrowUp':
                e.preventDefault();
                flipCard();
                break;
            case 'ArrowRight':
                e.preventDefault();
                if (currentIndex < filteredCards.length - 1) nextCard();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                prevCard();
                break;
            case '1':
                markKnown();
                break;
            case '2':
                markUnknown();
                break;
        }
    });
}

// ===== TOUCH/SWIPE SUPPORT =====
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
        if (dx > 0) {
            prevCard();
        } else {
            nextCard();
        }
    } else if (Math.abs(dy) > 50) {
        flipCard();
    }
}, { passive: true });
