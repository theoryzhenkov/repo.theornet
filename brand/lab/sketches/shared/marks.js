// Recognisable marks, built from the same parts as every generated glyph: a
// stroke walking a 3 x 3 lattice in straight lines and quarter arcs, plus an
// optional dot, drawn as big pixels. The search loosens kit.glyph's rules a
// little: 1-7 segments instead of 3-5, the pen may go back over part of a
// straight line, and a line and an arc may join the same two points (D shapes
// and leaves). Instead of rolling a random seed, a beam search finds the
// glyphs that look most like a target: a project's initial, or a simple sign
// of what it does.

import { glyph } from "./kit.js";

export const GRID = 14;
// Lattice lines fall on cell boundaries (2, 7, 12), so every stroke is two
// pixels wide whatever its position.
const LATTICE = [2, 7, 12];
const STROKE = 0.75;
const DOT = 1.0;
const MAX_SEGMENTS = 6;
const BEAM = 500;

// ---- rasterising -----------------------------------------------------------------

const at = (p) => [LATTICE[p[0]], LATTICE[p[1]]];

function stampInto(cells, x, y, radius) {
  for (let cy = Math.floor(y - radius - 1); cy <= Math.ceil(y + radius); cy++) {
    for (let cx = Math.floor(x - radius - 1); cx <= Math.ceil(x + radius); cx++) {
      if (cx < 0 || cy < 0 || cx >= GRID || cy >= GRID) continue;
      if (Math.hypot(cx + 0.5 - x, cy + 0.5 - y) <= radius) cells[cy * GRID + cx] = 1;
    }
  }
}

/** The cells of one segment: straight, or a quarter arc bowing one way or the other. */
function segmentCells(seg) {
  const cells = new Uint8Array(GRID * GRID);
  const a = at(seg.a);
  const b = at(seg.b);
  const K = 0.5523;
  let point = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  if (seg.arc) {
    const c = seg.flip ? [b[0], a[1]] : [a[0], b[1]];
    const p1 = [a[0] + (c[0] - a[0]) * K, a[1] + (c[1] - a[1]) * K];
    const p2 = [b[0] + (c[0] - b[0]) * K, b[1] + (c[1] - b[1]) * K];
    point = (t) => {
      const u = 1 - t;
      return [0, 1].map(
        (i) => u * u * u * a[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * b[i],
      );
    };
  }
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4) + 1;
  for (let k = 0; k <= steps; k++) {
    const [x, y] = point(k / steps);
    stampInto(cells, x, y, STROKE);
  }
  return cells;
}

const segmentCache = new Map();
function cellsOf(seg) {
  const key = `${seg.a}|${seg.b}|${seg.arc ? 1 : 0}|${seg.flip ? 1 : 0}`;
  let cells = segmentCache.get(key);
  if (!cells) {
    cells = segmentCells(seg);
    segmentCache.set(key, cells);
  }
  return cells;
}

function dotCells(p) {
  const cells = new Uint8Array(GRID * GRID);
  const [x, y] = at(p);
  stampInto(cells, x, y, DOT);
  return cells;
}

/** Rasterises a glyph { segs, dot } to GRID x GRID cells of 0/1. */
export function rasterise(g) {
  const cells = new Uint8Array(GRID * GRID);
  for (const seg of g.segs) {
    const s = cellsOf(seg);
    for (let i = 0; i < cells.length; i++) cells[i] |= s[i];
  }
  if (g.dot) {
    const d = dotCells(g.dot);
    for (let i = 0; i < cells.length; i++) cells[i] |= d[i];
  }
  return cells;
}

/** A random glyph from a seed, as the earlier rounds made them. */
export function markCells(seed) {
  return rasterise(glyph(seed));
}

/** Draws cells (grid x grid) as squares filling (x, y, size). */
export function drawCells(ctx, cells, x, y, size, color, grid = GRID) {
  const cell = size / grid;
  ctx.fillStyle = color;
  // Cell edges snap to device pixels, so neighbouring cells share an edge
  // exactly and large fills show no seams. One rectangle per horizontal run.
  // Assumes the context only scales and translates (no rotation).
  const { a, d, e, f } = ctx.getTransform();
  const sx = (v) => (Math.round(v * a + e) - e) / a;
  const sy = (v) => (Math.round(v * d + f) - f) / d;
  for (let cy = 0; cy < grid; cy++) {
    const top = sy(y + cy * cell);
    const bottom = sy(y + (cy + 1) * cell);
    for (let cx = 0; cx < grid; cx++) {
      if (!cells[cy * grid + cx]) continue;
      let end = cx;
      while (end + 1 < grid && cells[cy * grid + end + 1]) end++;
      const left = sx(x + cx * cell);
      ctx.fillRect(left, top, sx(x + (end + 1) * cell) - left, bottom - top);
      cx = end;
    }
  }
}

