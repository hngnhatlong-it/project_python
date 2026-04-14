// ============================================================
// IT-VOCAB - Main JavaScript
// ============================================================

document.addEventListener('DOMContentLoaded', function () {
    initAOS();
    initNavbar();
    initScrollTop();
    initAutoHideFlash();
    initSpeechSynthesis();
});

// ===== AOS ANIMATIONS =====
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 600,
            easing: 'ease-out-cubic',
            once: true,
            offset: 60,
        });
    }
}

// ===== NAVBAR =====
function initNavbar() {
    const navbar = document.getElementById('mainNav');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ===== SCROLL TO TOP =====
function initScrollTop() {
    const btn = document.getElementById('scrollTopBtn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== AUTO HIDE FLASH MESSAGES =====
function initAutoHideFlash() {
    const flashItems = document.querySelectorAll('.flash-alert');
    flashItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => item.remove(), 300);
        }, 4000 + index * 500);
    });
}

// ===== SPEECH SYNTHESIS =====
function initSpeechSynthesis() {
    // Pre-load voices
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
    }
}

// Global speak function
function speakWord(word, lang = 'en-US') {
    if (!('speechSynthesis' in window)) {
        console.warn('Speech synthesis not supported');
        return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = lang;
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to use a good English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google'));
    if (englishVoice) utterance.voice = englishVoice;

    window.speechSynthesis.speak(utterance);
}

// ===== DIFFICULTY BADGE HELPER =====
function getDifficultyBadge(difficulty) {
    const map = {
        'easy': '<span class="badge-difficulty badge-easy">Easy</span>',
        'medium': '<span class="badge-difficulty badge-medium">Medium</span>',
        'hard': '<span class="badge-difficulty badge-hard">Hard</span>',
    };
    return map[difficulty] || map['medium'];
}

// ===== SEARCH FUNCTIONALITY =====
function initSearch(inputId, targetClass) {
    const input = document.getElementById(inputId);
    if (!input) return;

    input.addEventListener('input', function () {
        const query = this.value.toLowerCase().trim();
        const items = document.querySelectorAll(`.${targetClass}`);
        let visibleCount = 0;

        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(query) || query === '') {
                item.style.display = '';
                item.style.animation = 'fadeInUp 0.2s ease';
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });

        // Show empty state if no results
        const emptyState = document.getElementById('searchEmpty');
        if (emptyState) {
            emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    });
}

// ===== FILTER TABS =====
function initFilterTabs(containerId, callback) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const tabs = container.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function () {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            if (callback) callback(this.dataset.mode || this.dataset.filter);
        });
    });
}

// ===== PROGRESS BAR ANIMATION =====
function animateProgressBar(elementId, targetWidth, duration = 800) {
    const bar = document.getElementById(elementId);
    if (!bar) return;

    const start = performance.now();
    const startWidth = parseFloat(bar.style.width) || 0;

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic

        bar.style.width = (startWidth + (targetWidth - startWidth) * eased) + '%';

        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// ===== COUNTER ANIMATION =====
function animateCounter(elementId, target, duration = 1000) {
    const el = document.getElementById(elementId);
    if (!el) return;

    const start = performance.now();
    const startValue = parseInt(el.textContent) || 0;

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        el.textContent = Math.round(startValue + (target - startValue) * eased);

        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// ===== LOCAL STORAGE HELPERS =====
const Storage = {
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch {
            return defaultValue;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn('localStorage error:', e);
        }
    },
    remove(key) {
        localStorage.removeItem(key);
    }
};

// ===== API HELPERS =====
const API = {
    async post(url, data) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (e) {
            console.error('API error:', e);
            return { success: false, error: e.message };
        }
    },
    async get(url) {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (e) {
            console.error('API error:', e);
            return null;
        }
    }
};

// ===== TOAST NOTIFICATION =====
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('flashContainer') || createToastContainer();

    const toast = document.createElement('div');
    const icons = { success: 'check-circle', danger: 'times-circle', warning: 'exclamation-triangle', info: 'info-circle' };
    toast.className = `flash-alert flash-${type}`;
    toast.innerHTML = `
        <div class="flash-icon"><i class="fas fa-${icons[type] || icons.info}"></i></div>
        <span>${message}</span>
        <button class="flash-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);
    toast.style.animation = 'slideInRight 0.3s ease';

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'flash-container';
    container.id = 'flashContainer';
    document.body.appendChild(container);
    return container;
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', function (e) {
    // Prevent shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    // Global shortcuts
    if (e.key === 'Escape') {
        // Close modals
        const openModals = document.querySelectorAll('.modal.show');
        openModals.forEach(m => {
            const bsModal = bootstrap.Modal.getInstance(m);
            if (bsModal) bsModal.hide();
        });
    }
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
