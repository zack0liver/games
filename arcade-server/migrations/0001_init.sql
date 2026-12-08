-- Zack's Arcade sign-in + shared leaderboard.
-- Secrets are never stored in plain text: keys, invite codes, session
-- tokens and IP addresses are stored as keyed hashes (HMAC with the
-- server's PEPPER secret).

CREATE TABLE invites (
    id          TEXT PRIMARY KEY,
    code_hash   TEXT NOT NULL UNIQUE,
    label       TEXT NOT NULL DEFAULT '',
    max_uses    INTEGER,                 -- NULL = unlimited
    uses        INTEGER NOT NULL DEFAULT 0,
    expires_at  INTEGER,                 -- unix seconds, NULL = never
    active      INTEGER NOT NULL DEFAULT 1,
    created_at  INTEGER NOT NULL
);

CREATE TABLE players (
    id              TEXT PRIMARY KEY,
    username        TEXT NOT NULL,
    name_key        TEXT NOT NULL UNIQUE,    -- normalized form, blocks look-alikes
    status          TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'disabled')),
    key_hash        TEXT NOT NULL,
    invite_id       TEXT,
    note            TEXT NOT NULL DEFAULT '',  -- admin-only, e.g. "Sam's friend from soccer"
    reject_reason   TEXT NOT NULL DEFAULT '',
    created_at      INTEGER NOT NULL,
    approved_at     INTEGER,
    failed_logins   INTEGER NOT NULL DEFAULT 0,
    locked_until    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX players_status ON players (status);

CREATE TABLE sessions (
    token_hash  TEXT PRIMARY KEY,
    player_id   TEXT NOT NULL REFERENCES players (id) ON DELETE CASCADE,
    created_at  INTEGER NOT NULL,
    expires_at  INTEGER NOT NULL
);
CREATE INDEX sessions_player ON sessions (player_id);

CREATE TABLE scores (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id   TEXT NOT NULL REFERENCES players (id) ON DELETE CASCADE,
    slug        TEXT NOT NULL,
    score       INTEGER NOT NULL,
    created_at  INTEGER NOT NULL
);
CREATE INDEX scores_slug ON scores (slug, player_id);
CREATE INDEX scores_player ON scores (player_id, slug, created_at);

CREATE TABLE admin_sessions (
    token_hash  TEXT PRIMARY KEY,
    expires_at  INTEGER NOT NULL
);

CREATE TABLE rate_limits (
    bucket      TEXT PRIMARY KEY,         -- e.g. "join:<ip hash>"
    count       INTEGER NOT NULL,
    reset_at    INTEGER NOT NULL
);

CREATE TABLE admin_log (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    at      INTEGER NOT NULL,
    action  TEXT NOT NULL,
    detail  TEXT NOT NULL DEFAULT ''
);
