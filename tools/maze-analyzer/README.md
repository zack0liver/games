# Maze level analyzer

Dev tool for **Asteroids: Maze Edition**. The game never loads it, so it has
no effect on performance. Run it by hand after changing `LEVELS` in
`index_asteroids_maze.html`:

```
node tools/maze-analyzer/analyze.js            # all levels (~1 min)
node tools/maze-analyzer/analyze.js 5 --where  # one level, plus where it's tightest
```

For each level, at laptop (843px), phone (360px) and narrow (300px) widths,
it reports:

- **widest route**: how roomy the best START→FINISH path is at its tightest
  point (px from the ship's center to the nearest obstacle). It's measured with
  cracks left in place (`no-shoot`) and shot away (`shoot`), sampled at 24
  moments because walls and rocks drift. The route works if this is above the
  ship's radius: 11px, or 14.3px after the upgrade.
- **open %**: how often the upgraded ship can get through at all. Under 100%
  means a moving gate or door closes the route part of the time.
- **emptiest**: the longest stretch of course with no obstacles, in screens.
- **shootables**: what a FULL CLEAR needs.
- **overlaps**: obstacles that touch at rest, counting how far they drift.

It is a static check. It ignores momentum, the drifting rocks you dodge, and
timing, so it tells you whether a route exists and how roomy it is, not how
hard the level feels. Playtest for that.

The geometry is copied from the game (`wallCells`, `blockRect`,
`circleGeom`, `tunnelGeom`, `WALL_H`, ship radius). If those change, update
`analyze.js` to match.
