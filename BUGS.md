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