/**
 * The mark weight: a glyph's cells at twice the resolution, grown by one cell,
 * so strokes are 6 of 28 cells instead of 2 of 14. Glyphs used as script keep
 * the thin weight; a glyph standing alone as a logo uses this one.
 */
export const BOLD_GRID = GRID * 2;
export function bold(cells) {
  const n = BOLD_GRID;
  const big = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) big[y * n + x] = cells[(y >> 1) * GRID + (x >> 1)];
  }
  return dilate(big, n);
}

// ---- targets -----------------------------------------------------------------------

// Signs as SVG paths in a 14-unit box, on the same lattice (2, 7, 12) where
// it helps, stroked at the same weight as a glyph.
export const SIGNS = {
  mail: "M2 2 H12 V12 H2 Z M2 2 L7 7 L12 2",
  clock: "M7 2 A5 5 0 1 1 6.99 2 M7 4.5 V7 H9.5",
  bubble: "M2 7 V2 H12 V7 H7 L2 12 Z",
  page: "M2 2 H7 L12 7 V12 H2 Z",
  frame: "M2 2 H12 V12 H2 Z",
  sparkle: "M7 2 A5 5 0 0 0 12 7 A5 5 0 0 0 7 12 A5 5 0 0 0 2 7 A5 5 0 0 0 7 2",
  nodes: "M7 2 V7 M2 12 L7 7 L12 12",
  house: "M2 12 V7 L7 2 L12 7 V12 Z",
  eye: "M1.5 7 Q7 0.5 12.5 7 Q7 13.5 1.5 7 Z M7 6 v2",
  sprout: "M7 12.5 V6 M7 8.5 Q2.5 8.5 2 3.5 M7 6 Q11.5 6 12 1.5",
  path: "M2 12 Q2 7 7 7 Q12 7 12 2",
  // theor: θ crossed with @.
  "at-hook":
    "M7 2 C4.24 2 2 4.24 2 7 C2 9.76 4.24 12 7 12 C9.76 12 12 9.76 12 7 H4.5 M12 2 L12 2.4",
  "at-sun":
    "M12 7 C12 4.24 9.76 2 7 2 C4.24 2 2 4.24 2 7 C2 9.76 4.24 12 7 12 C9.76 12 12 9.76 12 7 V12 M7 6.8 V7.2",
  "at-tail": "M7 12 C4.24 12 2 9.76 2 7 C2 4.24 4.24 2 7 2 C9.76 2 12 4.24 12 7 M2 7 H12",
};

// Letters as skeletons on the same box, so they are drawn at a glyph's weight
// rather than as bold type. Other letters fall back to the typeface.
export const LETTERS = {
  P: "M2 12 V2 H8 Q12 2 12 4.5 Q12 7 8 7 H2",
  S: "M12 3 Q7 0.8 4 2.5 Q2 4.5 4.5 6.3 Q7 7.3 9.8 7.9 Q12.2 9.8 10 11.5 Q7 13.2 2 11",
  C: "M12 4 Q11 2 7 2 Q2 2 2 7 Q2 12 7 12 Q11 12 12 10",
  G: "M12 4 Q11 2 7 2 Q2 2 2 7 Q2 12 7 12 Q11 12 12 10 V7 H8",
  H: "M2 2 V12 M12 2 V12 M2 7 H12",
  B: "M2 2 V12 H9 Q12 12 12 9.5 Q12 7 9 7 H2 M2 2 H8.5 Q11.5 2 11.5 4.5 Q11.5 7 8.5 7",
  W: "M2 2 V12 L7 7 L12 12 V2",
  T: "M2 2 H12 M7 2 V12",
  θ: "M7 2 C10 2 12 4 12 7 C12 10 10 12 7 12 C4 12 2 10 2 7 C2 4 4 2 7 2 Z M2 7 H12",
};

function targetFromCanvas(draw) {
  const scale = 8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GRID * scale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.scale(scale, scale);
  draw(ctx);
  const data = ctx.getImageData(0, 0, GRID * scale, GRID * scale).data;
  const cells = new Uint8Array(GRID * GRID);
  for (let cy = 0; cy < GRID; cy++) {
    for (let cx = 0; cx < GRID; cx++) {
      let sum = 0;
      for (let py = 0; py < scale; py++) {
        for (let px = 0; px < scale; px++) {
          sum += data[((cy * scale + py) * GRID * scale + cx * scale + px) * 4 + 3];
        }
      }
      cells[cy * GRID + cx] = sum / (255 * scale * scale) > 0.4 ? 1 : 0;
    }
  }
  return cells;
}

/** "letter:P", "letter:θ" or "sign:mail" → target cells. */
export function target(spec) {
  const [kind, value] = spec.split(":");
  const path = kind === "sign" ? SIGNS[value] : kind === "letter" ? LETTERS[value] : undefined;
  if (!path) throw new Error(`marks: no target for "${spec}"`);
  return targetFromCanvas((ctx) => {
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(path));
  });
}

