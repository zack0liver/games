// End-to-end API test against a local server:
//   npx wrangler d1 migrations apply arcade --local
//   npx wrangler dev            (with .dev.vars: PEPPER, ADMIN_PASSWORD)
//   node test/api-test.mjs      (ADMIN_PASSWORD env var if not "test-admin-pass")
// Uses a fresh fake IP per run so rate limits from earlier runs don't interfere.

const BASE = process.env.API || 'http://localhost:8787';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'test-admin-pass';
const RUN = Math.random().toString(36).slice(2, 7);
const IP = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
const ORIGIN = 'http://localhost:8000';
let passed = 0;

function check(cond, msg) {
    if (!cond) { console.error('✗ ' + msg); process.exit(1); }
    passed++;
    console.log('✓ ' + msg);
}

async function call(method, path, { body, token, origin = ORIGIN, ip = IP, headers = {} } = {}) {
    const h = { 'CF-Connecting-IP': ip, ...headers };
    if (origin) h.Origin = origin;
    if (body !== undefined) h['Content-Type'] = 'application/json';
    if (token) h.Authorization = 'Bearer ' + token;
    const res = await fetch(BASE + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    return { status: res.status, data, headers: res.headers };
}

let adminCookie = '';
async function admin(action, body) {
    const res = await fetch(BASE + '/admin/api/' + action, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { 'X-Arcade-Admin': '1', 'Content-Type': 'application/json', Cookie: adminCookie, 'CF-Connecting-IP': IP },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const sc = res.headers.get('set-cookie');
    if (sc) adminCookie = sc.split(';')[0];
    return { status: res.status, data: await res.json().catch(() => null) };
}
const findPlayer = (state, name) => state.players.find(p => p.username === name);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// --- Admin login ---
check((await admin('state')).status === 401, 'admin state needs login');
check((await admin('login', { password: 'nope' })).status === 401, 'wrong admin password refused');
const noHeader = await fetch(BASE + '/admin/api/login', { method: 'POST', body: JSON.stringify({ password: ADMIN_PASSWORD }) });
check(noHeader.status === 403, 'admin login without X-Arcade-Admin header refused');
check((await admin('login', { password: ADMIN_PASSWORD })).status === 200 && adminCookie.startsWith('arcade_admin='), 'admin logs in');
const page = await fetch(BASE + '/admin');
const csp = page.headers.get('content-security-policy') || '';
const html = await page.text();
const nonce = /nonce-([A-Za-z0-9_-]+)/.exec(csp)?.[1];
check(nonce && html.includes(`nonce="${nonce}"`) && !html.includes('{{NONCE}}'), 'admin page served with matching CSP nonce');

// --- Invite ---
const inv = await admin('invite-create', { label: 'Test ' + RUN, maxUses: 5 });
check(inv.status === 200 && /^[A-Z]+-[A-Z]+-\d\d$/.test(inv.data.code), 'invite created: ' + inv.data.code);
check(inv.data.link.includes('join.html#invite=' + inv.data.code), 'invite link points at join.html');

// --- CORS ---
const bad = await call('GET', '/api/leaderboards', { origin: 'https://evil.example' });
check(bad.status === 403, 'other websites refused');
const pre = await fetch(BASE + '/api/join', { method: 'OPTIONS', headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' } });
check(pre.status === 204 && pre.headers.get('access-control-allow-origin') === ORIGIN, 'preflight allowed for the arcade site');

// --- Join ---
const name = 'Kid' + RUN;
check((await call('POST', '/api/join', { body: { invite: 'WRONG-CODE-11', username: name } })).status === 403, 'bad invite refused');
check((await call('POST', '/api/join', { body: { invite: inv.data.code, username: 'Admin' } })).data.error.includes('saved'), 'reserved name refused');
check((await call('POST', '/api/join', { body: { invite: inv.data.code, username: 'St00pid' } })).status === 400, 'rude name refused');
check((await call('POST', '/api/join', { body: { invite: inv.data.code, username: 'a b' } })).status === 400, 'bad characters refused');
// Lowercase invite with spaces still works (typed by hand).
const join = await call('POST', '/api/join', { body: { invite: inv.data.code.toLowerCase().replace(/-/g, ' '), username: name } });
check(join.status === 200 && join.data.player.status === 'pending', 'kid joins, status pending');
check(/^[a-z]+-[a-z]+-[a-z]+$/.test(join.data.key), 'gets three secret words: ' + join.data.key);
check(join.data.signinLink.includes('#signin=' + name + '.' + join.data.key), 'gets a personal sign-in link');
const token1 = join.data.token;
const lookalike = name.replace(/i/g, '1').replace(/o/g, '0').toUpperCase();
check((await call('POST', '/api/join', { body: { invite: inv.data.code, username: lookalike } })).status === 409, 'look-alike name refused: ' + lookalike);

// --- Pending player scores (hidden until approved) ---
const s1 = await call('POST', '/api/score', { token: token1, body: { slug: 'galaga', score: 4321 } });
check(s1.status === 200 && s1.data.saved && !s1.data.visible, 'pending score saved but hidden');
check(!s1.data.board.some(r => r.name === name), 'pending player not on the board');
check((await call('POST', '/api/score', { token: token1, body: { slug: 'galaga', score: 99 } })).status === 429, 'scores too close together refused');
check((await call('POST', '/api/score', { token: token1, body: { slug: 'galaga', score: 999999999 } })).status === 400, 'impossible score refused');
check((await call('POST', '/api/score', { token: token1, body: { slug: 'nope', score: 5 } })).status === 400, 'unknown game refused');
check((await call('POST', '/api/score', { body: { slug: 'neon-breakout', score: 5 } })).status === 401, 'guest cannot post');

// --- Reject, rename, approve ---
let state = (await admin('state')).data;
let me = findPlayer(state, name);
check(me && me.status === 'pending' && me.invite_label === 'Test ' + RUN, 'admin sees the pending kid with invite label');
await admin('reject', { id: me.id, reason: 'realname' });
let r = await call('GET', '/api/me', { token: token1 });
check(r.data.player.status === 'rejected' && r.data.player.rejectReason.includes('real name'), 'kid sees the rejection reason');
const name2 = 'Zoom' + RUN;
r = await call('POST', '/api/rename', { token: token1, body: { username: name2 } });
check(r.status === 200 && r.data.player.status === 'pending', 'kid picks a new name, pending again');
state = (await admin('state')).data;
me = findPlayer(state, name2);
await admin('approve', { id: me.id });
r = await call('GET', '/api/me', { token: token1 });
check(r.data.player.status === 'approved' && r.data.player.username === name2, 'approved');
check((await call('POST', '/api/rename', { token: token1, body: { username: 'Other' + RUN } })).status === 403, 'approved kid cannot rename themselves');
r = await call('GET', '/api/leaderboards');
check(r.data.boards.galaga.some(x => x.name === name2 && x.score === 4321), 'score made while pending now on the board');

// --- Best score only, lower-is-better game ---
await call('POST', '/api/score', { token: token1, body: { slug: 'shred-zeppelin', score: 900 } });
await sleep(5200);
await call('POST', '/api/score', { token: token1, body: { slug: 'shred-zeppelin', score: 700 } });
await call('POST', '/api/score', { token: token1, body: { slug: 'neon-breakout', score: 50 } });
r = await call('GET', '/api/leaderboards');
const mine = r.data.boards['shred-zeppelin'].filter(x => x.name === name2);
check(mine.length === 1 && mine[0].score === 700, 'one board row per kid, lowest time wins for the race');

// --- Second device: secret words and sign-in link ---
const key = join.data.key;
r = await call('POST', '/api/signin', { body: { username: name2.toLowerCase(), key: key.replace(/-/g, ' ').toUpperCase() } });
check(r.status === 200 && r.data.player.username === name2, 'second device signs in with name + words (any case/spacing)');
const token2 = r.data.token;
state = (await admin('state')).data;
check(findPlayer(state, name2).devices === 2, 'admin sees 2 devices');
check((await call('POST', '/api/signin', { body: { username: 'Nobody' + RUN, key } })).data.error === "That name and those secret words don't match.", 'unknown name gets the generic error');

// --- Reset key: old words and sessions stop working ---
const reset = await admin('resetkey', { id: me.id });
check(reset.status === 200 && reset.data.key !== key, 'admin makes new secret words');
check((await call('GET', '/api/me', { token: token2 })).status === 401, 'old sessions signed out');
check((await call('POST', '/api/signin', { body: { username: name2, key } })).status === 401, 'old words fail');
r = await call('POST', '/api/signin', { body: { username: name2, key: reset.data.key } });
check(r.status === 200, 'new words work');
const token3 = r.data.token;

// --- Lockout after 5 wrong tries ---
for (let i = 0; i < 5; i++) await call('POST', '/api/signin', { body: { username: name2, key: 'wrong-wrong-wrong' } });
r = await call('POST', '/api/signin', { body: { username: name2, key: reset.data.key } });
check(r.status === 429, 'locked after 5 wrong tries, even with the right words');
state = (await admin('state')).data;
check(findPlayer(state, name2).locked_until > state.now, 'admin sees the lock');
const reset2 = await admin('resetkey', { id: me.id });
check((await call('POST', '/api/signin', { body: { username: name2, key: reset2.data.key } })).status === 200, 'new sign-in link clears the lock');

// --- Disable / enable ---
await admin('disable', { id: me.id });
check((await call('GET', '/api/me', { token: token3 })).status === 401, 'switched-off kid is signed out');
check((await call('POST', '/api/signin', { body: { username: name2, key: reset2.data.key } })).status === 403, 'switched-off kid cannot sign in');
r = await call('GET', '/api/leaderboards');
check(!r.data.boards.galaga.some(x => x.name === name2), 'switched-off kid hidden from board');
await admin('enable', { id: me.id });
r = await call('GET', '/api/leaderboards');
check(r.data.boards.galaga.some(x => x.name === name2), 'switched back on, back on board');

// --- Admin rename + score delete ---
const name3 = 'Ace' + RUN;
check((await admin('rename', { id: me.id, username: name3 })).status === 200, 'admin renames');
r = await call('GET', '/api/leaderboards');
check(r.data.boards.galaga.some(x => x.name === name3), 'board shows the new name');
state = (await admin('state')).data;
const sc = state.scores.find(s => s.username === name3 && s.slug === 'neon-breakout');
await admin('score-delete', { id: sc.id });
r = await call('GET', '/api/leaderboards');
check(!r.data.boards['neon-breakout'].some(x => x.name === name3), 'admin deletes a score');

// --- Invite limits ---
const inv2 = await admin('invite-create', { label: 'One use ' + RUN, maxUses: 1 });
r = await call('POST', '/api/join', { body: { invite: inv2.data.code, username: 'One' + RUN } });
check(r.status === 200, 'one-use invite works once');
check((await call('POST', '/api/join', { body: { invite: inv2.data.code, username: 'Two' + RUN } })).data.error.includes('used up'), 'then it is used up');
state = (await admin('state')).data;
const invRow = state.invites.find(i => i.label === 'Test ' + RUN);
await admin('invite-toggle', { id: invRow.id, active: false });
check((await call('POST', '/api/join', { body: { invite: inv.data.code, username: 'Three' + RUN } })).status === 403, 'switched-off invite refused');

// --- Delete ---
await admin('delete', { id: me.id });
check((await call('POST', '/api/signin', { body: { username: name3, key: reset2.data.key } })).status === 401, 'deleted kid cannot sign in');
r = await call('GET', '/api/leaderboards');
check(!r.data.boards.galaga.some(x => x.name === name3), 'deleted kid gone from board');

// --- Join rate limit ---
const flood = '192.0.2.' + Math.floor(Math.random() * 250);
let last;
for (let i = 0; i < 21; i++) last = await call('POST', '/api/join', { ip: flood, body: { invite: 'NOPE-NOPE-00', username: 'x' } });
check(last.status === 429, 'join attempts rate-limited per device');

// --- Sign out ---
const inv3 = await admin('invite-create', { label: 'Signout ' + RUN });
const j4 = await call('POST', '/api/join', { ip: IP + '9', body: { invite: inv3.data.code, username: 'Bye' + RUN } });
check(j4.status === 200 && (await call('GET', '/api/me', { token: j4.data.token })).status === 200, 'fresh kid is signed in');
await call('POST', '/api/signout', { token: j4.data.token });
check((await call('GET', '/api/me', { token: j4.data.token })).status === 401, 'sign out ends the session');

check((await admin('logout', {})).status === 200, 'admin logs out');
adminCookie = '';
console.log(`\nAll ${passed} checks passed.`);
