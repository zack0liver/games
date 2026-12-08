# Arcade sign-in and shared leaderboard

A small Cloudflare Worker with a D1 database. Friends join with an invite
link, pick one arcade name, and their scores go on one shared high-score
board. Nobody needs an email address.

The arcade itself stays on GitHub Pages. This server holds only what must
stay private: names, the hashed secret words, invite codes and scores.
Until `API_URL` in `../arcade-auth.js` is filled in, the arcade works
exactly as before, with local high scores and initials.

## How it works for families

1. **You** open `/admin` on your phone, tap **New invite link**, then
   **Copy message**, and paste it into a text to the other parent.
2. **The parent** opens the link on the device their kid plays on.
3. **The kid** picks an arcade name and gets three secret words, such as
   `potato pirate planet`. They can play right away.
4. **You** see the name in **Waiting for your OK** and tap **Approve**, or
   **Ask for a new name** with a reason. Scores made while waiting count
   once the name is approved.

Each kid also gets a **personal sign-in link**. One tap on it signs them in
on another device. If they lose their words or the link, open their name in
`/admin` and tap **New sign-in link**. That signs out every old device.

Anyone can still play every game as a guest. Guests keep a personal best on
their own device but don't go on the shared board.

## Rules the server enforces

- **One name per kid.** A device that's signed in can't join again, and
  every name needs your OK.
- **Names:** 3–12 letters or numbers, starting with a letter.
  - A word filter catches rude words, including number-for-letter swaps such
    as `St00pid`. Your approval catches anything it misses.
  - Look-alike names (`RocketFox`, `R0cketF0x`, `ROCKETFOOX`) count as the
    same name, so one can't impersonate another.
  - A few names are reserved, such as admin, mod and guest.
- **Secret words** are stored only as keyed hashes. After 5 wrong tries the
  account locks for 15 minutes.
- **Invite codes** are stored only as hashes too. You can switch a link off,
  limit how many kids can use it, or make it expire.
- **Scores:**
  - each game has a highest believable score;
  - one score per game every 5 seconds;
  - 120 scores an hour per kid;
  - you can delete any score from `/admin`.
- **Other limits:**
  - 20 join tries an hour per internet connection;
  - 30 sign-in tries an hour per connection;
  - 5 admin password tries per 15 minutes.
- **Your admin login** is a password plus a 12-hour cookie that only this
  server can read. The admin page can't be put inside another site.

## Set it up (free, no credit card)

You need a computer with [Node.js](https://nodejs.org) 18 or newer.

1. Make a free account at <https://dash.cloudflare.com/sign-up>. The Workers
   free plan doesn't ask for a card.
2. Get the code and install the tools:

   ```bash
   git clone https://github.com/zack0liver/games.git
   cd games/arcade-server
   npm install
   ```

3. Log in to Cloudflare. This opens a browser window.

   ```bash
   npx wrangler login
   ```

4. Make the database. Copy the `database_id` it prints into `wrangler.toml`,
   replacing the zeros.

   ```bash
   npx wrangler d1 create arcade
   ```

5. Create the tables:

   ```bash
   npx wrangler d1 migrations apply arcade --remote
   ```

6. Set the two secrets. Each command asks you to paste a value.
   - **PEPPER** is a long random string that scrambles all stored codes. Make
     one with `openssl rand -hex 32`, or mash the keyboard for 40+
     characters. You never need to type it again. Don't change it later,
     because every secret word and invite would stop working.
   - **ADMIN_PASSWORD** is your admin page password, 12+ characters.

   ```bash
   npx wrangler secret put PEPPER
   ```

   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   ```

7. Put it online:

   ```bash
   npx wrangler deploy
   ```

   It prints your server's address, such as
   `https://zacks-arcade.<your-name>.workers.dev`.
8. Paste that address into `API_URL` near the top of `../arcade-auth.js`.
   Then commit it and merge it to `main` with a pull request. Within a
   minute or two the arcade shows **JOIN / SIGN IN** under the title.
9. On your phone, open `<server address>/admin` and log in. Tap
   **Share → Add to Home Screen** so it's one tap away.

### Later changes

- After changing server code, run `npx wrangler deploy` again.
- After adding a file to `migrations/`, run
  `npx wrangler d1 migrations apply arcade --remote` first.
- To switch shared boards off, set `API_URL` back to `''`. Everyone goes back
  to local scores and nothing is deleted.

## Run it on your own computer

```bash
npm install
npx wrangler d1 migrations apply arcade --local
npx wrangler dev
```

`npx wrangler dev` runs the server at `http://localhost:8787`. It needs a
`.dev.vars` file in this folder. Git ignores this file; never commit it.

```
PEPPER=any-long-test-string
ADMIN_PASSWORD=test-admin-pass
ALLOWED_ORIGINS=http://localhost:8000
SITE_URL=http://localhost:8000/
```

To try the site against it, serve the repo root with
`python3 -m http.server 8000`. Then, before the arcade scripts load, set
`window.ARCADE_CONFIG = { api: 'http://localhost:8787' }`.

### Tests

- `node test/api-test.mjs` runs 56 checks against the API. They cover:
  - joining;
  - name rules and look-alikes;
  - approve and reject;
  - second devices;
  - new sign-in links;
  - lockout;
  - switching players off and deleting them;
  - invite limits;
  - rate limits.
- `node test/browser-test.cjs [screenshot-folder]` runs the whole family flow
  in Chromium across phone, tablet and laptop. It covers:
  - the admin page;
  - the invite link and picking a name;
  - the secret words;
  - "saved as" in a game;
  - the approval;
  - the shared board;
  - signing in with the link;
  - a guest;
  - a rejected name;
  - signing out.

  It also checks that nothing changes while the server is off.

## Free plan limits

The Workers free plan allows 100,000 requests a day, and D1's free tier gives
5 GB of storage. A busy day for a family arcade uses a few thousand requests.
If a limit is ever hit, requests fail until the next day. The games keep
working, and scores wait on the device and send later.

## Files

| File | What it is |
| --- | --- |
| `src/index.js` | The server: the public API for the arcade pages, and the admin page and API |
| `src/names.js` | Name rules, the word filter and look-alike folding |
| `src/words.js` | Word lists for secret words, invite codes and name ideas |
| `src/admin.html` | The admin page |
| `migrations/` | Database tables |
| `../arcade-auth.js` | Browser side: sign-in, score outbox, cached boards |
| `../join.html` | The page invite and sign-in links open |
| `../highscores.js` | Shared-board mode for every game, with no per-game changes |
