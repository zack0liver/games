// Shared high-score storage + initials-entry overlay for the arcade's
// single-player, score-based games. Loaded via <script src="highscores.js">
// in each game file and in index.html.
(function () {
    const KEY_PREFIX = 'arcade_hs_';
    const MAX_ROWS = 10;

    function today() {
        return new Date().toISOString().slice(0, 10);
    }

    function emptyBoard() {
        return { top10: [], personalBest: { score: 0, date: null } };
    }

    function load(slug) {
        try {
            const raw = localStorage.getItem(KEY_PREFIX + slug);
            if (raw) return JSON.parse(raw);
        } catch (e) { /* corrupt data, fall through to migration/empty */ }
        return null;
    }

    function save(slug, board) {
        localStorage.setItem(KEY_PREFIX + slug, JSON.stringify(board));
    }

    // Seeds arcade_hs_<slug> from a game's old single-value localStorage key,
    // the first time this runs after the shared board format shipped.
    function migrate(slug, legacyKey) {
        const legacyValue = legacyKey ? parseInt(localStorage.getItem(legacyKey) || '0', 10) : 0;
        const board = emptyBoard();
        if (legacyValue > 0) {
            board.top10 = [{ name: 'YOU', score: legacyValue, date: null }];
            board.personalBest = { score: legacyValue, date: null };
        }
        save(slug, board);
        return board;
    }

    function getBoard(slug, legacyKey) {
        return load(slug) || migrate(slug, legacyKey);
    }

    // Per-board options. Default boards rank higher scores first. A time-trial
    // game calls configure(slug, { lowerIsBetter: true, format: 'time' }) and
    // stores its scores as whole tenths of a second.
    const configs = {};
    function configure(slug, opts) {
        configs[slug] = Object.assign({}, configs[slug], opts);
    }
    function lowerIsBetter(slug) {
        return !!(configs[slug] && configs[slug].lowerIsBetter);
    }
    // True when score a ranks ahead of score b. An unset personal best (0) never ranks.
    function beats(slug, a, b) {
        if (lowerIsBetter(slug)) return a > 0 && (b <= 0 || a < b);
        return a > b;
    }

    function formatScore(slug, score) {
        if (configs[slug] && configs[slug].format === 'time') {
            const tenths = Math.max(0, Math.round(score));
            const m = Math.floor(tenths / 600);
            const s = Math.floor((tenths % 600) / 10);
            return m + ':' + String(s).padStart(2, '0') + '.' + (tenths % 10);
        }
        return score.toLocaleString();
    }

    function checkQualifies(slug, score, legacyKey) {
        const board = getBoard(slug, legacyKey);
        if (beats(slug, score, board.personalBest.score)) return true;
        if (board.top10.length < MAX_ROWS) return true;
        return beats(slug, score, board.top10[board.top10.length - 1].score);
    }

    function recordScore(slug, name, score) {
        const board = getBoard(slug);
        board.top10.push({ name, score, date: today() });
        if (lowerIsBetter(slug)) board.top10.sort((a, b) => a.score - b.score);
        else board.top10.sort((a, b) => b.score - a.score);
        board.top10 = board.top10.slice(0, MAX_ROWS);
        if (beats(slug, score, board.personalBest.score)) {
            board.personalBest = { score, date: today() };
        }
        save(slug, board);
        return board;
    }

    // ---- Initials entry overlay ----

    let stylesInjected = false;
    function injectStyles() {
        if (stylesInjected) return;
        stylesInjected = true;

        const fontLink = document.createElement('link');
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap';
        document.head.appendChild(fontLink);

        const style = document.createElement('style');
        style.textContent = `
            #hs-overlay {
                position: fixed;
                inset: 0;
                z-index: 9999;
                background: #000000cc;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: 'VT323', monospace;
            }
            #hs-overlay .hs-panel {
                background: #17141f;
                border: 3px solid #4a3f6b;
                border-radius: 14px;
                padding: 30px 40px;
                text-align: center;
                box-shadow: 0 20px 50px #000c;
            }
            #hs-overlay .hs-title {
                font-family: 'Press Start 2P', monospace;
                font-size: 16px;
                color: #ff3b6b;
                text-shadow: 0 0 8px #ff3b6b;
                letter-spacing: 2px;
                margin-bottom: 22px;
            }
            #hs-overlay .hs-panel { max-width: 92vw; box-sizing: border-box; }
            #hs-overlay .hs-slots {
                display: flex;
                gap: 14px;
                justify-content: center;
                margin-bottom: 18px;
            }
            #hs-overlay .hs-col {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
            }
            #hs-overlay .hs-arrow {
                width: 48px;
                height: 40px;
                font-size: 20px;
                line-height: 1;
                color: #00cc6e;
                background: transparent;
                border: 2px solid #0f4a2c;
                border-radius: 8px;
                cursor: pointer;
                font-family: inherit;
                -webkit-tap-highlight-color: transparent;
                touch-action: manipulation;
                user-select: none;
            }
            #hs-overlay .hs-arrow:active {
                background: #00ff8822;
                border-color: #00ff88;
                color: #e8fff2;
            }
            #hs-overlay .hs-slot {
                width: 48px;
                font-size: 40px;
                text-align: center;
                color: #00cc6e;
                border-bottom: 3px solid #0f4a2c;
                cursor: pointer;
            }
            #hs-overlay .hs-slot.active {
                color: #e8fff2;
                text-shadow: 0 0 10px #00ff88;
                border-bottom-color: #00ff88;
            }
            #hs-overlay .hs-done {
                display: block;
                margin: 4px auto 14px;
                padding: 12px 30px;
                font-family: 'Press Start 2P', monospace;
                font-size: 12px;
                color: #04040c;
                background: #00ff88;
                border: none;
                border-radius: 8px;
                box-shadow: 0 4px #0a8a4e;
                cursor: pointer;
                -webkit-tap-highlight-color: transparent;
                touch-action: manipulation;
            }
            #hs-overlay .hs-done:active { transform: translateY(4px); box-shadow: none; }
            #hs-overlay .hs-hint {
                font-size: 16px;
                color: #00ff8899;
            }
        `;
        document.head.appendChild(style);
    }

    function showInitialsOverlay(opts) {
        injectStyles();
        const title = (opts && opts.title) || 'NEW HIGH SCORE';
        const slots = ['A', 'A', 'A'];
        let active = 0;

        let submitted = false;

        const overlay = document.createElement('div');
        overlay.id = 'hs-overlay';
        overlay.innerHTML = `
            <div class="hs-panel">
                <div class="hs-title">${title}</div>
                <div class="hs-slots">
                    <div class="hs-col">
                        <button class="hs-arrow" data-i="0" data-dir="1" aria-label="Letter up">&#9650;</button>
                        <span class="hs-slot" data-i="0"></span>
                        <button class="hs-arrow" data-i="0" data-dir="-1" aria-label="Letter down">&#9660;</button>
                    </div>
                    <div class="hs-col">
                        <button class="hs-arrow" data-i="1" data-dir="1" aria-label="Letter up">&#9650;</button>
                        <span class="hs-slot" data-i="1"></span>
                        <button class="hs-arrow" data-i="1" data-dir="-1" aria-label="Letter down">&#9660;</button>
                    </div>
                    <div class="hs-col">
                        <button class="hs-arrow" data-i="2" data-dir="1" aria-label="Letter up">&#9650;</button>
                        <span class="hs-slot" data-i="2"></span>
                        <button class="hs-arrow" data-i="2" data-dir="-1" aria-label="Letter down">&#9660;</button>
                    </div>
                </div>
                <button class="hs-done">DONE</button>
                <div class="hs-hint">TAP &#9650;&#9660; &middot; OR TYPE A&ndash;Z &middot; ENTER DONE</div>
            </div>
        `;
        document.body.appendChild(overlay);
        const slotEls = overlay.querySelectorAll('.hs-slot');

        function render() {
            slotEls.forEach((el, i) => {
                el.textContent = slots[i];
                el.classList.toggle('active', i === active);
            });
        }

        function submit() {
            if (submitted) return;
            submitted = true;
            window.removeEventListener('keydown', onKey, true);
            overlay.remove();
            opts.onSubmit(slots.join(''));
        }

        function cycleLetter(i, delta) {
            active = i;
            slots[i] = String.fromCharCode(((slots[i].charCodeAt(0) - 65 + delta + 26) % 26) + 65);
            render();
        }

        function onKey(e) {
            // Modal: keep keystrokes from reaching the game underneath (e.g. Enter = restart).
            e.stopPropagation();
            const k = e.key;
            if (k === 'ArrowUp') {
                e.preventDefault(); cycleLetter(active, 1); return;
            } else if (k === 'ArrowDown') {
                e.preventDefault(); cycleLetter(active, -1); return;
            } else if (k === 'ArrowRight') {
                e.preventDefault(); active = Math.min(2, active + 1);
            } else if (k === 'ArrowLeft') {
                e.preventDefault(); active = Math.max(0, active - 1);
            } else if (k === 'Backspace') {
                e.preventDefault(); active = Math.max(0, active - 1);
            } else if (k === 'Enter') {
                e.preventDefault();
                if (active === 2) { submit(); return; }
                active += 1;
            } else if (k.length === 1 && /[a-zA-Z]/.test(k)) {
                // Type a letter directly, then advance.
                e.preventDefault();
                slots[active] = k.toUpperCase();
                if (active < 2) active += 1;
            } else {
                return;
            }
            render();
        }

        // Tap ▲/▼ to change a letter; tap a slot to focus it.
        overlay.querySelectorAll('.hs-arrow').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); e.stopPropagation();
                cycleLetter(parseInt(btn.dataset.i, 10), parseInt(btn.dataset.dir, 10));
            });
        });
        overlay.querySelector('.hs-done').addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation(); submit();
        });
        overlay.addEventListener('click', (e) => {
            const slotEl = e.target.closest('.hs-slot');
            if (slotEl) { active = parseInt(slotEl.dataset.i, 10); render(); }
        });

        window.addEventListener('keydown', onKey, true);
        render();
    }

    window.HS = { getBoard, checkQualifies, recordScore, showInitialsOverlay, configure, formatScore };
})();
