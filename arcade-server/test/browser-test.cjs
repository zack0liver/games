// Full browser run of the parent/kid flow against local servers:
//   API:  npx wrangler dev                  (port 8787, .dev.vars SITE_URL=http://localhost:8000/)
//   Site: python3 -m http.server 8000       (from the repo root)
//   node arcade-server/test/browser-test.cjs [screenshot-dir]
const { chromium, devices } = require('playwright');
const fs = require('fs');

const API = 'http://localhost:8787';
const SITE = 'http://localhost:8000/';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'test-admin-pass';
const SHOTS = process.argv[2] || null;
const RUN = Math.random().toString(36).slice(2, 6);
let passed = 0;
function check(cond, msg) {
    if (!cond) { console.error('✗ ' + msg); process.exit(1); }
    passed++;
    console.log('✓ ' + msg);
}
async function shot(page, name) {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: `${SHOTS}/${name}.png` });
}
const withApi = ctx => ctx.addInitScript(api => { window.ARCADE_CONFIG = { api }; }, API);

// Pretend a game just ended with a new score, using the same calls every game makes.
async function gameOver(page, slug, score) {
    return page.evaluate(([slug, score]) => new Promise(resolve => {
        if (!HS.checkQualifies(slug, score)) return resolve({ qualified: false });
        HS.showInitialsOverlay({ onSubmit: name => { HS.recordScore(slug, name, score); resolve({ qualified: true, name }); } });
    }), [slug, score]);
}

