#!/usr/bin/env node
// Asteroids: Maze Edition — level analyzer (dev tool, not loaded by the game).
//
// Reads LEVELS straight out of index_asteroids_maze.html and, for each level
// at three screen sizes, reports:
//   - widest route: the clearance (px) of the roomiest START→FINISH path,
//     with cracks left solid ("no-shoot") and shot away ("shoot"). A route
//     works if clearance > ship radius (11px, 14.3px when upgraded).
//   - open %: share of sampled moments the upgraded ship can get through
//     (moving walls/doors close routes part of the time).
//   - emptiest: longest stretch of course with no obstacle, in screens.
//   - shootables: cracked walls/blocks/circles + tunnel plugs (full clear).
//   - overlaps: obstacles that touch at rest (including their drift).
//
// It is a static check: it ignores momentum, rocks and timing, so it says
// whether a route exists and how roomy it is, not how hard it feels.
//
// Usage:  node tools/maze-analyzer/analyze.js [levelNumber] [--where]
//   levelNumber  only analyze that level (1-based)
//   --where      also print where the tightest squeeze is (x,y as fractions)

const fs = require('fs');
const path = require('path');

const GAME = path.join(__dirname, '..', '..', 'index_asteroids_maze.html');
const src = fs.readFileSync(GAME, 'utf8');
const match = src.match(/const LEVELS = (\[[\s\S]*?\n    \]);/);
if (!match) { console.error('Could not find LEVELS in', GAME); process.exit(1); }
const PI = Math.PI; // used inside the level data
const LEVELS = eval(match[1]);

// Must match the game's constants and geometry (wallCells / blockRect /
// circleGeom / tunnelGeom) — update here if those change.
const WALL_H = 16;
const SHIP_R = 11, UPGRADED_R = 14.3;
const VIEWS = { laptop: [843, 690], phone: [360, 640], narrow: [300, 560] };
const GRID = 5;                                          // px per grid cell
const TIMES = [...Array(24).keys()].map(i => i * 0.55);  // seconds sampled

const args = process.argv.slice(2);
const only = args.find(a => /^\d+$/.test(a));
const showWhere = args.includes('--where');

function drift(o, W, H, t) {
  if (!o.osc) return [0, 0];
  const span = o.osc.axis === 'y' ? H : W;
  const v = o.osc.amp * span * Math.sin(t * o.osc.speed + o.osc.phase);
  return o.osc.axis === 'y' ? [0, v] : [v, 0];
}

function geometry(L, W, H, t, shoot) {
  const worldH = H * L.screens;
  const rects = [], circles = [], rings = [];
  for (const w of L.walls) {
    const yc = w.yFrac * worldH;
    const [off] = drift(w, W, H, t);
    const swing = w.osc ? w.osc.amp * W + 2 : 0, last = w.cells.length - 1;
    let xf = 0;
    w.cells.forEach((c, i) => {
      if (c.type !== 'gap' && !(shoot && c.type === 'crack')) {
        let x = xf * W + off, ww = c.w * W;
        if (i === 0) { x -= swing; ww += swing; }     // edge cells overhang
        if (i === last) ww += swing;
        rects.push({ x, y: yc - WALL_H / 2, w: ww, h: WALL_H });
      }
      xf += c.w;
    });
  }
  for (const b of L.blocks || []) {
    if (shoot && b.type === 'crack') continue;
    const [dx, dy] = drift(b, W, H, t);
    let x = b.xFrac * W + dx, bw = b.wFrac * W;
    if (b.osc && b.osc.axis !== 'y') {
      const sw = b.osc.amp * W + 2;
      if (b.xFrac <= 0.001) { x -= sw; bw += sw; }
      if (b.xFrac + b.wFrac >= 0.999) bw += sw;
    }
    rects.push({ x, y: b.yFrac * worldH + dy, w: bw, h: b.hFrac * H });
  }
  for (const c of L.circles || []) {
    if (shoot && c.type === 'crack') continue;
    const [dx, dy] = drift(c, W, H, t);
    circles.push({ x: c.xFrac * W + dx, y: c.yFrac * worldH + dy, r: c.rFrac * W });
  }
  for (const r of L.tunnels || []) {
    const [dx, dy] = drift(r, W, H, t);
    rings.push({ x: r.xFrac * W + dx, y: r.yFrac * worldH + dy, ro: r.outerRFrac * W, ri: r.innerRFrac * W });
  }
  return { worldH, rects, circles, rings };
}

function clearance(g, W, x, y) {
  let d = Math.min(x, W - x); // the ship is clamped to the screen
  for (const r of g.rects) {
    d = Math.min(d, Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)));
  }
  for (const c of g.circles) d = Math.min(d, Math.hypot(x - c.x, y - c.y) - c.r);
  for (const r of g.rings) { // ring treated as solid all round (plug shut)
    const q = Math.hypot(x - r.x, y - r.y);
    d = Math.min(d, q > r.ro ? q - r.ro : q < r.ri ? r.ri - q : 0);
  }
  return d;
}

