// Zack's Arcade server: sign-in (invite link → name → grown-up approval)
// and the shared leaderboard, running as a Cloudflare Worker with a D1
// database. See ../README.md for how it fits together and how to deploy.
//
// Secrets (set with `wrangler secret put`, never in the repo):
//   PEPPER          random string mixed into every stored hash
//   ADMIN_PASSWORD  the passphrase for the admin page
// Settings (wrangler.toml [vars]):
//   ALLOWED_ORIGINS comma-separated sites allowed to call the API
//   SITE_URL        where the arcade lives, used to build invite/sign-in links

import { KEY_WORDS } from './words.js';
import { checkName, nameKey } from './names.js';
import ADMIN_HTML from './admin.html';

// ---- Games that post to the shared board ---------------------------------
// max/min are "impossible score" limits; anything outside is refused.
const GAMES = {
    'asteroids-monkeys': { max: 10_000_000 },
    'asteroids-maze': { max: 10_000_000 },
    'asteroids-gauntlet': { max: 10_000_000 },
    'galaga': { max: 10_000_000 },
    'snake-duel': { max: 1_000_000 },
    'neon-breakout': { max: 10_000_000 },
    'grandpappy': { max: 10_000_000 },
    'shape-lock': { max: 10_000_000 },
    'last-floe': { max: 10_000_000 },
    // Time trial, stored in tenths of a second; lower is better.
    'shred-zeppelin': { lowerIsBetter: true, min: 100, max: 36_000 },
};

const DAY = 86400;
const SESSION_DAYS = 180;
const ADMIN_SESSION_SECONDS = 12 * 3600;
const MAX_FAILED_SIGNINS = 5;
const LOCKOUT_SECONDS = 15 * 60;
const MAX_PENDING_PER_INVITE = 25;
const MIN_SECONDS_BETWEEN_SCORES = 5;     // per player, per game

const REJECT_REASONS = {
    nicer: 'Please pick a nicer name.',
    realname: "Please don't use your real name.",
    similar: "That's too close to someone else's name.",
    other: 'Please pick a different name.',
};

// ---- Small helpers ------------------------------------------------------------

const now = () => Math.floor(Date.now() / 1000);

class HttpError extends Error {
    constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

function json(data, status = 200, headers = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
    });
}

async function readJson(request) {
    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > 10_000) fail(413, 'Too big.');
    try { return await request.json(); } catch { fail(400, 'Bad request.'); }
}

const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function randomToken(nBytes = 32) {
    return b64url(crypto.getRandomValues(new Uint8Array(nBytes)));
}
function randomInt(n) {
    // Unbiased random integer in [0, n).
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do crypto.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
}