// ---- search ------------------------------------------------------------------------

/** Grows cells (n x n) by one cell in every direction. */
function dilate(cells, n = GRID) {
  const out = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!cells[y * n + x]) continue;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < n && ny < n) out[ny * n + nx] = 1;
        }
      }
    }
  }
  return out;
}

/**
 * A soft Dice score: exact overlap counts fully, a near miss (one cell off)
 * counts half, anything else only adds to the size. Fewer segments win ties.
 */
function scorer(goal) {
  const near = dilate(goal);
  let goalSize = 0;
  for (const v of goal) goalSize += v;
  return (cells, segments) => {
    let size = 0;
    let hit = 0;
    let close = 0;
    for (let i = 0; i < cells.length; i++) {
      if (!cells[i]) continue;
      size++;
      if (goal[i]) hit++;
      else if (near[i]) close++;
    }
    return (2 * hit + close) / (size + goalSize) - 0.01 * segments;
  };
}

function moves(from, used) {
  // used: the edges drawn so far, as strings
  const out = [];
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      const dx = x - from[0];
      const dy = y - from[1];
      if ((!dx && !dy) || Math.abs(dx) + Math.abs(dy) === 3) continue;
      // An edge is its two ends plus its shape (straight, or the corner an
      // arc bows towards), so a line and an arc may share the same ends.
      const ends = [`${from}`, `${[x, y]}`].sort().join(">");
      const b = [x, y];
      const options = [{ arc: false, flip: false, shape: "line" }];
      if (dx && dy) {
        options.push({ arc: true, flip: false, shape: `${from[0]},${y}` });
        options.push({ arc: true, flip: true, shape: `${x},${from[1]}` });
      }
      for (const o of options) {
        const edge = `${ends}|${o.shape}`;
        if (!used.includes(edge))
          out.push({ b, edge, seg: { a: from, b, arc: o.arc, flip: o.flip } });
      }
    }
  }
  return out;
}

/** Lattice points where a dot stays clear of the stroke. */
function freeDots(cells) {
  const halo = dilate(cells);
  const out = [];
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      const d = dotCells([x, y]);
      let touches = false;
      for (let i = 0; i < d.length && !touches; i++) touches = d[i] === 1 && halo[i] === 1;
      if (!touches) out.push([x, y]);
    }
  }
  return out;
}

const differs = (p, q) => {
  let n = 0;
  for (let i = 0; i < p.length; i++) n += p[i] !== q[i] ? 1 : 0;
  return n;
};

const cache = new Map();

/** The best distinct glyphs for a target: { goal, picked: [{ glyph, cells, score }] }. */
export function search(spec, count = 4) {
  const key = `${spec}|${count}`;
  if (cache.has(key)) return cache.get(key);
  const goal = target(spec);
  const score = scorer(goal);
  const finals = [];

  let beam = [];
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      beam.push({
        at: [x, y],
        segs: [],
        used: [],
        cells: new Uint8Array(GRID * GRID),
      });
    }
  }
  for (let depth = 0; depth < MAX_SEGMENTS; depth++) {
    const next = [];
    for (const state of beam) {
      // The pen may first make a move that adds no new pixels (going back
      // over drawn straight lines), then draw from there. Both happen in one
      // step, so the beam judges the retrace by what it leads to. An H
      // needs this.
      const origins = [{ at: state.at, segs: [], used: state.used }];
      for (const m of moves(state.at, state.used)) {
        const s = cellsOf(m.seg);
        let fresh = false;
        for (let i = 0; i < s.length && !fresh; i++) fresh = s[i] === 1 && state.cells[i] === 0;
        if (!fresh) origins.push({ at: m.b, segs: [m.seg], used: [...state.used, m.edge] });
      }
      for (const origin of origins) {
        for (const m of moves(origin.at, origin.used)) {
          const s = cellsOf(m.seg);
          let added = 0;
          for (let i = 0; i < s.length; i++) if (s[i] && !state.cells[i]) added++;
          // Every drawn stroke adds something new; it never just thickens.
          if (added < 6) continue;
          // A retrace (origin.segs) may push one step past MAX_SEGMENTS.
          const segs = [...state.segs, ...origin.segs, m.seg];
          if (segs.length > MAX_SEGMENTS + 1) continue;
          const cells = state.cells.slice();
          for (let i = 0; i < cells.length; i++) cells[i] |= s[i];
          const used = [...origin.used, m.edge];
          const child = { at: m.b, segs, used, cells };
          child.score = score(cells, segs.length);
          next.push(child);
        }
      }
    }
    next.sort((p, q) => q.score - p.score);
    // Keep the beam varied: at most a few states per identical picture and
    // pen position (the position matters: it decides what can come next).
    const seen = new Map();
    beam = [];
    for (const state of next) {
      const id = `${state.at}:${state.cells.join("")}`;
      const n = seen.get(id) ?? 0;
      if (n >= 2) continue;
      seen.set(id, n + 1);
      beam.push(state);
      if (beam.length === BEAM) break;
    }
    finals.push(...beam.slice(0, 60));
  }

  // Try a dot on each lattice point that stays clear of the stroke, or none.
  const withDots = [];
  for (const state of finals) {
    withDots.push({
      glyph: { segs: state.segs, dot: null },
      cells: state.cells,
      score: state.score,
    });
    for (const dot of freeDots(state.cells)) {
      const cells = rasterise({ segs: state.segs, dot });
      withDots.push({
        glyph: { segs: state.segs, dot },
        cells,
        score: score(cells, state.segs.length) + 0.004,
      });
    }
  }
  withDots.sort((p, q) => q.score - p.score);

  const picked = [];
  for (const cand of withDots) {
    if (picked.every((p) => differs(cand.cells, p.cells) > 18)) picked.push(cand);
    if (picked.length === count) break;
  }
  const result = { goal, picked };
  cache.set(key, result);
  return result;
}

