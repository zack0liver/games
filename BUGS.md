# Zack's Arcade — Bugs

Only things that are **broken or not working as intended**. Ideas, new features, polish and design changes go in README.md under "Planned Enhancements".

## How to log a bug

Add it under **Open** with the next number:

```
### BUG-00N: Short description
- **Found:** YYYY-MM-DD
- **What happens:** what goes wrong
- **Expected:** what should happen instead
- **Steps:** how to make it happen (skip if obvious)
- **Where:** browser and device, only if known or it matters (e.g. Safari on iPhone, Chrome on desktop)
- **Notes:** suspected cause, what's been tried (optional)
```

When it's fixed, move it to **Fixed** and add a `**Fixed:**` line with the date and what changed.

## Open

_None._

## Fixed

### BUG-010: Arcade menu's game list shows white scrollbars, including a sideways one
- **Found:** 2026-12-30
- **What happens:** in desktop browsers that always show scrollbars, the game list has a wide white bar down the side and another along the bottom. The selected game's highlight is also cut off at both ends.
- **Expected:** no sideways scrolling, and a scrollbar that matches the green screen.
- **Where:** landing page in desktop Chrome.
- **Notes:** each row had a -10px side margin, so rows were wider than the list. Headless Chrome hides scrollbars, so automated screenshots missed it.
- **Fixed:** 2026-12-30. The list now has the side margin instead of its rows, and the game list and high score tabs use a thin green scrollbar. Row positions are unchanged.

### BUG-009: Last Floe Standing's floe preview shows a strip of shore under the score bar
- **Found:** 2026-12-29
- **What happens:** when a floe starts and the camera is pulled back, a thin strip of the far shore shows under the score bar and cuts through the igloo's "Needs 3 more chicks" label.
- **Expected:** open sea around the whole floe.
- **Fixed:** 2026-12-29. The shore stays behind the score bar during the preview, and the label waits until play starts (the banner already says how many chicks are needed).

### BUG-008: Last Floe Standing lags when a lot is happening
- **Found:** 2026-12-29
- **What happens:** the game stutters on a phone when cracks, orcas, slides and a long line of penguins are on screen together.
- **Expected:** it stays smooth.
- **Notes:** every frame redrew all ~150 visible ice plates (outlines, cracks, ripples, texture) and every penguin from scratch.
- **Fixed:** 2026-12-29. The floe is painted once and only changed plates are touched up; penguins, orcas, the igloo and pop-up text are painted once per pose and reused. Same busy scene in Chromium with no graphics chip: 15 to 41 frames per second in block print, 14 to 36 in felt, 15 to 34 in stained glass. Not yet checked on a real phone.

### BUG-007: Last Floe Standing's new leader stops dead and flickers
- **Found:** 2026-12-29
- **What happens:** when the leader falls in, the next chick stops, drops out of any hop, flickers, and the broken ice under it instantly comes back.
- **Expected:** the next chick takes over smoothly.
- **Fixed:** 2026-12-29. It keeps its pace and finishes its hop, the scarf flies across to it, and over water it springs to the nearest sound ice.

### BUG-006: Tapping the arcade joystick on a phone can launch a random game
- **Found:** 2026-12-29
- **What happens:** with the page scrolled down to the joystick, a tap jumps the page back up and opens whichever game ends up under your thumb.
- **Expected:** the joystick only moves the selection.
- **Where:** landing page at iPhone 13 size (390 × 760), seen in Playwright's phone emulation; not yet checked on a real phone.
- **Notes:** each move called `scrollIntoView` on the selected row, which scrolls the whole page as well as the list, so the tap's click landed on a game row.
- **Fixed:** 2026-12-29. Joystick moves now scroll only the game list. Arrow keys still scroll the page when the window is short. Same test: the page stays put and no game opens.

### BUG-005: Hedgehog Havoc jetpack gets stuck on after landing on a ledge
- **Found:** 2026-12-15
- **What happens:** landing the jetpack on the ship deck, a ledge or a slope with fuel left keeps the hedgehog "flying" forever: you can't walk, jump or fire for the rest of the turn.
- **Expected:** the jetpack switches off when you touch down so you can fire.
- **Notes:** the normal landing check skips the hedgehog that's on the jetpack, so it only turned off on flat ground or when the fuel ran out.
- **Fixed:** 2026-12-15. The jetpack now turns off when you settle on any surface, or after you stop thrusting and come to rest, and pressing JUMP switches it off by hand. Firing works right after.

### BUG-004: Asteroids Maze shield pickups can spawn inside obstacles
- **Found:** 2026-12-12
- **What happens:** a shield ◇ sometimes spawns inside or touching a block, space obstacle or tunnel ring, where it can't be reached (19 of 520 spawns across levels 3–7 in a test run).
- **Expected:** every shield lands in open space.
- **Notes:** spawning only avoided wall rows, not blocks, circles or rings.
- **Fixed:** 2026-12-12 — spawn now also rejects spots within 30px of any block, circle or ring (allowing for their drift). Same test: 0 of 520.

### BUG-003: Asteroids Maze ship can slip past sliding walls along the screen edge
- **Found:** 2026-12-12
- **What happens:** when a wall whose end is solid slides sideways, it pulls away from the screen edge and opens a gap of up to ~60px on wide screens, so the ship can hug the edge and fly past a wall that should block it (including level 2's "shoot to get through" wall).
- **Expected:** a solid end of a wall always meets the screen edge.
- **Where:** laptop/desktop widths (on phones the sliver is narrower than the ship).
- **Fixed:** 2026-12-12 — wall cells (and edge-anchored sliding blocks) that touch a screen edge are stretched past it by their full swing. Browser test: hugging the left edge got past level 2's first wall before the fix, and can't after.

### BUG-002: Tank Wars weapon row runs off the screen on phones
- **Found:** 2026-12-08
- **What happens:** on a phone in portrait, the weapon row is wider than the screen, so the first (1 SHL) and last (9 HSK) buttons are cut off at the edges.
- **Expected:** every weapon button fits on screen, or the row wraps or scrolls.
- **Where:** iPhone 13 size (390 px wide), seen in Playwright's phone emulation; not yet checked on a real phone.
- **Notes:** the row was centered with `left: 50%` + `translateX(-50%)`, which lets an absolutely positioned box take at most half the screen's width. The buttons squeezed down until they couldn't shrink any further and then ran off both edges. That squeeze is also why the labels stacked on three lines.
- **Fixed:** 2026-12-08 — the row now spans the play area (`left/right: 32px`), centers its buttons and wraps onto a second line when needed. Labels stack on purpose (`width: min-content`), so desktop looks the same as before. Checked at iPhone 13, 360 px Android, iPhone landscape, iPad Mini and desktop sizes: all buttons on screen at their original size, and taps still work (including on the second row).

### BUG-001: Tank Wars award banners vanish instantly
- **Found:** 2026-12-08
- **What happens:** "PERFECT SHOT!", "FOUND <weapon>" (crate) and "FELL INTO THE ABYSS!" banners are replaced the same frame by the next player's "— YOUR TURN" banner, so nobody sees them.
- **Expected:** the award message stays up long enough to read.
- **Notes:** awards are processed and the turn advances in the same frame (`setPhase('awarding')` → `processTurnEnd()`), and both call `showBanner`.
- **Fixed:** 2026-12-08 — important banners are marked `hold`; the "YOUR TURN" banner now waits behind them (`queueBanner`). Several awards from one shot are joined into one banner.