let hmacKeyCache = null;
async function hmac(env, text) {
    if (!env.PEPPER || env.PEPPER.length < 16) throw new Error('PEPPER secret is missing or too short');
    if (!hmacKeyCache || hmacKeyCache.pepper !== env.PEPPER) {
        const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.PEPPER),
            { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        hmacKeyCache = { pepper: env.PEPPER, key };
    }
    const sig = await crypto.subtle.sign('HMAC', hmacKeyCache.key, new TextEncoder().encode(text));
    return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function sameString(a, b) {
    // Constant-time comparison of two equal-length hex digests.
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

// Secret words: "Maple rocket, TIGER" and "maple-rocket-tiger" are the same key.
const normalizeKey = key => String(key || '').toLowerCase().split(/[^a-z]+/).filter(Boolean).join('-');
// Invite codes: case and dashes don't matter.
const normalizeInvite = code => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function newSecretKey() {
    const picked = [];
    while (picked.length < 3) {
        const w = KEY_WORDS[randomInt(KEY_WORDS.length)];
        if (!picked.includes(w)) picked.push(w);
    }
    return picked.join('-');
}
function newInviteCode() {
    const w = () => KEY_WORDS[randomInt(KEY_WORDS.length)].toUpperCase();
    return `${w()}-${w()}-${10 + randomInt(90)}`;
}

const siteUrl = env => (env.SITE_URL || '').replace(/\/?$/, '/');
const inviteLink = (env, code) => `${siteUrl(env)}join.html#invite=${code}`;
const signinLink = (env, username, key) => `${siteUrl(env)}join.html#signin=${encodeURIComponent(username)}.${key}`;

async function clientIpHash(env, request) {
    return hmac(env, 'ip:' + (request.headers.get('CF-Connecting-IP') || 'local'));
}

// Fixed-window counter. Returns false once `limit` hits land in one window.
async function rateLimit(env, bucket, limit, windowSeconds) {
    const t = now();
    const row = await env.DB.prepare(
        `INSERT INTO rate_limits (bucket, count, reset_at) VALUES (?1, 1, ?2)
         ON CONFLICT (bucket) DO UPDATE SET
            count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
            reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END
         RETURNING count`
    ).bind(bucket, t + windowSeconds, t).first();
    return row.count <= limit;
}

async function logAdmin(env, action, detail) {
    await env.DB.prepare('INSERT INTO admin_log (at, action, detail) VALUES (?, ?, ?)').bind(now(), action, detail || '').run();
}

// ---- Players and sessions ----------------------------------------------------

async function createSession(env, playerId) {
    const token = randomToken();
    await env.DB.prepare('INSERT INTO sessions (token_hash, player_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
        .bind(await hmac(env, 'session:' + token), playerId, now(), now() + SESSION_DAYS * DAY).run();
    return token;
}

async function currentPlayer(env, request) {
    const m = /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(request.headers.get('Authorization') || '');
    if (!m) fail(401, 'Please sign in.');
    const tokenHash = await hmac(env, 'session:' + m[1]);
    const row = await env.DB.prepare(
        `SELECT p.*, s.expires_at AS session_expires FROM sessions s JOIN players p ON p.id = s.player_id
         WHERE s.token_hash = ? AND s.expires_at > ?`
    ).bind(tokenHash, now()).first();
    if (!row) fail(401, 'Please sign in again.');
    // Sliding expiry, refreshed at most about once a day.
    if (row.session_expires < now() + (SESSION_DAYS - 1) * DAY) {
        await env.DB.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?')
            .bind(now() + SESSION_DAYS * DAY, tokenHash).run();
    }
    row.tokenHash = tokenHash;
    return row;
}

const publicPlayer = p => ({ username: p.username, status: p.status, rejectReason: p.status === 'rejected' ? p.reject_reason : '' });

async function nameTaken(env, key, exceptId) {
    const row = await env.DB.prepare('SELECT id FROM players WHERE name_key = ?').bind(key).first();
    return !!row && row.id !== exceptId;
}

// ---- Leaderboards --------------------------------------------------------------

async function boardFor(env, slug) {
    const g = GAMES[slug];
    const order = g.lowerIsBetter ? 'ASC' : 'DESC';
    const { results } = await env.DB.prepare(
        `SELECT username, score, created_at FROM (
            SELECT p.username, s.score, s.created_at,
                   ROW_NUMBER() OVER (PARTITION BY s.player_id ORDER BY s.score ${order}, s.created_at ASC) AS rn
            FROM scores s JOIN players p ON p.id = s.player_id
            WHERE s.slug = ? AND p.status = 'approved'
         ) WHERE rn = 1 ORDER BY score ${order}, created_at ASC LIMIT 10`
    ).bind(slug).all();
    return results.map(r => ({ name: r.username, score: r.score, date: new Date(r.created_at * 1000).toISOString().slice(0, 10) }));
}

// ---- Public API (called from the arcade pages) ---------------------------------

async function apiJoin(env, request) {
    const body = await readJson(request);
    const ip = await clientIpHash(env, request);
    if (!await rateLimit(env, 'join:' + ip, 20, 3600)) fail(429, 'Too many tries. Please wait an hour and try again.');

    const code = normalizeInvite(body.invite);
    if (!code) fail(400, 'This invite link is missing its code. Ask for a new link.');
    const invite = await env.DB.prepare('SELECT * FROM invites WHERE code_hash = ?').bind(await hmac(env, 'invite:' + code)).first();
    if (!invite || !invite.active) fail(403, "This invite link doesn't work anymore. Ask for a new one.");
    if (invite.expires_at && invite.expires_at < now()) fail(403, 'This invite link has expired. Ask for a new one.');
    if (invite.max_uses != null && invite.uses >= invite.max_uses) fail(403, 'This invite link has been used up. Ask for a new one.');
    const pending = await env.DB.prepare("SELECT COUNT(*) AS n FROM players WHERE invite_id = ? AND status = 'pending'").bind(invite.id).first();
    if (pending.n >= MAX_PENDING_PER_INVITE) fail(429, 'Lots of people are waiting to join. Please try again later.');

    const username = String(body.username || '').trim();
    const problem = checkName(username);
    if (problem) fail(400, problem);
    const key = nameKey(username);
    if (await nameTaken(env, key)) fail(409, 'That name is taken. Try another!');

    const id = crypto.randomUUID();
    const secret = newSecretKey();
    const t = now();
    try {
        await env.DB.batch([
            env.DB.prepare(`INSERT INTO players (id, username, name_key, status, key_hash, invite_id, created_at)
                            VALUES (?, ?, ?, 'pending', ?, ?, ?)`)
                .bind(id, username, key, await hmac(env, 'key:' + secret), invite.id, t),
            env.DB.prepare('UPDATE invites SET uses = uses + 1 WHERE id = ?').bind(invite.id),
        ]);
    } catch (e) {
        if (String(e).includes('UNIQUE')) fail(409, 'That name is taken. Try another!');
        throw e;
    }
    const token = await createSession(env, id);
    return json({
        token,
        key: secret,
        signinLink: signinLink(env, username, secret),
        player: { username, status: 'pending', rejectReason: '' },
    });
}

async function apiSignin(env, request) {
    const body = await readJson(request);
    const ip = await clientIpHash(env, request);
    if (!await rateLimit(env, 'signin:' + ip, 30, 3600)) fail(429, 'Too many tries. Please wait an hour and try again.');
    const generic = "That name and those secret words don't match.";
    const username = String(body.username || '').trim();
    if (!/^[A-Za-z0-9]{3,12}$/.test(username)) fail(401, generic);
    const p = await env.DB.prepare('SELECT * FROM players WHERE name_key = ?').bind(nameKey(username)).first();
    if (!p) fail(401, generic);
    if (p.locked_until > now()) fail(429, 'Too many wrong tries. Wait 15 minutes, or ask for a new sign-in link.');
    const given = await hmac(env, 'key:' + normalizeKey(body.key));
    if (!sameString(given, p.key_hash)) {
        const failed = p.failed_logins + 1;
        if (failed >= MAX_FAILED_SIGNINS) {
            await env.DB.prepare('UPDATE players SET failed_logins = 0, locked_until = ? WHERE id = ?').bind(now() + LOCKOUT_SECONDS, p.id).run();
        } else {
            await env.DB.prepare('UPDATE players SET failed_logins = ? WHERE id = ?').bind(failed, p.id).run();
        }
        fail(401, generic);
    }
    if (p.status === 'disabled') fail(403, 'This arcade account is switched off. Ask the grown-up who sent your link.');
    await env.DB.prepare('UPDATE players SET failed_logins = 0, locked_until = 0 WHERE id = ?').bind(p.id).run();
    const token = await createSession(env, p.id);
    return json({ token, player: publicPlayer(p) });
}

async function apiMe(env, request) {
    const p = await currentPlayer(env, request);
    return json({ player: publicPlayer(p) });
}

async function apiRename(env, request) {
    const p = await currentPlayer(env, request);
    if (p.status !== 'rejected' && p.status !== 'pending') fail(403, 'Ask the grown-up who sent your link to change your name.');
    const body = await readJson(request);
    const username = String(body.username || '').trim();
    const problem = checkName(username);
    if (problem) fail(400, problem);
    const key = nameKey(username);
    if (await nameTaken(env, key, p.id)) fail(409, 'That name is taken. Try another!');
    try {
        await env.DB.prepare("UPDATE players SET username = ?, name_key = ?, status = 'pending', reject_reason = '' WHERE id = ?")
            .bind(username, key, p.id).run();
    } catch (e) {
        if (String(e).includes('UNIQUE')) fail(409, 'That name is taken. Try another!');
        throw e;
    }
    return json({ player: { username, status: 'pending', rejectReason: '' } });
}

async function apiSignout(env, request) {
    const p = await currentPlayer(env, request);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(p.tokenHash).run();
    return json({ ok: true });
}

async function apiScore(env, request) {
    const p = await currentPlayer(env, request);
    if (p.status === 'disabled') fail(403, 'This arcade account is switched off.');
    const body = await readJson(request);
    const slug = String(body.slug || '');
    const g = GAMES[slug];
    if (!g) fail(400, 'Unknown game.');
    const score = body.score;
    if (!Number.isInteger(score) || score < (g.min || 1) || score > g.max) fail(400, "That score doesn't look right.");
    const last = await env.DB.prepare('SELECT MAX(created_at) AS t FROM scores WHERE player_id = ? AND slug = ?').bind(p.id, slug).first();
    if (last.t && now() - last.t < MIN_SECONDS_BETWEEN_SCORES) fail(429, 'Slow down a little!');
    if (!await rateLimit(env, 'score:' + p.id, 120, 3600)) fail(429, 'Lots of scores! Take a break and try again later.');
    await env.DB.prepare('INSERT INTO scores (player_id, slug, score, created_at) VALUES (?, ?, ?, ?)').bind(p.id, slug, score, now()).run();
    return json({ saved: true, visible: p.status === 'approved', player: publicPlayer(p), board: await boardFor(env, slug) });
}

async function apiLeaderboards(env) {
    const slugs = Object.keys(GAMES);
    const boards = {};
    const lists = await Promise.all(slugs.map(s => boardFor(env, s)));
    slugs.forEach((s, i) => { boards[s] = lists[i]; });
    return json({ boards });
}

// ---- Admin (served from this Worker at /admin, password + cookie) -------------

const ADMIN_COOKIE = 'arcade_admin';

function readCookie(request, name) {
    const m = new RegExp('(?:^|;\\s*)' + name + '=([A-Za-z0-9_-]+)').exec(request.headers.get('Cookie') || '');
    return m ? m[1] : null;
}

async function requireAdmin(env, request) {
    // Custom header forces a CORS preflight, which other sites can't pass;
    // together with the SameSite=Strict cookie this blocks cross-site requests.
    if (request.headers.get('X-Arcade-Admin') !== '1') fail(403, 'Forbidden.');
    const token = readCookie(request, ADMIN_COOKIE);
    if (!token) fail(401, 'Please log in.');
    const row = await env.DB.prepare('SELECT expires_at FROM admin_sessions WHERE token_hash = ?')
        .bind(await hmac(env, 'admin:' + token)).first();
    if (!row || row.expires_at < now()) fail(401, 'Please log in again.');
}

async function adminLogin(env, request) {
    if (request.headers.get('X-Arcade-Admin') !== '1') fail(403, 'Forbidden.');
    if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 12) fail(500, 'ADMIN_PASSWORD secret is not set (12+ characters).');
    const ip = await clientIpHash(env, request);
    const okIp = await rateLimit(env, 'adminlogin:' + ip, 5, 15 * 60);
    const okAll = await rateLimit(env, 'adminlogin:all', 30, 3600);
    if (!okIp || !okAll) fail(429, 'Too many tries. Wait 15 minutes.');
    const body = await readJson(request);
    const given = await hmac(env, 'adminpw:' + String(body.password || ''));
    const real = await hmac(env, 'adminpw:' + env.ADMIN_PASSWORD);
    if (!sameString(given, real)) fail(401, 'Wrong password.');
    const token = randomToken();
    await env.DB.batch([
        env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(now()),
        env.DB.prepare('INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)')
            .bind(await hmac(env, 'admin:' + token), now() + ADMIN_SESSION_SECONDS),
    ]);
    await logAdmin(env, 'login', '');
    return json({ ok: true }, 200, {
        'Set-Cookie': `${ADMIN_COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/admin; Max-Age=${ADMIN_SESSION_SECONDS}`,
    });
}

async function adminLogout(env, request) {
    const token = readCookie(request, ADMIN_COOKIE);
    if (token) await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await hmac(env, 'admin:' + token)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': `${ADMIN_COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/admin; Max-Age=0` });
}

async function adminState(env) {
    const t = now();
    // Housekeeping: old rate-limit counters and expired sessions.
    await env.DB.batch([
        env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(t - DAY),
        env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(t),
    ]);
    const [players, invites, scores, log] = await Promise.all([
        env.DB.prepare(`SELECT p.id, p.username, p.status, p.note, p.reject_reason, p.created_at, p.approved_at, p.locked_until,
                               i.label AS invite_label,
                               (SELECT COUNT(*) FROM scores s WHERE s.player_id = p.id) AS score_count,
                               (SELECT COUNT(*) FROM sessions s WHERE s.player_id = p.id) AS devices
                        FROM players p LEFT JOIN invites i ON i.id = p.invite_id ORDER BY p.created_at DESC`).all(),
        env.DB.prepare('SELECT id, label, max_uses, uses, expires_at, active, created_at FROM invites ORDER BY created_at DESC').all(),
        env.DB.prepare(`SELECT s.id, s.slug, s.score, s.created_at, p.username, p.status FROM scores s JOIN players p ON p.id = s.player_id
                        ORDER BY s.created_at DESC LIMIT 60`).all(),
        env.DB.prepare('SELECT at, action, detail FROM admin_log ORDER BY id DESC LIMIT 60').all(),
    ]);
    return json({
        now: t,
        games: GAMES,
        rejectReasons: REJECT_REASONS,
        players: players.results,
        invites: invites.results,
        scores: scores.results,
        log: log.results,
    });
}

async function playerById(env, id) {
    const p = await env.DB.prepare('SELECT * FROM players WHERE id = ?').bind(String(id || '')).first();
    if (!p) fail(404, 'No such player.');
    return p;
}

async function adminAction(env, request, action) {
    const body = await readJson(request);
    switch (action) {
        case 'approve': {
            const p = await playerById(env, body.id);
            await env.DB.prepare("UPDATE players SET status = 'approved', reject_reason = '', approved_at = ? WHERE id = ?").bind(now(), p.id).run();
            await logAdmin(env, 'approve', p.username);
            return json({ ok: true });
        }
        case 'reject': {
            const p = await playerById(env, body.id);
            const reason = REJECT_REASONS[body.reason] || REJECT_REASONS.other;
            await env.DB.prepare("UPDATE players SET status = 'rejected', reject_reason = ? WHERE id = ?").bind(reason, p.id).run();
            await logAdmin(env, 'reject', `${p.username}: ${reason}`);
            return json({ ok: true });
        }
        case 'note': {
            const p = await playerById(env, body.id);
            await env.DB.prepare('UPDATE players SET note = ? WHERE id = ?').bind(String(body.note || '').slice(0, 200), p.id).run();
            return json({ ok: true });
        }
        case 'rename': {
            const p = await playerById(env, body.id);
            const username = String(body.username || '').trim();
            const problem = checkName(username);
            if (problem) fail(400, problem);
            const key = nameKey(username);
            if (await nameTaken(env, key, p.id)) fail(409, 'That name (or one that looks just like it) is taken.');
            await env.DB.prepare('UPDATE players SET username = ?, name_key = ? WHERE id = ?').bind(username, key, p.id).run();
            await logAdmin(env, 'rename', `${p.username} → ${username}`);
            return json({ ok: true });
        }
        case 'disable':
        case 'enable': {
            const p = await playerById(env, body.id);
            const stmts = [env.DB.prepare('UPDATE players SET status = ? WHERE id = ?').bind(action === 'disable' ? 'disabled' : 'approved', p.id)];
            if (action === 'disable') stmts.push(env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(p.id));
            await env.DB.batch(stmts);
            await logAdmin(env, action, p.username);
            return json({ ok: true });
        }
        case 'delete': {
            const p = await playerById(env, body.id);
            await env.DB.batch([
                env.DB.prepare('DELETE FROM scores WHERE player_id = ?').bind(p.id),
                env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(p.id),
                env.DB.prepare('DELETE FROM players WHERE id = ?').bind(p.id),
            ]);
            await logAdmin(env, 'delete', p.username);
            return json({ ok: true });
        }
        case 'resetkey': {
            const p = await playerById(env, body.id);
            const secret = newSecretKey();
            await env.DB.batch([
                env.DB.prepare('UPDATE players SET key_hash = ?, failed_logins = 0, locked_until = 0 WHERE id = ?').bind(await hmac(env, 'key:' + secret), p.id),
                env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(p.id),
            ]);
            await logAdmin(env, 'reset key', p.username);
            return json({ username: p.username, key: secret, signinLink: signinLink(env, p.username, secret) });
        }
        case 'invite-create': {
            const code = newInviteCode();
            const maxUses = Number.isInteger(body.maxUses) && body.maxUses > 0 ? body.maxUses : null;
            const days = Number.isInteger(body.expiresDays) && body.expiresDays > 0 ? body.expiresDays : null;
            const label = String(body.label || '').slice(0, 60);
            await env.DB.prepare('INSERT INTO invites (id, code_hash, label, max_uses, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)')
                .bind(crypto.randomUUID(), await hmac(env, 'invite:' + normalizeInvite(code)), label, maxUses, days ? now() + days * DAY : null, now()).run();
            await logAdmin(env, 'new invite', label);
            return json({ code, link: inviteLink(env, code) });
        }
        case 'invite-toggle': {
            const res = await env.DB.prepare('UPDATE invites SET active = ? WHERE id = ?').bind(body.active ? 1 : 0, String(body.id || '')).run();
            if (!res.meta.changes) fail(404, 'No such invite.');
            await logAdmin(env, body.active ? 'invite on' : 'invite off', String(body.id));
            return json({ ok: true });
        }
        case 'score-delete': {
            const res = await env.DB.prepare('DELETE FROM scores WHERE id = ?').bind(Number(body.id) || 0).run();
            if (!res.meta.changes) fail(404, 'No such score.');
            await logAdmin(env, 'delete score', String(body.id));
            return json({ ok: true });
        }
        default:
            fail(404, 'Not found.');
    }
}

function adminPage() {
    const nonce = randomToken(16);
    return new Response(ADMIN_HTML.replaceAll('{{NONCE}}', nonce), {
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
            'X-Frame-Options': 'DENY',
            'Referrer-Policy': 'no-referrer',
            'X-Content-Type-Options': 'nosniff',
        },
    });
}

// ---- Router ------------------------------------------------------------------------

function corsHeaders(env, request) {
    const origin = request.headers.get('Origin');
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!origin || !allowed.includes(origin)) return {};
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin',
    };
}