// Widest route = max over paths of the path's minimum clearance. Add grid
// cells from roomiest to tightest (union-find) until START joins FINISH.
function widestRoute(L, W, H, t, shoot) {
  const g = geometry(L, W, H, t, shoot);
  const cols = Math.floor(W / GRID), rows = Math.floor(g.worldH / GRID), n = cols * rows;
  const cl = new Float32Array(n);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    cl[r * cols + c] = clearance(g, W, (c + 0.5) * GRID, (r + 0.5) * GRID);
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => cl[b] - cl[a]);
  const parent = new Int32Array(n + 2).fill(-1);
  const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
  const START = n, FINISH = n + 1;
  parent[START] = START; parent[FINISH] = FINISH;
  const startRow = Math.floor((g.worldH - 60) / GRID), startCol = Math.floor(cols / 2);
  const finishRow = Math.floor(Math.max(50, H * 0.13) / GRID);
  for (const i of order) {
    parent[i] = i;
    const r = Math.floor(i / cols), c = i % cols;
    if (c > 0 && parent[i - 1] !== -1) join(i, i - 1);
    if (c < cols - 1 && parent[i + 1] !== -1) join(i, i + 1);
    if (r > 0 && parent[i - cols] !== -1) join(i, i - cols);
    if (r < rows - 1 && parent[i + cols] !== -1) join(i, i + cols);
    if (Math.abs(r - startRow) <= 1 && Math.abs(c - startCol) <= 2) join(i, START);
    if (r <= finishRow) join(i, FINISH);
    if (find(START) === find(FINISH)) {
      return { clearance: cl[i], where: [((c + 0.5) * GRID / W).toFixed(2), ((r + 0.5) * GRID / g.worldH).toFixed(2)] };
    }
  }
  return { clearance: 0, where: null };
}

function emptiest(L) {
  const spans = [];
  for (const w of L.walls) spans.push([w.yFrac, w.yFrac]);
  for (const b of L.blocks || []) spans.push([b.yFrac, b.yFrac + b.hFrac / L.screens]);
  for (const c of L.circles || []) spans.push([c.yFrac, c.yFrac]);
  for (const r of L.tunnels || []) spans.push([r.yFrac, r.yFrac]);
  spans.sort((a, b) => a[0] - b[0]);
  let best = 0, at = 0, prev = 0.02;
  for (const [a, b] of spans) { if (a - prev > best) { best = a - prev; at = prev; } prev = Math.max(prev, b); }
  if (0.98 - prev > best) { best = 0.98 - prev; at = prev; }
  return `${(best * L.screens).toFixed(2)} screens from y=${at.toFixed(2)}`;
}

function shootables(L) {
  return L.walls.reduce((n, w) => n + w.cells.filter(c => c.type === 'crack').length, 0)
    + (L.blocks || []).filter(b => b.type === 'crack').length
    + (L.circles || []).filter(c => c.type === 'crack').length
    + (L.tunnels || []).length;
}

function overlaps(L, W, H) {
  const worldH = H * L.screens, out = [];
  const reach = o => (o.osc ? o.osc.amp * (o.osc.axis === 'y' ? H : W) : 0);
  const bodies = (L.circles || []).map(c => ({ x: c.xFrac * W, y: c.yFrac * worldH, r: c.rFrac * W + reach(c), name: `circle(${c.xFrac},${c.yFrac})` }))
    .concat((L.tunnels || []).map(t => ({ x: t.xFrac * W, y: t.yFrac * worldH, r: t.outerRFrac * W + reach(t), name: `tunnel(${t.xFrac},${t.yFrac})` })));
  for (let a = 0; a < bodies.length; a++) for (let b = a + 1; b < bodies.length; b++) {
    if (Math.hypot(bodies[a].x - bodies[b].x, bodies[a].y - bodies[b].y) < bodies[a].r + bodies[b].r) out.push(`${bodies[a].name} ~ ${bodies[b].name}`);
  }
  for (const c of bodies) {
    for (const w of L.walls) if (Math.abs(w.yFrac * worldH - c.y) < c.r + WALL_H / 2) out.push(`${c.name} ~ wall(${w.yFrac})`);
    for (const b of L.blocks || []) {
      const bx = b.xFrac * W, by = b.yFrac * worldH;
      if (Math.hypot(Math.max(bx - c.x, 0, c.x - bx - b.wFrac * W), Math.max(by - c.y, 0, c.y - by - b.hFrac * H)) < c.r) out.push(`${c.name} ~ block(${b.xFrac},${b.yFrac})`);
    }
  }
  return out;
}

const pct = a => `${Math.round(a.filter(v => v > UPGRADED_R + 4).length / a.length * 100)}%`;
const range = a => `${Math.round(Math.min(...a))}-${Math.round(Math.max(...a))}`;

LEVELS.forEach((L, li) => {
  if (only && +only !== li + 1) return;
  console.log(`\nL${li + 1} ${L.name}  (${L.screens} screens, ${L.enemies.length} rocks, ${shootables(L)} shootables, emptiest ${emptiest(L)})`);
  for (const [name, [W, H]] of Object.entries(VIEWS)) {
    const noShoot = TIMES.map(t => widestRoute(L, W, H, t, false).clearance);
    const shootRuns = TIMES.map(t => widestRoute(L, W, H, t, true));
    const shoot = shootRuns.map(r => r.clearance);
    console.log(`  ${name.padEnd(6)} widest route px  no-shoot ${range(noShoot).padEnd(7)}  shoot ${range(shoot).padEnd(7)}  open ${pct(shoot)}`);
    if (showWhere) console.log(`         tightest squeeze at x,y: ${shootRuns.slice(0, 6).map(r => r.where && r.where.join(',')).join('  ')}`);
    const ov = overlaps(L, W, H);
    if (ov.length) console.log(`         overlaps: ${ov.join('; ')}`);
  }
});
console.log(`\nShip radius ${SHIP_R}px (${UPGRADED_R}px upgraded): a route needs clearance above that.`);
