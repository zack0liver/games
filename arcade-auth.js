// Arcade sign-in + shared leaderboard client.
//
// Talks to the arcade server (arcade-server/, a Cloudflare Worker). Until
// API_URL is filled in, everything stays exactly as before: local-only
// high scores with initials.
//
// Nothing secret lives here: the page only ever holds this device's own
// session token and the player's own secret words.
(function () {
    // ↓↓↓ Paste your Worker URL here after deploying (see arcade-server/README.md),
    // e.g. 'https://zacks-arcade.yourname.workers.dev'
    const API_URL = '';

    const cfg = window.ARCADE_CONFIG || {};
    const API = String(cfg.api != null ? cfg.api : API_URL).replace(/\/+$/, '');

    const AUTH_KEY = 'arcade_auth';        // { token, player, key, signinLink }
    const BOARDS_KEY = 'arcade_boards';    // { at, boards: { slug: [{name, score, date}] } }
    const OUTBOX_KEY = 'arcade_outbox';    // scores waiting to be sent
    const BOARDS_MAX_AGE = 60 * 1000;

    function read(key) {
        try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; }
    }
    function write(key, value) {
        try {
            if (value == null) localStorage.removeItem(key);
            else localStorage.setItem(key, JSON.stringify(value));
        } catch (e) { /* storage full or blocked: carry on */ }
    }

    // Names from the server are 3–12 letters/numbers; strip anything else
    // so a board row can never carry markup.
    const cleanName = n => String(n || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12);

    function emit() {
        window.dispatchEvent(new CustomEvent('arcade-auth-change', { detail: { player: player() } }));
    }

    async function request(method, path, body) {
        if (!API) throw new Error('The arcade server is not set up yet.');
        const auth = read(AUTH_KEY);
        const headers = {};
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        if (auth && auth.token) headers.Authorization = 'Bearer ' + auth.token;
        let res;
        try {
            res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
        } catch (e) {
            const err = new Error("Can't reach the arcade right now. Check the internet and try again.");
            err.offline = true;
            throw err;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const err = new Error(data.error || 'Something went wrong. Please try again.');
            err.status = res.status;
            // A dead session (signed out elsewhere, key reset, switched off).
            if (res.status === 401 && auth && auth.token && path !== '/api/signin') {
                write(AUTH_KEY, null);
                emit();
            }
            throw err;
        }
        return data;
    }

    function saveAuth(data, extra) {
        const prev = read(AUTH_KEY) || {};
        const next = Object.assign({}, extra && extra.keepOld ? prev : {}, {
            token: data.token || prev.token,
            player: data.player,
        });
        if (extra && extra.key) next.key = extra.key;
        if (extra && extra.signinLink) next.signinLink = extra.signinLink;
        write(AUTH_KEY, next);
        emit();
    }

    function player() {
        const a = read(AUTH_KEY);
        return a && a.token && a.player ? a.player : null;
    }

    function siteBase() {
        return location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
    }
    function makeSigninLink(username, key) {
        return siteBase() + 'join.html#signin=' + encodeURIComponent(username) + '.' + key;
    }

    async function join(invite, username) {
        const data = await request('POST', '/api/join', { invite, username });
        saveAuth(data, { key: data.key, signinLink: data.signinLink });
        refreshBoards(true);
        return data;
    }

    async function signin(username, key) {
        const data = await request('POST', '/api/signin', { username, key });
        const words = String(key).toLowerCase().split(/[^a-z]+/).filter(Boolean).join('-');
        saveAuth(data, { key: words, signinLink: makeSigninLink(data.player.username, words) });
        flushOutbox();
        refreshBoards(true);
        return data;
    }

    // "#signin=Name.word-word-word" from a personal sign-in link.
    function parseSigninLink(fragment) {
        const m = /^#?signin=([^.]+)\.([a-z-]+)$/i.exec(fragment || '');
        if (!m) return null;
        try { return { username: decodeURIComponent(m[1]), key: m[2] }; } catch (e) { return null; }
    }

    async function rename(username) {
        const data = await request('POST', '/api/rename', { username });
        const a = read(AUTH_KEY) || {};
        if (a.key) a.signinLink = makeSigninLink(username, a.key);
        a.player = data.player;
        write(AUTH_KEY, a);
        emit();
        return data;
    }

    async function signout() {
        try { await request('POST', '/api/signout', {}); } catch (e) { /* signed out locally anyway */ }
        write(AUTH_KEY, null);
        write(OUTBOX_KEY, null);
        emit();
    }

    async function refreshMe() {
        if (!read(AUTH_KEY)) return null;
        try {
            const data = await request('GET', '/api/me');
            const a = read(AUTH_KEY);
            if (a) {
                const changed = JSON.stringify(a.player) !== JSON.stringify(data.player);
                a.player = data.player;
                write(AUTH_KEY, a);
                // Just approved, renamed or switched off: the boards change too.
                if (changed) { emit(); refreshBoards(true); }
            }
            return data.player;
        } catch (e) {
            return player();
        }
    }

    // ---- Shared leaderboards ----

    function cachedBoard(slug) {
        const c = read(BOARDS_KEY);
        const rows = c && c.boards && c.boards[slug];
        return Array.isArray(rows) ? rows.map(r => ({ name: cleanName(r.name), score: Number(r.score) || 0, date: r.date || null })) : null;
    }

    function storeBoard(slug, rows) {
        const c = read(BOARDS_KEY) || { at: 0, boards: {} };
        c.boards[slug] = rows;
        write(BOARDS_KEY, c);
    }

    let boardsInFlight = null;
    function refreshBoards(force) {
        if (!API) return Promise.resolve();
        const c = read(BOARDS_KEY);
        if (!force && c && Date.now() - c.at < BOARDS_MAX_AGE) return Promise.resolve();
        if (boardsInFlight) return boardsInFlight;
        boardsInFlight = request('GET', '/api/leaderboards')
            .then(data => {
                write(BOARDS_KEY, { at: Date.now(), boards: data.boards || {} });
                window.dispatchEvent(new CustomEvent('arcade-boards-change'));
            })
            .catch(() => {})
            .finally(() => { boardsInFlight = null; });
        return boardsInFlight;
    }

    // Show an approved player's new score straight away, before the server answers.
    function addToCachedBoard(slug, name, score, lowerIsBetter) {
        const rows = cachedBoard(slug) || [];
        const better = (a, b) => lowerIsBetter ? a < b : a > b;
        const mine = rows.find(r => r.name === name);
        if (mine && !better(score, mine.score)) return;
        const next = rows.filter(r => r.name !== name);
        next.push({ name, score, date: new Date().toISOString().slice(0, 10) });
        next.sort((a, b) => lowerIsBetter ? a.score - b.score : b.score - a.score);
        storeBoard(slug, next.slice(0, 10));
    }

    // ---- Score outbox: survives closing the tab or a dropped connection ----

    let flushing = false;
    async function flushOutbox() {
        if (flushing || !API || !player()) return;
        flushing = true;
        try {
            let box = read(OUTBOX_KEY) || [];
            while (box.length) {
                const item = box[0];
                try {
                    const data = await request('POST', '/api/score', { slug: item.slug, score: item.score });
                    if (data.board) { storeBoard(item.slug, data.board); window.dispatchEvent(new CustomEvent('arcade-boards-change')); }
                    if (data.player) {
                        const a = read(AUTH_KEY);
                        if (a && a.player && a.player.status !== data.player.status) { a.player = data.player; write(AUTH_KEY, a); emit(); refreshBoards(true); }
                    }
                } catch (e) {
                    // Offline or "slow down": keep it and try again later.
                    if (e.offline || e.status === 429 || e.status >= 500) break;
                    // Anything else (bad score, signed out, switched off): drop it.
                }
                box = (read(OUTBOX_KEY) || []).slice(1);
                write(OUTBOX_KEY, box);
            }
        } finally {
            flushing = false;
        }
        if ((read(OUTBOX_KEY) || []).length) setTimeout(flushOutbox, 6000);
    }

    function submitScore(slug, score, lowerIsBetter) {
        const p = player();
        if (!API || !p || !(score > 0)) return;
        if (p.status === 'approved') addToCachedBoard(slug, cleanName(p.username), score, lowerIsBetter);
        const box = read(OUTBOX_KEY) || [];
        box.push({ slug, score: Math.round(score), at: Date.now() });
        write(OUTBOX_KEY, box.slice(-50));
        flushOutbox();
    }

    // ---- Name ideas for kids who get stuck ----
    const ADJ = 'Turbo Pixel Cosmic Rocket Neon Super Mega Speedy Lucky Mighty Sneaky Fuzzy Jolly Brave Swift Sunny Stormy Frosty Blazing Bouncy Zippy Laser Galaxy Thunder Shadow Golden Silver Crystal Electric Atomic Ninja Captain Jumbo Tiny Funky Groovy Wild Happy Clever Daring'.split(' ');
    const ANIMALS = 'Otter Falcon Fox Panda Tiger Shark Gecko Koala Llama Moose Penguin Rhino Turtle Walrus Yeti Dragon Badger Beaver Bison Cheetah Dolphin Eagle Hawk Hippo Jaguar Lemur Lynx Narwhal Octopus Owl Parrot Puffin Raccoon Sloth Squid Toucan Wombat Zebra Bunny Comet'.split(' ');
    function nameIdeas(n) {
        const out = new Set();
        while (out.size < (n || 4)) {
            const a = ADJ[Math.floor(Math.random() * ADJ.length)];
            const b = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
            if ((a + b).length <= 12) out.add(a + b);
        }
        return [...out];
    }

    window.ArcadeAuth = {
        enabled: () => !!API,
        player,
        account: () => read(AUTH_KEY),
        join, signin, parseSigninLink, rename, signout, refreshMe,
        cachedBoard, refreshBoards, submitScore, flushOutbox,
        nameIdeas, cleanName,
    };

    if (API) {
        refreshBoards();
        if (read(AUTH_KEY)) refreshMe().then(flushOutbox);
        window.addEventListener('online', flushOutbox);
        // Another tab signed in or out.
        window.addEventListener('storage', e => { if (e.key === AUTH_KEY) emit(); });
    }
})();