const PUBLIC_ROUTES = {
    'POST /api/join': apiJoin,
    'POST /api/signin': apiSignin,
    'GET /api/me': apiMe,
    'POST /api/rename': apiRename,
    'POST /api/signout': apiSignout,
    'POST /api/score': apiScore,
    'GET /api/leaderboards': apiLeaderboards,
};

async function route(env, request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path.startsWith('/api/')) {
        const cors = corsHeaders(env, request);
        if (request.method === 'OPTIONS') return new Response(null, { status: cors['Access-Control-Allow-Origin'] ? 204 : 403, headers: cors });
        // Browsers send Origin on cross-site calls; refuse other websites.
        const origin = request.headers.get('Origin');
        if (origin && !cors['Access-Control-Allow-Origin']) return json({ error: 'Not allowed from this site.' }, 403);
        const handler = PUBLIC_ROUTES[`${request.method} ${path}`];
        let res;
        try {
            if (!handler) fail(404, 'Not found.');
            res = await handler(env, request);
        } catch (e) {
            res = errorResponse(e);
        }
        for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
        return res;
    }

    if (path === '/admin' && request.method === 'GET') return adminPage();
    if (path.startsWith('/admin/api/')) {
        try {
            const action = path.slice('/admin/api/'.length);
            if (request.method !== 'POST' && !(request.method === 'GET' && action === 'state')) fail(405, 'Method not allowed.');
            if (action === 'login') return await adminLogin(env, request);
            if (action === 'logout') return await adminLogout(env, request);
            await requireAdmin(env, request);
            if (action === 'state') return await adminState(env);
            return await adminAction(env, request, action);
        } catch (e) {
            return errorResponse(e);
        }
    }
    if (path === '/') return new Response("Zack's Arcade server is running.", { headers: { 'Content-Type': 'text/plain' } });
    return json({ error: 'Not found.' }, 404);
}

function errorResponse(e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
}

export default {
    async fetch(request, env) {
        return route(env, request);
    },
};
