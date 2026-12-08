# Session Log

Archive of notable development sessions on this repo. Newest entries at the
top.

---

## 2026-12-08 — Arcade sign-in and shared leaderboard

**Branch:** `claude/funny-davinci-4zxuyy` (restarted from `main` after #40)

Friends can join the arcade without email. Each gets one approved name, and
high scores are shared across devices. It's off until the server is
deployed (`arcade-server/README.md`), so the live site is unchanged by
merging.

### What shipped

- **`arcade-server/`**: a Cloudflare Worker and D1 database, free plan.
  - Invite links, name requests, the approval queue, secret words, personal
    sign-in links, sessions and scores.
  - An admin page at `/admin`, behind a password, built for a phone. A copy
    button makes each invite or sign-in link a ready-to-text message.
  - Secret words, invite codes, session tokens and IP addresses are stored
    only as keyed hashes.
  - Name filter with look-alike folding; reserved names.
  - Rate limits, sign-in lockout, plausibility caps per game, CSP with a
    nonce on the admin page, and a CORS allowlist.
- **`arcade-auth.js`**: the browser client.
  - Sign-in state in localStorage.
  - A score outbox that survives going offline.
  - A cached copy of the shared boards.
  - Name ideas.
- **`join.html`**: the page invite and sign-in links open. It covers picking a
  name, the secret words, waiting for approval, a rejected name and picking
  again, signing in, and the account page.
- **`highscores.js`**: with a server set up, signed-in players skip initials
  entry and see "SAVED AS NAME ✓". Guests get a "how to join" note. Boards
  show the shared top 10. No game file changed.
- **`index.html`**:
  - an account chip under the title: JOIN / SIGN IN, PLAYING AS X ✓, or
    WAITING FOR OK;
  - "ARCADE TOP 10" on the boards;
  - names no longer push the date off the board; phones hide the date
    column.

### Verified

- `arcade-server/test/api-test.mjs`: 56 API checks pass against
  `wrangler dev` with a local D1 database.
- `arcade-server/test/browser-test.cjs`: 41 Chromium checks pass on phone,
  tablet and laptop viewports. They run the whole family flow and check that
  nothing changes with the server off.

---

## 2026-12-08 — Tank Wars: Mega Cannon Bomb lock and fallout

**Branch:** `claude/funny-davinci-4zxuyy` (restarted from `main` after #37)

Stops the opening rush where a player drives up beside an enemy, raises a
shield and fires a point-blank Mega. The shield used to block the shooter's
own blast, so it was a free kill.

### What shipped

- **Mega lock:** each round every player's Mega starts locked. It unlocks the
  first time any of their shots damages an enemy. A graze, shrapnel, or a hit
  the enemy's shield soaks all count; hurting only yourself doesn't.
  - The MEG button shows 🔒 with a dashed border. Pressing it, or the 8 key,
    plays the deny sound with "MEGA LOCKED — HIT AN ENEMY FIRST".
  - A "P1 MEGA UNLOCKED!" banner shows if the player holds a Mega.
  - A Mega picked up later in the round arrives already unlocked. The
    Mega-for-shield trade still works while locked.
- **Fallout:** a Mega blast now has a third zone, 2.5× its core radius
  (about 260 px on Hills), that only affects the shooter:
  - a raised shield is knocked off, or with none raised a spare is destroyed;
  - then 15 damage, before the core blast and outer ring land.
  - Firing point-blank from behind a shield is now about 135 damage to
    yourself.
  - Other tanks in the cloud are immune and show a gas mask ("MASK ON"), but
    the core blast and outer ring still hit everyone.
  - Visuals: a sickly yellow-green cloud, a coughing shooter with puffs, and
    a "P1 CAUGHT IN THE FALLOUT!" banner.
- **Aiming help:** with the Mega selected, a dashed fallout ring shows around
  each enemy, with a flashing "⚠ TOO CLOSE: FALLOUT" if you're inside it. The
  Mega's weapon card shows the ring and explains the rules.
- **CPU players:** only use the Mega once unlocked, and never from inside its
  fallout.
- **BUG-001 fixed:** award banners (perfect shot, crate, abyss fall, and the
  new Mega messages) were replaced in the same frame by "YOUR TURN". The turn
  banner now waits behind them.

### Verified

- 19 scripted checks in the page: lock and unlock rules, the four fallout
  cases (shield up or not, inside or outside), enemy immunity, the
  round reset, CPU weapon choice, and the banner fix. All pass.
- 16 hard-CPU matches across 8 battlefields at 2 and 4 players: all finished
  with no errors. 56 Megas fired, none while locked, and no CPU caught in
  its own fallout.
- Screenshots of the locked button, the too-close warning, the fallout cloud
  with gas masks and coughing, and the weapon card.

## 2026-12-04 — Tank Wars: floating void battlefields (Sky Island, Clouds, Tree Canopy)

**Branch:** `claude/funny-davinci-4zxuyy`

### What shipped

- **Platforms that really float.** Each column of a floating battlefield now
  has an underside (`underside[]`) as well as a top. Before, every platform
  was a pillar down to the bottom of the screen (Clouds only faded the
  pillar out, and the invisible part still stopped shells).
  - Shells fly under islands, clouds and leafy crowns (`solidAt()`, which the
    CPU's dry-run shots use too).
  - Enough blasts in one spot punch a hole clean through: the column turns
    into void and a tank standing there falls into the abyss. A standard
    shell takes about 4–7 hits through the thickest part, and fewer near
    the thin edges. A Mega Cannon Bomb goes through in one.
  - A blast from below takes a bite out of the underside without touching
    the top.
  - The abyss respawn now uses the nearest standing ground if the round-start
    spot was blasted away (`nearestGroundX`). Spawns prefer columns at least
    28 px thick.
- **Sky Island:** grassy earth islands that narrow into a jagged rocky point,
  with stalactites, grass tufts, dangling roots, rock seams, up to two
  waterfalls spilling into the void, far-off islands and haze. There are now
  3–4 islands with flatter tops, and any leftover width goes to the islands
  so there are no big empty margins.
- **Clouds:** cumulus clouds with puffy tops, round ends that thin to
  nothing, a lumpy underside, soft shading and highlights, and a cloud sea
  far below.
- **Tree Canopy:** leafy crowns with dappled leaves and a lumpy underside,
  on solid trunks (shells hit the trunk) with branches reaching up into the
  crown, a faint forest behind and gloom rising from the forest floor.

### Verified

- Contact sheets before and after, at 2 and 4 players, 3 maps per theme.
- In-page checks on each floating theme: open sky under a platform, solid
  inside it, punch-through, the −50 HP abyss fall, and the respawn landing on
  ground. Hills is still solid all the way down.
- CPU-vs-CPU matches (4 hard CPUs, and 2-player runs) on all three themes
  finish with no errors. 2-player matches open 0–52 void columns.
- The other seven battlefields render as before.

## 2026-11-30 — Shred Zeppelin: bigger art (outfits, landmarks, life, postcards, ghosts)

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #35)

### What shipped

- **Skier outfits for each level:** the design skier is recoloured and given
  an accessory:

  | Level | Outfit |
  |---|---|
  | Wilderness | beanie and green jacket |
  | Sand Dunes | sun hat |
  | Lava Mountain | silver heat suit and gold visor |
  | Clouds | propeller cap |
  | Stairway to Heaven | halo and white jacket |
  | Ice | striped scarf and earmuffs |
  | Bonus | party hat and pink jacket |
  | Zeppelin | aviator cap, brass goggles and a flowing scarf |

  The outfit also shows in the ice reflection and on the postcards.
- **Landmarks:** two per level.
  - One keeps watch about 260 px uphill of the golden snowflake, so
    explorers have something to spot. The other sits on the far side.
  - They are solid: hitting one costs +5 s. The snowflake's approach is
    still clear.
  - They animate: smoke from the cabin chimney, "z"s from the sleeping
    dragon, notes and a chord from the cherub choir, a waving captain, and a
    camel caravan pacing by the oasis.
- **Background life:**
  - snowfall on Snow Slopes
  - deer and fluttering butterflies in Wilderness
  - an aurora over Ice (CSS layer)
  - gumdrop rain and confetti bursts on pickups in the Bonus round
  - a deep lower cloud layer and distant airships on Clouds and the Zeppelin
  - spinning propellers and flapping pennants along the zeppelin hull
- **Postcards:** every intro card (levels and slalom) opens with a
  "Greetings from…" postcard. It shows the level's outfit, landmark,
  characters and a stamp, and scales to fit phones.
- **Ghost runs:**
  - Every run records the skier 10× a second.
  - A new best time (per level, or per slalom course) saves that run.
  - Next time, a see-through "Best" skier races alongside you, and the
    intro card says so.

### Verification

- 13 new checks pass:
  - all sprites render
  - every level has an outfit and two landmarks, one 200–330 px from the
    snowflake
  - snowflakes stay clear, and landmarks are solid
  - postcards appear on level and slalom intro cards
  - a ghost is saved on a best, loads next time and skis during the run
- How to play and intro cards still fit iPhone 13 (portrait and landscape)
  and iPhone SE. The landscape postcard is capped at 64 px.
- Slow-phone fps is unchanged (46–59).
- All earlier suites pass: 26 gameplay, 7 tap, 19 snowflake/reaction,
  14 level-select and 20 slalom checks.


## 2026-11-30 — Shred Zeppelin: more forgiving gates

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #34)

- Gates are drawn 60% wider than the art (`GATE_W` 1.6, was 1.33).
- A gate counts if **any part** of the skier passes between the poles: the
  centre within the pole line plus half the skier's width
  (`SKIER_HALF_W` 22). Touching a pole still never costs anything.
- **Slalom courses are built from mixed sections** (seeded per slope):
  - gentle slalom: swings of 60–110 px, 4–7 gates, about half the course
  - straighter runs with a slight weave: 20–45 px, 3–5 gates, about 30%
  - occasional wide swings: 190–240 px, 1–2 gates. Never two in a row, and
    at least two per course.
  - The course's centre line drifts slowly (±140 px), and gates are clamped
    inside the platform or hull.
- **Verification:**
  - Gate checks: well inside, on the pole and overlapping the opening all
    count. Fully outside doesn't. None of them penalize.
  - A steering bot using the real physics (hold left or right toward the
    next gate) cleared the Snow slalom 30/30.
  - All earlier suites pass.


## 2026-11-30 — Shred Zeppelin: Mega Run and Level Select

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #32)

### What shipped

- **Two ways to play on the title screen:**
  - **Mega Run** is the existing nine-level run. Its total time goes on the
    leaderboard.
  - **Level Select** plays any single level. Nothing is locked.
- The Full Throttle / Whole Lotta Lives choice applies to both. Its label
  now reads "When something catches you".
- **"Pick a slope" screen:**
  - nine tiles tinted with each level's ground colour
  - a character from each level as its icon
  - your best time on each level
- **Level Select results:** Try again / Next level / Levels.
  - It never enters the leaderboard.
  - The pause menu and the "caught" screen offer Levels instead of Quit.
  - "Run so far" is hidden.
- **Yeti rule in Level Select:** a level starts with the distance of the
  levels before it, so "the yeti shows up after 2,000 m" works the same as
  in a Mega Run.
- **Screen fitting:** phone screens re-fit after web fonts load. The title
  card was 2 px too tall on iPhone SE.

### Verification

- 14 new flow checks pass:
  - all 9 tiles are open
  - intro and results text
  - the yeti distance rule
  - best time shown on the tile
  - no leaderboard for single levels
  - Try again, Next, pause → Levels, Back
  - Mega Run unchanged
- The title, How to play and Pick a slope screens fit iPhone 13 (portrait and
  landscape) and iPhone SE.
- The 26 gameplay checks, 7 tap checks and the phone layout checks still
  pass.


## 2026-11-30 — Shred Zeppelin: tilt steering fixed at the root

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #31)

### Root cause

- Steering read the raw `deviceorientation` gamma angle. Gamma misbehaves
  as a phone nears upright: it races toward ±90° and flips sign just past
  vertical.
- So the same 5° turn of the phone steered:
  - 0.01 at a 40° hold
  - 0.21 at 60°
  - full lock at 85°
  - full lock the **wrong way** past 90°
- Near upright, even a 2° wiggle slammed to full lock. How glitchy it felt
  depended on how the player held the phone.

### What shipped

- **Steer from gravity:** steering comes from the direction of gravity in
  screen axes (built from beta and gamma, which cannot flip). It measures the
  true steering-wheel turn of the phone, blended with edge dip when the phone
  is nearly flat. Full lock is about a 15° turn, with a 3° dead zone.
  Landscape is handled through the screen angle.
- **Tuck lean:** measured from gravity too. It has hysteresis (on at −10°,
  off at −6°) so it no longer flickers.
- **Smoothing:** about 50 ms of smoothing on the tilt target.
- **Tap jolts:** taps (and the Jump and Trick buttons) freeze the tilt target
  for 140 ms, so the jolt of tapping doesn't swerve the skier.
- **Ice-slick spin:** it now ends facing your original heading, not wherever
  the spin stopped.

### Verification

- A simulated phone (hand pose → exact W3C sensor angles, including the
  real flip past upright) was fed into the game. Scripts are in the
  session scratchpad, not committed.
- Same 5° turn: before 0.01 → full lock → full lock reversed depending on
  hold; after 0.14–0.17 at every hold from 40° to 100°.
- End to end, before → after:

  | Scenario | Before | After |
  |---|---|---|
  | Hand tremor | 16 swerves | 0 |
  | Posture drifting past upright | swung full left/right | steady |
  | Tap jolts | 0.15 rad swerve | 0 |
  | Tuck threshold | 15 flickers in 3 s | 0 |
  | Ice spin | ends facing straight | keeps heading |

- At a 65° hold the response matches the old feel: a 15° turn gives full
  lock, a 10° turn gives 0.76 rad (was 0.98).
- 26 gameplay, 7 tap and phone-layout checks pass. **Not yet tested:** a
  real device.


## 2026-11-30 — Shred Zeppelin: tap to jump, tap again to trick, visible tuck

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #30)

### What shipped

- **Tap controls with tilt:** while tilt steers, tapping anywhere on the slope
  jumps, and tapping again in the air does a trick. It fires on touch-down,
  so there is no delay. With no tilt sensor, the screen halves still steer,
  so taps don't jump. The Jump and Trick buttons stay.
- **Tuck is visible:**
  - a blue "Tucked · fast" chip in the clock card
  - the Tuck button lights up, including when you tuck by leaning the phone
  - speed lines stream past the skier
  - Tuck itself is unchanged: hold the button or tip the top of the phone
    away from you by more than 10°.
- **How to play explains the phone controls:** tap to jump, tap again to
  trick, hold Tuck or lean forward. Level 1 says "Go! Tap anywhere to jump"
  when tilt is on.
- **The HUD fits narrow phones:** the clock card wraps its chips instead of
  running under the level card. On phones 360 px wide or narrower, the
  level card hides, because the clock card already shows the level.

### Verification

- 7 new phone checks pass: tap jumps without steering, a second tap in the
  air tricks (−1 s), the tuck chip and button react to leaning, and the
  halves still steer without tilt.
- The 26 gameplay checks pass. How to play still fits three phone sizes.
- There is no HUD overlap on iPhone 13, iPhone SE, Pixel 7 and landscape.


## 2026-11-30 — Shred Zeppelin: smooth steering again (performance fix)

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #29)

### What happened

- After #29 the user reported that tilt steering no longer felt smooth. No
  input or steering code had changed. The cause was frame rate: the new
  ground art cost fill time, and tilt turns a little each frame. On a
  simulated slower phone (6× CPU throttle, iPhone 13 viewport), Sand Dunes
  dropped from 60 to about 25 fps.
- Two things did not help:
  - Caching the ground into image tiles was slower: tile blits cost more than
    the shapes they replaced.
  - Batching draw calls barely helped. Profiling showed the JS draw time was
    only 1–3 ms per frame, so the cost was in pixel fill.

### What shipped

- **CSS light layer:** the screen-wide effects (dunes sunset tint, cloud and
  heaven light rays, heaven glow) moved from per-frame canvas fills to a CSS
  layer (`#fx`) that the browser composites.
- **Adaptive resolution:** while playing, if fps stays under about 48 for a
  second, the canvas renders at a slightly lower resolution (100% → 85% →
  72% → 60%, never below 1× device pixels). It steps back up after 6 seconds
  of steady 57+ fps.
- **Batched ground painters:** one fill or stroke per colour per frame.
  Sand ripples are lighter.

### Verification

- Simulated slow phone, fps by level after the fix compared with #27 (before
  the ground art):

  | Level | After | #27 |
  |---|---|---|
  | Snow Slopes | 57 | 58 |
  | Wilderness | 57 | 50 |
  | Sand Dunes | 58 | 60 |
  | Lava Mountain | 48 | 57 |
  | Clouds | 57 | 47 |
  | Stairway to Heaven | 59 | 43 |
  | Ice | 57 | 58 |
  | Bonus | 58 | 59 |
  | Zeppelin | 53 | 34 |

- 26 Playwright gameplay checks pass. The phone-fit screens are unchanged.


## 2026-11-29 — Shred Zeppelin: level art, downhill orientation, phone-fit screens

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #28)

### What shipped

- **Ground art per level.** The shared wavy ridges are replaced by a painter
  for each level, built from seeded cells so features stay put as you scroll.
  The levels stay wide.

  | Level | Ground |
  |---|---|
  | Snow Slopes | Moguls and twinkling glints (it keeps the artboard ridges) |
  | Wilderness | Green meadow with snow drifts, grass, flowers and a winding dirt trail; deep-snow and dirt patches slow you |
  | Sand Dunes | Dune crests, wind ripples, a sunset tint and blowing sand streaks |
  | Lava Mountain | Jagged basalt cracks with pulsing glow, and rising embers |
  | Clouds | Cloud lumps and sun rays |
  | Stairway to Heaven | Marble veins, gold glints and light rays |
  | Ice | A deep-blue frozen lake with cracks, shine streaks and fish under the ice; the skier is mirrored in it |
  | Bonus | Pink candy floss with sprinkles |

- **Things that have a direction now point downhill.**
  - All 9 ramps are seen from downhill, with the lip facing the camera and
    chevrons pointing down the slope.
  - Stairs drop toward you: the tread brightens to a gold edge, then a tall
    fluted riser, then a shadow on the step below.
  - Rolling balls spin around their own centre, with motion streaks trailing
    uphill.
  - Logs and barrels lie across the slope.
  - Trail and oasis signs point down the course.
- **How to play and level intro cards fit on one phone screen.**
  - A compact layout: a 4-column character grid (8 in landscape), tap a
    character to read what it does, a one-line rules summary, and touch or
    keyboard controls to match the device.
  - Each card shrinks to fit if it still overflows. This was checked on
    iPhone 13 portrait and landscape and iPhone SE.

### Verification

- The 26 Playwright gameplay checks pass with no console errors.
- How to play and intro cards no longer scroll on any of the three phone
  sizes. Before, How to play was about 4 screens tall in portrait.
- Screenshots of all 9 levels were reviewed.

### Notes for next time

- Still planned from the art pass: ambient life and obstacles that react to
  you, off-path landmarks with a hidden golden snowflake per level (worth
  −3 s), skier outfits per level, and postcard headers on the intro cards.


## 2026-11-29 — Shred Zeppelin: themed casts per level

**Branch:** `claude/admiring-goldberg-yjio7s` (restarted from `main` after #27)

### What shipped

- Every level now has its own full cast of obstacles. Each sprite keeps its
  gameplay role (hard, soft, bonus, ramp, weather, avoid), so the rules and
  feel are unchanged.

  | Level | Cast |
  |---|---|
  | Wilderness | oak and pine trees, stumps, trail signs, mud, rolling logs, raccoons, bear cubs, bouncy mushrooms, log ramps, fog |
  | Dunes | cacti, oasis signs, vultures, meerkats, baby tortoises, beach balls, dune jumps |
  | Lava | steam geysers, torch gates, fire bats, salamanders, baby dragons, s'mores |
  | Clouds | hailstones, kites, rainbow gates, drizzle clouds, puddles, puffballs, cloud sheep, lambs, balloons |
  | Heaven | marble blocks, golden harps, rose bushes, reflecting pools, rolling halos, doves, cherubs, baby angels, gold stars, glitter storms |
  | Ice | icicle flags, crystal gates, snowdrifts, ice balls, snowy owls, penguins, seal pups, snowmen |
  | Bonus | lollipops, candy-cane gates |
  | Zeppelin | bunting gates (oil-slick spin), cargo nets, open hatches, barrels, deckhands, stowaway kittens, life rings, steam clouds |

- About 60 new flat-style SVG sprites, drawn to the design canvas's
  conventions: 100-unit box, ground point at (50, 94), soft shadows. Gates keep
  their posts in the same place so the pass and clip checks still line up.
- Every level now has an "avoid" character with its own warning toast.
  Weather tint, gate-slick messages and crash toasts all use the level's own
  names.
- Each level's intro card has a "Meet the cast" strip showing its obstacles
  and their tags.

### Verification

- The existing 26 Playwright checks still pass.
- Every swapped sprite key has art.
- Intro cards and gameplay frames for all 9 levels were eyeballed. There were
  no console errors.


## 2026-11-29 — Shred Zeppelin (new game)

**Branch:** `claude/admiring-goldberg-yjio7s`

### What shipped

- `index_shred_zeppelin.html`: a new single-file downhill ski time trial built
  from the "Modern" direction of the *Blizzard Run* design canvas. The HUD
  glass cards, Fredoka/Inter type, colors and all 16 obstacle sprites are
  lifted from the `Modern` and `Meet the slope` artboards. The sprite SVGs are
  copied verbatim and rasterized once per size onto the canvas. The retro
  pixel artboards were not used.
- **Rules (decided with the user):**
  - Time based with no lives: soft obstacles add +1–2 s and slow you; hard
    obstacles add +5 s and stop you; the baby adds +8 s.
  - Gates, marshmallows and ramp tricks take time off.
  - Chasers end the run in **Full Throttle**, or cost +10 s in **Whole Lotta
    Lives** (the user named both modes).
- **Nine levels** from the user's list: Snow Slopes, Wilderness, Sand Dunes,
  Lava Mountain, Clouds, Stairway to Heaven, Ice, a Marshmallow Run bonus, and
  the zeppelin finale. Courses are seeded, so every run is the same and times
  compare. The yeti only appears once the run passes 2,000 m (design rule).
- **New art in the design's flat style** for the biomes: cactus, sandstone,
  tumbleweed, lava rock, dead tree, cloud tower, bird, marble column, ice
  spike, crate, sandbag, rigging, plus lava rivers, cloud gaps, stairs,
  airship hull and finish arches. Not reviewed by a designer yet.
- **Phones:** tilt-to-steer via `deviceorientation` (iOS permission is asked
  on Start), tilt back to tuck. Fallback: hold the left or right half of the
  screen, both halves to tuck.
- **`highscores.js`:**
  - New `HS.configure(slug, { lowerIsBetter, format: 'time' })` and
    `HS.formatScore`. Time boards rank fastest first; scores are stored as
    tenths of a second.
  - `showInitialsOverlay` takes an optional `title`.
  - Other boards behave exactly as before.
- **Landing page:** Shred Zeppelin is registered in `GAMES` with
  `scoreFormat: 'time'`, so its High Scores tab shows `m:ss.s`. README entry
  added.

### Verification

- 26 Playwright checks pass with no console errors:
  - steering, tuck speed, every penalty and bonus tier
  - jumping rocks and lava rivers; lava, gap and edge falls respawn
  - stair bump and rhythm boost
  - yeti 2,000 m gate; caught in each mode
  - pause freezes the clock; level-done card
  - tilt steering; victory, initials and time recorded
- iPhone 13 portrait and landscape: the HUD clears the skier (compact HUD on
  short screens), buttons are 40 px or larger, and touch-half steering works.
  Real tilt has not been tested on a device yet.
- Landing High Scores: time board sorts fastest first; Neon Breakout still
  sorts highest first.

### Notes for next time

- Tune level lengths and chaser speeds in playtesting. A full run (6,400 m) is about 8–9
  minutes of skiing. There's no level select or saved progress mid-run yet.
- Check tilt sensitivity and sign on real iOS and Android phones.


## 2026-07-23 → 2026-10-05 — Mobile pass, Maze scoring, Duel match modes

**Branch:** `claude/mobile-landing-shape-lock-pd03pw` (restarted from `main`
after each merge) · **PRs:** #22, #23, #24, #25 (all merged)

### Mobile: landing page + Shape Lock (#22, #23)

- **Landing page** (`index.html`): narrow-screen media query (names no longer
  wrap to 3 lines, ~8 games visible instead of ~4); the decorative joystick
  and A/B buttons now work (tap the stick's top/bottom half to move, A =
  select/back, B = toggle high scores).
- **Shape Lock** portrait layout: thin top strip (HOLD · score · 2 NEXT) and
  thin bottom strip (stage/lines/shapes · goal bar), so the board fills
  nearly the whole phone screen. Landscape/desktop and 2P are unchanged.
- **Pure-gesture touch controls** (an on-screen button deck was tried first,
  then removed at the user's request to give the board more room): tap =
  rotate, two-finger tap = rotate back, drag = move, slow drag down = soft
  drop, quick flick down = hard drop, swipe up = hold. Soft vs. hard drop is
  told apart by downward speed. A PAUSE pill appears in the HUD on touch
  devices.
- **High-score initials overlay** (`highscores.js`, shared by every
  single-player game) was keyboard-only, so phones couldn't enter initials.
  It now has tap ▲/▼ per letter and a DONE button, plus direct A–Z typing and
  Backspace. It also stops key propagation: pressing Enter in the overlay
  used to restart Shape Lock underneath it.

### Asteroids: Maze Edition scoring (#24)

Shipped the three open README items:
- Shot payouts with floating "+N" popups and a score pulse; values raised so
  they matter next to the level bonus (rock 100, crack wall 50, crack
  circle 75, tunnel plug 100, upgrade 250).
- Full-clear bonus: HUD `CRACKS x/y` counter; destroying every shootable
  obstacle doubles the level bonus.
- Time bonus: per-level **TIME LEFT TO BONUS** countdown (30 × cycle per
  second left). The budget is distance-based (course px ÷ 100 px/s) because
  the view height, and so the course length, depends on the device.
- **Tune in playtesting:** budgets run ~19–43s (laptop) / ~23–51s (phone);
  new scores outrank older leaderboard entries because payouts went up.

### Asteroids: Duel match modes (#25)

New MODE row in settings (saved in `ad_mode`). Per the user's call, a
knockout still wins instantly in every mode; objectives are a second way to
win.
- **Capture the Flag** (first to 3): flags on the beacons; enemy hits drop
  the flag (wall bumps don't, shields protect); 1.5s re-grab lock for the
  dropper (bug found by the test suite: carriers instantly re-grabbed);
  12s auto-return; carriers 15% slower; stand bumps free.
- **King of the Hill** (first to 30s): drifting mid-field hill, time only
  while alone in it.
- **Ring Race** (first to 7): numbered rings spawned in open space in the
  central band. Replaces the README's "time trial" idea, which Gauntlet
  already covers.
- Buzzer ties go to sudden death (next hit, or next whole objective unit).
  Settings spacing tightened so it still fits at 1280×720.
- Verified with a 28-check Playwright suite over the real update loop
  (Classic regression included). **Tune in playtesting:** the targets
  (3 / 30s / 7) and the carrier slowdown.

### Notes for next time

- Remaining backlog (README § Planned Enhancements): Galaga per-stage enemy
  themes, Tank Wars void-battlefield polish, Maze 2D themes (deliberately
  deferred), shared cross-device leaderboard (needs a backend such as
  Supabase).
- Not yet checked on a phone: the games other than the landing page,
  Shape Lock and the high-score overlay.
- Shape Lock is still missing from the README's game list (it stops at
  #10, Gauntlet).
- `next-session/` holds an old handoff for the landing page / high scores /
  initials overlay. All of it is built, so the folder can be archived.
- Testing tip: Maze runs as an ES module, so tests reach it only through
  `window.game` (take the `Bullet` class from a fired bullet's
  `constructor`; read the view size from the canvas style).


### Also on this branch: golden snowflakes and obstacles that react

- **Golden snowflakes:**
  - One per level, seeded so it's in the same place every run. It sits
    toward one side of the wide course (65–85% of the half-width), with
    obstacles cleared around it and kept out of lava rivers and cloud gaps.
  - It hovers, spins and sparkles. A soft gold glow at the screen edge hints
    when it's nearby but off screen.
  - Grabbing it, even mid-jump, takes −15 s. Found levels are saved in
    `sz_flakes`.
  - The intro card mentions it. Results show "Golden snowflake: Found! /
    Still hidden" and "Secrets found n / 9". Level Select has a
    "Secrets n / 9" pill and a snowflake badge on found levels.
- **Obstacles that react:**
  - Cloud sheep scatter (bleat).
  - Penguins flop and toboggan away (snow spray).
  - Balloons pop (−0.5 s, no bounce).
  - Kites tug as you pass.
  - Baby dragons hiccup smoke.
  - The stowaway kitten chases your tracks after you pass. It can't hit you
    while chasing.
  - Golden harps play a chord with floating notes.
  - Lava geysers rest, rumble, then erupt in a 3.6 s cycle, and only cost
    +1 s while erupting.
  - Thin ice cracks behind you on the Ice level.
- **Particles:** a small, capped particle system (puffs, sparks, notes,
  pops), plus crack decals that fade after 3 s.
- **Verification:**
  - 19 new checks pass: one fair snowflake per level, collecting on the
    ground and mid-jump, the edge hint, each reaction, and the results and
    Level Select displays.
  - All earlier suites pass.
  - Slow-phone fps is unchanged (48–60 by level).


### Also on this branch: wider gates, separate slicks, Slalom Challenge, clearer modes

- **Gates:**
  - Drawn a third wider (`GATE_W`).
  - Touching a pole never costs time or speed.
  - The −1 s bonus counts when the skier's centre passes between the poles,
    so most of the skier is through.
- **Slick patches** are separated from the gates and are now their own
  obstacle: ice slick, icy puddle, sand swirl, lava slick, rainbow puddle,
  cloud swirl, oil slick. They're placed with their own RNG, so the existing
  course layouts don't change. They spin you for 0.6 s with no time penalty,
  and there are none in the bonus round. They're tagged "Spin" in the cast.
- **Slalom Challenge:**
  - 30 alternating gates on any of the nine slopes, with themed scenery off
    the line and no chasers.
  - The next gate glows; cleared gates get a green tick and missed ones a red
    cross. A miss costs +3 s (`SLALOM_MISS`). Gates skipped during a tumble
    still count as missed.
  - The HUD shows "Gate n / 30". Results show the time, gates made and missed
    and the best per course (`sz_slalom_<n>`), with Try again or Courses.
  - It never enters the leaderboard. The bonus slope's 40 s timer doesn't
    apply.
- **Title screen:** three picture cards (Mega Run, Pick a Level, Slalom
  Challenge). The chaser setting is a small row labelled "If a chaser catches
  you (Mega Run and levels)". One picker screen serves both "Pick a slope"
  and "Pick a course".
- **Verification:** 19 new checks pass:
  - gate inside, on and outside the pole, with no penalty or slowdown
  - slicks separated and spinning, on every level but the bonus round
  - the slalom flow: clean gates, a miss, a tumble skip, results, the course
    best, no bonus timer, and Courses in the pause menu
  - the title and pickers fit three phones

  All earlier suites pass.

---

## 2026-07-16 — Asteroids: Gauntlet (new game)

**Branch:** `feat/asteroids-gauntlet`

New single-player, 20-level time-trial game `index_asteroids_gauntlet.html`,
built on the Duel engine.

- **Reuse:** ship physics, `Bullet`/`Rocket`, overheat + bazooka firing,
  powerups + `drawPowerupIcon`, obstacle geometry/collision
  (`resolveCircleRect/Circle/Tunnel`), particles and the `tone()`/`sfx` audio
  are all lifted from `index_asteroids_duel.html` (single-player: P2 stripped).
  Hull-3 damage model and touch drag-to-steer come from Maze; brick pattern
  masks (`. x X E S`, SMILEY/FORTRESS/DIAMOND) from Neon Breakout.
- **New systems:** per-level countdown + gold/silver/bronze medals (all derived
  from one `gold` par per level), 3 lives/run, an objective registry
  (beacons / breakables / gate / turrets / storm / bricks / finale), `Turret`
  (sweep/track/burst, telegraphed projectiles), `TargetBeacon`, `Gate`,
  cursed-pickup `storm` (REVERSE/STALL/DRAIN) with core collection, and a
  brick-grid adapter driven by ship bullets + bazooka AoE.
- **Scoring:** time-remaining ×10 + medal bonus + no-damage bonus → shared
  `highscores.js` board (slug `asteroids-gauntlet`). Per-level best
  time/medal persisted to `ag_medals` and shown as a start-screen medal case.
- **Registered** in the arcade `GAMES` array and README (#10).
- **Verified** in-browser (served over http): all 20 levels load and run
  error-free; firing→hit, hull-breach→fail→life-loss, time-out→fail,
  completion→scoring/medal-save, and the finale stage sequence all pass
  deterministic update-loop tests; brick/turret levels confirmed visually.
  Note: real-time-feel playtest and par tuning still pending — Chrome throttles
  the backgrounded automation tab (rAF), so live timing can't be exercised
  under automation. Pars ship on the loose side; tune with `?dev=1`.

---

## 2026-07-10 — Asteroids Jungle Aces: shield power-up + Snake food fix

**Branches:** `claude/jungle-aces-shields`, `claude/snake-food-fix`

Two small requested tweaks.

### Jungle Aces shield power-up (ported from Maze Edition)

- Added the `ShieldPickup` class and the ship's `shieldTimer` / `shielded`
  getter / bubble render, lifted from `index_asteroids_maze.html` and adapted
  to the wave-based Jungle Aces game (the maze spawns shields per level; here a
  timer drops one every ~16-26s, max one on screen).
- Collecting a pickup grants 5-10s of invulnerability; while shielded, flying
  into an asteroid/monkey smashes it (score, no life lost) instead of dying.
  Unshielded contact still costs a life. A cyan shield bubble, "SHIELD UP!"
  banner, and a bottom-left "◇ SHIELD Ns" readout show the state. The maze's
  other "power-up" (the permanent +1-hull ship upgrade) is tied to that game's
  hull system and tunnel-ring obstacles, so it wasn't applicable to the
  lives-based Jungle Aces.
- Verified with a 7-check Playwright suite (pickup spawn, collection → shield,
  shielded smash with no life loss, unshielded still costs a life, expiry, no
  errors).

### Snake Duel food fix

- `spawnFood` now insets pellets one cell from every edge so food never sits
  flush against the wall (confirmed over 2000 samples).

---

## 2026-07-10 — Neon Breakout (built from scratch to v1)

**Branch:** `claude/neon-breakout-game`

Second game from the concept-sheet round (Neon Breakout, following Snake Duel).
Single self-contained file, neon-glow aesthetic matching the arcade hub.

### What shipped

- **The game** (`index_neon_breakout.html`) — classic single-player brick
  breaker on a fixed 600×720 portrait field, letterboxed. Glowing bricks,
  a cyan paddle, a white ball with substepped circle-vs-AABB collision
  (axis-of-least-penetration reflection, no tunneling), and a paddle-angle
  bounce based on contact point.
- **Progression** — procedural levels that get taller and more gap-riddled
  each round; multi-hit bricks (up to 3 HP, brighter tint per HP) start
  appearing at higher levels; ball speed ramps per level. Score, 3 lives,
  and a persistent high score (`nb_highscore`).
- **Power-ups** — broken bricks may drop a falling capsule you catch with the
  paddle: WIDE paddle, MULTIBALL (splits every ball into three), SLOW ball,
  LASER (paddle fires bolts on Space/tap), and EXTRA LIFE. Timed effects
  expire; a legend is shown on the start screen.
- **Controls** — mouse or ←/→ (or A/D) to move; drag on touch; Space or
  tap to launch the ball and fire the laser. Start screen with a difficulty
  picker (Casual/Normal/Hard affecting ball speed, ramp, and drop rate);
  mute + difficulty persisted; Escape returns to the arcade. Neon shards on
  brick breaks and a small screen shake on losing a ball.
- **Integration** — new arcade cartridge (`BRICK BREAKER`, cyan/magenta),
  README entry.

### Verification

12-check Playwright suite (start screen, game start state, ball launch,
brick-break scoring over a short auto-rally, level-advance with tougher
bricks, multiball/extra-life/wide power-ups, last-ball-at-1-life game over +
high-score save, high-score and mute persistence across reload, and the mobile
layout) — all passing; start/play/mobile screens eyeballed.

---

## 2026-07-10 — Snake Duel: solo survival mode

**Branch:** `claude/snake-duel-game`

Follow-up on Snake Duel adding a single-player mode.

### What shipped

- **Solo survival** — a new MODE toggle (Duel / Solo) in setup. Solo is one
  snake, endless: grow by eating, don't crash. A persistent high score
  (`sd_highscore`, shown as BEST length) tracks how far you get.
- **Levels + obstacles** — every few pellets (4) you level up; each level
  scatters more obstacle blocks across the arena (crashing one is fatal) and
  nudges the speed up. Obstacles avoid spawning on the snake or right in front
  of the head, and a "LEVEL n" banner + jingle marks each promotion.
- **UX** — HUD switches to LEN / LEVEL / BEST in solo; arrow keys also steer
  the single snake (either hand); the setup hides the Player-2 and match-length
  rows in solo. Switching back to Duel clears obstacles cleanly.

### Verification

10-check Playwright suite (solo start state, eat-to-grow scoring, level-up
obstacle spawn, obstacle-crash game over, high-score save + persist + no
overwrite by a lower run, solo steering, and clean duel/solo switching) — all
passing, plus a re-run of the original 13-check duel suite for regressions.

---

## 2026-07-10 — Snake Duel (built from scratch to v1)

**Branch:** `claude/snake-duel-game`

New game picked from a concept-sheet mockup round (Snake Duel chosen; Neon
Breakout earmarked for later). Single self-contained file, green-CRT look that
pairs with Tank Wars.

### What shipped

- **The game** (`index_snake_duel.html`) — two snakes share a 30×20 grid
  arena. Grow by eating pellets; die on any collision with a wall, your own
  body, or the rival. Last snake alive wins the round; best-of-N match. Glowing
  green (P1) and magenta (P2) snakes with directional eyes, gold pellets, faint
  grid + scanline overlay.
- **Simultaneous-tick engine** — all snakes advance one cell per tick with
  buffered turns (no 180° reversal into your own neck); collisions resolve
  against the post-move board so head-to-head ties kill both (a draw replays the
  round), and a snake may safely follow into the cell a tail is vacating.
- **Controls** — desktop: P1 WASD, P2 arrow keys, Space to ready/pause. Mobile:
  multi-touch swipe, where each player swipes their half of the screen (split
  left/right in landscape, bottom/top in portrait; solo play steers P1 from
  anywhere). On-screen legend for each.
- **CPU snake** — greedy pathing toward the nearest pellet with collision
  avoidance; difficulty scales from sloppy (Easy) to a flood-fill open-space
  check that avoids boxing itself in (Hard).
- **Setup + options** — opponent (2-player or CPU Easy/Med/Hard), speed
  (Chill/Normal/Fast), walls (Solid or Wrap-around), and match length;
  config + mute persisted in localStorage. Escape returns to the arcade.
- **Integration** — new arcade cartridge (`2P GROW & TRAP`, green/magenta),
  README entry.

### Verification

13-check Playwright suite (scratchpad) driving the real page with a
deterministic single-tick hook: food growth + respawn, solid-wall death,
wrap-around, head-to-head double-KO draw, round scoring, 180°-reversal guard,
an unattended CPU snake surviving and growing, mute/config persistence across
reload, and the mobile swipe layout. All passing; setup/board/mobile eyeballed.

---

## 2026-07-10 — Tank Wars v2 (movement, shields, richer combat)

**Branch:** `claude/tank-wars-game`

Enhancement pass on Tank Wars from a playtest wishlist. Same self-contained
file, same green-CRT look.

### What shipped

- **Two-tier blasts** — every explosion now has a hard inner core (carves
  terrain + full damage) and a wider outer ring (no terrain damage, a lighter
  health hit), so near-misses graze. Blasts are slightly larger on easy
  battlefields and tighter on expert (`blastScale()`).
- **Shrapnel bomb** — a new power-up that bursts into a fan of ~7 fragment
  shells raining down in different directions, each with its own small blast.
- **More power-ups to start** — the roster is now Twin/Triple/Big/Digger/
  Shrapnel, and each player is granted two distinct ones at round start.
- **Tank movement** — drive left/right during your aiming turn on a per-round
  energy budget worth ~one screen width of flat ground; steep uphill climbs
  cost extra (never impossible), and when the treads run out you stop. An
  orange fuel bar rides above the active tank.
- **One-per-round shield** — raise a shield that absorbs the next hit entirely
  then pops; can't be re-raised until next round. Drawn as a pulsing bubble.
- **360° aiming** — the turret rotates a full circle (wrap, no clamp), so you
  can point straight down and deliberately blow a pit under yourself; shells
  now spawn from the muzzle tip so near-horizontal shots clear the hull.
- **Last-shot marker** — the power meter shows a dashed marker at the current
  player's previous shot strength for reference.
- **Controls** — desktop: arrows aim, ↑↓ fine, A/D drive, S shield, Space
  hold-to-fire, 1-6 weapons (with an on-screen key legend). Mobile: a
  redesigned two-row pad — AIM ◀▶, DRIVE ◀▶ (orange), SHIELD, and a big HOLD
  TO FIRE — plus the existing weapon chips. New sfx for driving and shields.
- Power-up illustrations on click were deliberately deferred to v3.

### Verification

15-check Playwright suite (scratchpad) on top of the original 21: shrapnel
fragment burst, two-tier damage, easy-vs-expert blast width, shield absorb +
one-use guard, driving/energy drain + exhaustion, 360 straight-down dig, the
last-shot marker, and the six-button mobile layout — all passing, with the
full v1 suite re-run to guard against regressions.

---

## 2026-07-10 — Tank Wars (built from scratch to v1)

**Branch:** `claude/tank-wars-game`

Built the last arcade cartridge — a turn-based artillery duel — from concept to
shipped v1. One self-contained file in the house style (inline CSS/JS, single
canvas + rAF, Press Start 2P, no assets).

### What shipped

- **The game** (`index_tank_wars.html`, ~1490 lines) — Scorched-Earth-style
  artillery for **2-4 players**, any mix of hotseat humans and CPU opponents.
  Rendered in a **monochrome green-phosphor CRT** look (chosen over the pixel-
  sprite style deliberately to keep it retro and light): dithered terrain mass
  with a bright heightline, silhouette tanks distinguished by fill pattern
  (solid/stripes/checker/dots), line-drawn UI, and a CSS scanline overlay.
- **Core loop** — set turret angle (arrows / on-screen ◀▶), **hold to charge**
  a power meter that ping-pongs at max, release to fire. Shells fly under
  gravity + **wind** (per-turn, HUD meter), collide with a destructible column-
  heightmap that **craters** on impact; tanks fall and take fall damage, and
  the Sky Island theme's void is lethal. Last tank standing wins the round;
  best-of-N match with a fresh battlefield each round.
- **Four battlefields by difficulty** — Hills (easy) → Mountains → Canyon
  (gorge to arc over) → Sky Island (separate floating plateaus, void kills),
  plus Random. Midpoint-displacement generator with per-theme post-passes.
- **Weapons + power-up economy** — standard SHELL (infinite; the only shot that
  earns a perfect-shot bonus) plus TWIN TURRET (2 shells), TRIPLE SHOT, BIG
  BLAST and DIGGER. Power-ups arrive three ways: one granted per player each
  round, a bonus for a direct standard-shell hit on an enemy ("PERFECT SHOT!"),
  and crates scattered ≥90px from tanks that arm whoever's blast cracks them
  open. Per-player inventory chip row, keys 1-5 or tap.
- **CPU AI** — closed-form ballistic guess refined by silent trajectory
  simulation (which includes wind), with difficulty-scaled aim noise (Easy
  loose → Hard tight) and a paced turret sweep + charge so its turns read
  clearly. Simple weapon heuristic.
- **Setup screen** — CRT menu: player count, per-slot HUMAN/CPU·EASY/MED/HARD,
  battlefield, match length; config + mute persisted in localStorage. Full
  keyboard + mobile-button control, Escape back to the arcade.
- **Integration** — hub cartridge flipped from coming-soon to live
  (`ARTILLERY DUEL 2-4P`), README entry with direct link.

### Verification

21-check Playwright suite (scratchpad) driving the real page: terrain carve,
hold-charge fire, wind deflection (both directions), perfect-shot award,
crate pickup, twin-turret double shell, a CPU taking its turn unassisted,
round→match flow with score + modal, 3-player skip-dead turn order, mute/
config persistence across reload, and portrait/landscape mobile layouts. All
passing; all four terrain themes + setup + match-end screens eyeballed.

Two real bugs fixed during verification: the CPU's dry-run trajectory used a
coarser timestep than real flight (so "solved" shots drifted and missed) —
now matched to the flight substep and given the same self-tank grace period;
and crates were only collectible by a pixel-perfect fly-through, now also
cracked open by any blast landing within the explosion's splash radius.

---

## 2026-07-10 — Candy Checkers v2 (customization + optional captures)

**Branch:** `claude/candy-checkers-game-clm7jp`

Second pass on Candy Checkers, from a playtest wishlist. Same single
self-contained file.

### What shipped

- **Optional captures** — the forced-jump rule is gone. Every slide and jump
  is legal; you're never compelled into a move. After a jump you *may* keep
  chaining with the same piece or stop via a new pulsing **END TURN ✓** button
  (multi-jumps are fully player-driven now). Crowning still ends the turn.
  Move-hints reworked to match: with nothing selected, pieces that *can*
  capture get a soft flag (a suggestion, not an order); capture destinations
  are marked with a bolder ring than plain moves.
- **Candy shop** — the pre-game screen is now a shop: each player picks a candy
  off a wooden shelf of jars (gumdrop, twist, peppermint, jawbreaker, lollipop)
  and a flavor color, with a live preview. The opponent's chosen color is
  greyed out so the two sides always stay distinct. Reachable any time via a
  SHOP button and the win modal's "NEW CANDIES".
- **Pixel-art pieces** — candies are now drawn as cached pixel-art sprites
  (16px offscreen, nearest-neighbor upscaled) in the Galaga/Asteroids 2D
  aesthetic, recolored per player from the chosen color; kings wear a pixel
  crown with a soft gold glow.
- **Drag controls** — pieces can be dragged (pointer capture, ghost under the
  cursor, snap-back on illegal drop) in addition to the existing tap-to-select
  / tap-to-move, on desktop and mobile.
- **King-kill bonus sound** — capturing a king adds a fat descending jingle on
  top of the crunch, plus extra gold particles.

### Follow-up (same day): glossy-toon art pass

Mocked up four piece-art directions (current baseline, HD 24px remaster,
glossy toon, new candy shapes) as a side-by-side sprite sheet; owner picked
**glossy toon**. All five candies redrawn at 24px as filled silhouettes with a
thick dark outline, flat color, one bottom shadow crescent and a big bubble
gloss (gumdrop got a real dome shape, twist real wrapper points + stripes,
peppermint/lollipop curved swirls, jawbreaker layered rings). Same sprite
pipeline, full 21-check suite still green.

### Verification

21-check Playwright suite (scratchpad) driving the real page: shop distinct-
color guard, style application, optional-capture legality (bystanders
selectable, jumps not forced), END-TURN early stop vs. chain continuation,
crowning-ends-chain, king-capture into tray, drag-to-move and illegal-drop
snap-back, win + modal buttons, per-player pref persistence across reload, and
portrait/landscape layout. All passing; sprites/shop/kings eyeballed.

---

## 2026-07-10 — Candy Checkers (built from scratch to v1)

**Branch:** `claude/candy-checkers-game-clm7jp`

Built the Candy Checkers cartridge from concept to shipped v1 in one session,
flipping the hub's coming-soon placeholder to a live game.

### What shipped

- **The game** (`index_candy_checkers.html`) — Two-player pass-and-play
  American checkers, one self-contained file in the house style (inline
  CSS/JS, single canvas + rAF, Press Start 2P, no assets). Pink gumdrops vs
  gold wrapped candies on a chocolate/cream board; kings are slowly spinning
  peppermint swirls with a little crown.
- **Rules enforced in full** — forced captures (if you can jump you must),
  mandatory multi-jump chains with locked selection (taps elsewhere are inert
  mid-chain), crowning ends the turn even mid-chain, win on zero legal moves
  (covers elimination and blockade in one check). No draw rule on purpose —
  hotseat players use RESET.
- **Per-player extras** — each player has their own HINTS toggle (movable
  pieces pulse, destinations glow; chain continuations glow regardless since
  they're rule-critical); captured candies pile into trays (top/bottom in
  portrait, sides in landscape); WebAudio-generated bleeps/crunches/fanfares
  with a persisted mute. Prefs live in localStorage.
- **Integration** — hub cartridge flipped from coming-soon to live
  (`2P SUGAR STRATEGY`), README entry with direct link.

### Verification

22-check Playwright suite (scratchpad, not committed) drove the real page:
forced-capture filtering, chain lock, crowning-ends-chain, backward king
capture, both win paths, per-player hint + mute persistence across reload,
and portrait/landscape layout (side trays fixed a 23px-cell squeeze in
phone landscape). All passing; screenshots eyeballed.

---

## 2026-07-09 — Asteroids: Maze Edition (built from scratch to v1)

**Branch:** `claude/asteroids-maze-game-ovvr59` (merged into `main` throughout)

Built a brand-new game from a concept brief, then iterated through several
rounds of playtest feedback in the same session.

### What shipped

1. **Concept → levels 1–2** (`86abf6c`) — New game reusing the Jungle Aces
   flight mechanics, reframed as a vertical maze course: fly from a START pad
   up to a FINISH gate, bouncing off oscillating purple walls, shooting
   through cracked orange ones, dodging drifting rocks. 5-level cycle
   scaffolding (loops back to level 1, faster/harder, each pass). Wired into
   the arcade's "Asteroids: Maze Edition" cartridge (was coming-soon).
2. **Roadmap capture** (`b971b20`) — Logged playtest ideas: more/longer
   levels, per-life hull damage, shield power-ups, smarter asteroids, new wall
   shapes, more 2D themes.
3. **Big feature batch** (`7dae862`) — Built out everything from the roadmap
   except themes: per-life hull damage (3 wall hits, HUD pips), randomized
   5–10s shield power-ups, telegraphed any-angle asteroid approaches (edge
   arrows), L/T/mini-maze wall shapes, levels 3–5 (full 5-level cycle), much
   longer courses.
   - *Note:* this commit's first GitHub Pages deploy failed (transient
     timeout); required a re-trigger and eventually an empty redeploy commit
     (`93d4f68`) to force a clean build.
4. **Circular obstacles + levels 6–7** (`bf66594`) — New circular obstacle
   type (bounce physics, some shootable), levels 6 "ASTEROID BELT" and 7
   "EVENT HORIZON", extending the cycle to 7 levels.
5. **More feedback captured** (`0ba7878`) — Bonus points for shooting
   asteroids/cracks (with obvious feedback), full-clear double bonus, a
   speed/time bonus, renaming "planetoids" → "space obstacles".
6. **Shield placement fix** (`6a3d102`) — The shield-spawn code's comment
   claimed a bias toward the finish, but it was never actually implemented
   (pure uniform random). Replaced with a real, verified bias toward the
   front half of each level.
7. **Tunnel-ring obstacles + ship upgrades** (`cb2b65b`) — Replaced the old
   fully-destructible crack-circle mechanic with a ring that's permanently
   indestructible except for one shootable orange arc (the tunnel). Shoot it
   open, fly into the hollow center, and collect a permanent ship upgrade:
   +1 max hull, +30% ship size, gold hull trim. Swapped into levels 6 & 7.
   Also renamed "planetoids" → "space obstacles" throughout.

### Still open (see README § Planned Enhancements)

- Bonus points for shooting (with obvious floating "+N" feedback)
- Full-clear double bonus
- Speed/time bonus with a "TIME LEFT TO BONUS" HUD readout
- More 2D themes (per-level/per-cycle visual variety) — intentionally
  deferred, current aesthetic kept as-is per explicit request

### State at end of session

Live at https://zack0liver.github.io/games/index_asteroids_maze.html — 7
levels, cycling with escalating difficulty. All work merged to `main` and
deployed (each deploy verified via the GitHub Actions Pages workflow, not
just the git push, after the one deploy failure above).