(async () => {
    const browser = await chromium.launch();
    const errors = [];
    const watch = page => page.on('pageerror', e => errors.push(e.message));

    // ---- 0. No server configured: everything as before ----
    {
        const ctx = await browser.newContext();
        const page = await ctx.newPage(); watch(page);
        await page.goto(SITE + 'index.html');
        await page.waitForFunction(() => window.ArcadeAuth);
        check(await page.locator('#account-chip').isHidden(), 'legacy: no account chip without a server');
        await page.goto(SITE + 'index_neon_breakout.html');
        await page.waitForFunction(() => window.ArcadeAuth);
        const p = gameOver(page, 'neon-breakout', 500);
        await page.waitForSelector('#hs-overlay .hs-slot');
        check(true, 'legacy: classic three-letter initials entry still shows');
        await page.keyboard.type('ABC');
        await page.keyboard.press('Enter');
        const r = await p;
        check(r.name === 'ABC', 'legacy: initials saved as before');
        const board = await page.evaluate(() => HS.getBoard('neon-breakout').top10);
        check(board[0].name === 'ABC' && board[0].score === 500, 'legacy: local board unchanged');
        await page.goto(SITE + 'join.html');
        check(await page.locator('#v-off').isVisible(), 'legacy: join page says "coming soon"');
        await ctx.close();
    }

    // ---- 1. You (admin) make an invite link ----
    const adminCtx = await browser.newContext({ ...devices['iPhone 13'] });
    const admin = await adminCtx.newPage(); watch(admin);
    admin.on('dialog', d => d.accept());
    await admin.goto(API + '/admin');
    await admin.fill('#pw', ADMIN_PASSWORD);
    await admin.click('#login-form button');
    await admin.waitForSelector('#app:not(.hidden)');
    check(true, 'admin logs in on a phone');
    await admin.fill('#inv-label', 'Soccer ' + RUN);
    await admin.click('#invite-form button[type=submit]');
    await admin.waitForSelector('#result:not(.hidden)');
    const msg = await admin.inputValue('#result textarea');
    const inviteLink = /(http\S+join\.html#invite=\S+)/.exec(msg)[1];
    check(inviteLink.startsWith(SITE), 'admin gets a ready-to-text invite message: ' + inviteLink);
    await shot(admin, '1-admin-invite');

    // ---- 2+3. Parent opens it on the kid's phone, kid picks a name ----
    const kidCtx = await browser.newContext({ ...devices['iPhone 13'] });
    await withApi(kidCtx);
    const kid = await kidCtx.newPage(); watch(kid);
    await kid.goto(inviteLink);
    await kid.waitForSelector('#v-join:not(.hidden)');
    check(!kid.url().includes('invite='), 'invite code removed from the address bar');
    await kid.click('#ideas-btn');
    check(await kid.locator('#ideas button').count() === 6, 'kid gets 6 name ideas');
    await shot(kid, '2-kid-pick-name');
    await kid.fill('#join-name', 'Admin');
    await kid.click('#join-form button[type=submit]');
    await kid.waitForFunction(() => document.getElementById('join-error').textContent);
    check(/saved for the arcade/.test(await kid.textContent('#join-error')), 'reserved name gets a friendly message');
    const kidName = 'Rocket' + RUN;
    await kid.fill('#join-name', kidName);
    await kid.click('#join-form button[type=submit]');
    await kid.waitForSelector('#v-made:not(.hidden)');
    const words = (await kid.textContent('#made-words')).trim();
    check(/^[a-z]+ [a-z]+ [a-z]+$/.test(words), 'kid sees three secret words: ' + words);
    await shot(kid, '3-kid-secret-words');

    // Kid plays right away
    await kid.click('text=PLAY NOW!');
    await kid.waitForURL(/index\.html/);
    await kid.waitForFunction(() => !document.getElementById('account-chip').hidden);
    check(/WAITING FOR OK/.test(await kid.textContent('#account-chip')), 'menu chip: "waiting for OK"');
    await shot(kid, '4-kid-menu-pending');
    await kid.goto(SITE + 'index_neon_breakout.html');
    await kid.waitForFunction(() => window.ArcadeAuth);
    let over = gameOver(kid, 'neon-breakout', 2600);
    await kid.waitForSelector('#hs-overlay .hs-saved');
    check(await kid.locator('#hs-overlay .hs-slot').count() === 0, 'signed-in kid skips the initials entry');
    check((await kid.textContent('#hs-overlay .hs-saved')).includes('SAVED AS ' + kidName.toUpperCase()), 'overlay: "SAVED AS ' + kidName.toUpperCase() + '"');
    check(/grown-up says OK/.test(await kid.textContent('#hs-overlay .hs-note')), 'overlay explains it shows once OK\'d');
    await shot(kid, '5-kid-saved-pending');
    await kid.click('#hs-overlay .hs-done');
    check((await over).name === kidName, 'game gets the kid\'s name back');
    await kid.waitForFunction(() => !(JSON.parse(localStorage.getItem('arcade_outbox')) || []).length);
    check(true, 'score sent to the server');

    // ---- 4. You approve ----
    await admin.reload();
    await admin.waitForSelector('#app:not(.hidden)');
    check((await admin.textContent('#pending-count')).trim() === '1' || Number(await admin.textContent('#pending-count')) >= 1, 'admin sees the waiting badge');
    const row = admin.locator('#pending .row', { hasText: kidName });
    check((await row.textContent()).includes('Soccer ' + RUN), 'admin sees which invite the kid used');
    await shot(admin, '6-admin-approve');
    await row.locator('button', { hasText: 'Approve' }).click();
    await admin.waitForFunction(n => ![...document.querySelectorAll('#pending .row')].some(r => r.textContent.includes(n)), kidName);
    check(true, 'admin approves');

    await kid.goto(SITE + 'index.html');
    await kid.waitForFunction(() => /PLAYING AS/.test(document.getElementById('account-chip').textContent));
    check(true, 'menu chip: "PLAYING AS ' + kidName.toUpperCase() + ' ✓"');
    await kid.click('#hs-link');
    await kid.click('#hs-tabs .hs-tab:has-text("NEON")');
    await kid.waitForFunction(n => document.getElementById('hs-rows').textContent.includes(n), kidName);
    check(true, 'score made while waiting is on the shared board');
    await shot(kid, '7-kid-board');

    // ---- Second device with the personal sign-in link ----
    const signinLink = await kid.evaluate(() => JSON.parse(localStorage.getItem('arcade_auth')).signinLink);
    const tabletCtx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
    await withApi(tabletCtx);
    const tablet = await tabletCtx.newPage(); watch(tablet);
    await tablet.goto(signinLink);
    await tablet.waitForSelector('#v-account:not(.hidden)');
    check((await tablet.textContent('#acc-name')) === kidName, 'one tap on the sign-in link signs in a second device');
    check(!tablet.url().includes('signin='), 'secret words removed from the address bar');
    await tablet.goto(SITE + 'index_galaga_v1.html');
    await tablet.waitForFunction(() => window.ArcadeAuth);
    over = gameOver(tablet, 'galaga', 12000);
    await tablet.waitForSelector('#hs-overlay .hs-saved');
    check(/on the arcade board/.test(await tablet.textContent('#hs-overlay .hs-note')), 'approved kid: "on the arcade board"');
    await tablet.keyboard.press('Enter');
    await over;
    check(await tablet.evaluate(n => HS.getBoard('galaga').top10.some(r => r.name === n && r.score === 12000), kidName), 'new score shows on the board right away');

    // Typing the words on another device
    const laptopCtx = await browser.newContext();
    await withApi(laptopCtx);
    const laptop = await laptopCtx.newPage(); watch(laptop);
    await laptop.goto(SITE + 'join.html');
    await laptop.waitForSelector('#v-signin:not(.hidden)');
    await laptop.fill('#si-name', kidName.toLowerCase());
    await laptop.fill('#si-words', words.toUpperCase());
    await laptop.click('#signin-form button[type=submit]');
    await laptop.waitForSelector('#v-account:not(.hidden)');
    check(true, 'typing name + secret words works (any capitals)');

    // ---- Guest ----
    const guestCtx = await browser.newContext({ ...devices['Pixel 7'] });
    await withApi(guestCtx);
    const guest = await guestCtx.newPage(); watch(guest);
    await guest.goto(SITE + 'index.html');
    await guest.waitForFunction(() => !document.getElementById('account-chip').hidden);
    check(/JOIN \/ SIGN IN/.test(await guest.textContent('#account-chip')), 'guest menu chip: "JOIN / SIGN IN"');
    await shot(guest, '8-guest-menu');
    await guest.goto(SITE + 'index_neon_breakout.html');
    await guest.waitForFunction(() => window.ArcadeAuth);
    over = gameOver(guest, 'neon-breakout', 3000);
    await guest.waitForSelector('#hs-overlay .hs-saved');
    check(/invite link/.test(await guest.textContent('#hs-overlay .hs-note')), 'guest personal best: told how to join');
    await shot(guest, '9-guest-best');
    await guest.click('#hs-overlay .hs-done');
    check((await over).name === 'YOU', 'guest score kept on the device only');
    check((await gameOver(guest, 'neon-breakout', 10)).qualified === false, 'guest: no popup for a score that is not a personal best');
    const board = await (await fetch(API + '/api/leaderboards')).json();
    check(!board.boards['neon-breakout'].some(r => r.score === 3000), 'guest score not on the shared board');

    // ---- Name rejected, kid picks again ----
    const kid2Ctx = await browser.newContext({ ...devices['iPhone 13'] });
    await withApi(kid2Ctx);
    const kid2 = await kid2Ctx.newPage(); watch(kid2);
    await kid2.goto(inviteLink);
    await kid2.waitForSelector('#v-join:not(.hidden)');
    const realName = 'Jacob' + RUN;
    await kid2.fill('#join-name', realName);
    await kid2.click('#join-form button[type=submit]');
    await kid2.waitForSelector('#v-made:not(.hidden)');
    await admin.reload();
    await admin.waitForSelector('#app:not(.hidden)');
    const row2 = admin.locator('#pending .row', { hasText: realName });
    await row2.locator('select').selectOption('realname');
    await row2.locator('button', { hasText: 'new name' }).click();
    await admin.waitForFunction(n => ![...document.querySelectorAll('#pending .row')].some(r => r.textContent.includes(n)), realName);
    await kid2.goto(SITE + 'index.html');
    await kid2.waitForFunction(() => /PICK A NEW NAME/.test(document.getElementById('account-chip').textContent));
    check(true, 'rejected kid sees "pick a new name" on the menu');
    await kid2.click('#account-chip');
    await kid2.waitForSelector('#rename-form:not(.hidden)');
    check(/real name/.test(await kid2.textContent('#acc-status')), 'kid sees why: "don\'t use your real name"');
    await shot(kid2, '10-kid-rejected');
    await kid2.fill('#rename-name', 'Comet' + RUN);
    await kid2.click('#rename-form button[type=submit]');
    await kid2.waitForFunction(() => /Waiting/.test(document.getElementById('acc-status').textContent));
    check(true, 'kid renames and is waiting again');

    // ---- Opening an invite on an already signed-in device ----
    await kid.goto(inviteLink);
    await kid.waitForSelector('#v-already:not(.hidden)');
    check((await kid.textContent('#already-name')) === kidName, 'invite on a signed-in device: "already signed in" (no second name)');

    // ---- New sign-in link: old devices signed out ----
    await admin.reload();
    await admin.waitForSelector('#app:not(.hidden)');
    const prow = admin.locator('#players .row', { hasText: kidName });
    check(/3 devices/.test(await prow.textContent()), 'admin sees 3 devices');
    await prow.locator('button', { hasText: 'New sign-in link' }).click();
    await admin.waitForSelector('#result:not(.hidden)');
    const newLink = /(http\S+#signin=\S+)/.exec(await admin.inputValue('#result textarea'))[1];
    await shot(admin, '11-admin-new-link');
    await laptop.goto(SITE + 'index.html');
    await laptop.waitForFunction(() => /JOIN \/ SIGN IN/.test(document.getElementById('account-chip').textContent));
    check(true, 'old devices signed out after a new sign-in link');
    await laptop.goto(newLink);
    await laptop.waitForSelector('#v-account:not(.hidden)');
    check(true, 'new sign-in link works');

    // ---- Sign out ----
    laptop.on('dialog', d => d.accept());
    await laptop.click('#acc-signout');
    await laptop.waitForSelector('#v-signin:not(.hidden)');
    check(await laptop.evaluate(() => !localStorage.getItem('arcade_auth')), 'sign out clears the device');

    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
    await browser.close();
    console.log(`\nAll ${passed} browser checks passed.`);
})().catch(e => { console.error(e); process.exit(1); });