// ---- variants: the best glyph, made a little more like a letter ------------------

/** Ways to redraw one segment between the same two points. */
function reshapes(seg) {
  const diagonal = seg.a[0] !== seg.b[0] && seg.a[1] !== seg.b[1];
  if (!diagonal) return [];
  return [
    { ...seg, arc: false, flip: false },
    { ...seg, arc: true, flip: false },
    { ...seg, arc: true, flip: true },
  ].filter((o) => o.arc !== seg.arc || o.flip !== seg.flip);
}

const variantCache = new Map();

/**
 * The best glyph for a target, then edits of it that read more like a letter:
 * a segment cut, a straight segment bent into an arc (or back), a dot added.
 * An edit is kept only while it still looks like the target (at most `slack`
 * below the base score). Picks rotate through the kinds of edit so the row
 * shows a range. picked[0] is the unedited base.
 */
export function variants(spec, count = 8, slack = 0.14) {
  const key = `${spec}|${count}|${slack}`;
  if (variantCache.has(key)) return variantCache.get(key);
  const { goal, picked: best } = search(spec, 1);
  const base = best[0];
  const score = scorer(goal);
  // Compare like with like: no segment penalty or dot bonus on either side.
  const baseScore = score(base.cells, 0);
  const segs = base.glyph.segs;

  // One or two edits to the stroke: each edit cuts or reshapes one segment.
  const edits = [];
  segs.forEach((seg, i) => {
    edits.push({ i, to: null, how: "cut" });
    for (const r of reshapes(seg)) edits.push({ i, to: r, how: "bend" });
  });
  const strokes = [{ segs, how: [] }];
  for (const e of edits) {
    const one = segs.map((s, k) => (k === e.i ? e.to : s));
    strokes.push({ segs: one, how: [e.how] });
    for (const f of edits) {
      if (f.i <= e.i) continue;
      strokes.push({ segs: one.map((s, k) => (k === f.i ? f.to : s)), how: [e.how, f.how] });
    }
  }

  const buckets = new Map();
  for (const stroke of strokes) {
    const kept = stroke.segs.filter(Boolean);
    if (!kept.length) continue;
    const plain = rasterise({ segs: kept, dot: null });
    for (const dot of [null, ...freeDots(plain)]) {
      if (!stroke.how.length && !dot) continue; // that is the base itself
      const cells = dot ? rasterise({ segs: kept, dot }) : plain;
      const s = score(cells, 0);
      if (s < baseScore - slack || differs(cells, base.cells) < 4) continue;
      const how = [...stroke.how, ...(dot ? ["dot"] : [])].sort().join(" + ");
      if (!buckets.has(how)) buckets.set(how, []);
      buckets.get(how).push({ glyph: { segs: kept, dot }, cells, score: s, how });
    }
  }
  for (const list of buckets.values()) list.sort((p, q) => q.score - p.score);

  // Round-robin over the kinds of edit, simplest kinds first.
  const order = [...buckets.keys()].sort(
    (p, q) => p.split("+").length - q.split("+").length || p.localeCompare(q),
  );
  const picked = [{ ...base, how: "base" }];
  let progressed = true;
  while (picked.length < count && progressed) {
    progressed = false;
    for (const how of order) {
      const list = buckets.get(how);
      while (list.length) {
        const cand = list.shift();
        if (picked.every((p) => differs(cand.cells, p.cells) > 6)) {
          picked.push(cand);
          progressed = true;
          break;
        }
      }
      if (picked.length === count) break;
    }
  }
  const result = { goal, picked };
  variantCache.set(key, result);
  return result;
}
