// The theor script, v5: hand-drawn letters on a shared midline.
//
// Every word sits on one horizontal line, as in Devanagari or Tunic. The
// consonant is drawn above the line and the vowel below it; letters touch
// nothing but the line, so any sequence joins the same way. The line breaks
// at spaces.
//
// The letters are drawn, not searched for, from a small kit: vertical and
// horizontal strokes and quarter circles of radius 1 or 1/2, on a lattice two
// units wide with the line at y = 1. Every join is a tangent or a right angle,
// and everything that meets the line meets it at an end, square or tangent.
//
// There are four hand-drawn sets, each on one principle (see SETS); Theo
// picked frames, the default. In all of
// them a dot means voicing: b is p with a dot, and likewise d/t, g/k, v/f,
// z/s, j/c. No vowel, nothing below. And in all of them theor's mark is f
// with its dot over i: "vi", Lojban for "here".

import { syllables } from "./lojban.js";

const RIM = [1 + Math.SQRT1_2, 1 - Math.SQRT1_2];

/** f and i are theor's hook, above and below the line, in every set. */
const F = "1,0 (0,0)0,1";
const I = "2,1 (2,2)1,2";

/**
 * The sets. Strokes are written as text: "x,y" draws a line to the point,
 * "(cx,cy)x,y" a quarter circle to it bending round the corner (cx, cy), and
 * "|" starts a new stroke. A consonant may pin its voicing dot; otherwise the
 * dot goes just right of the letter's top, or just left if that is crowded.
 */
const SETS = {
  plain: {
    name: "Plain",
    idea: "The first draft. Stops stand on a stem, sibilants are waves, f and x are quarter turns, and l, n, m, r are the plainest shapes.",
    consonants: {
      l: "1,1 1,0",
      n: "0,1 (0,0.5)0.5,0.5 (1,0.5)1,1",
      m: "0,1 (0,0)1,0 (2,0)2,1",
      r: "0,1 (1,1)1,0",
      "'": "1,1 1,0.5",
      t: ["1,1 1,0 (1.5,0)1.5,0.5", [0.4, 0.3]],
      k: ["1,1 1,0 (0.5,0)0.5,0.5", [1.6, 0.3]],
      p: ["0,1 0,0.5 (0,0)0.5,0 (1,0)1,0.5", [1.6, 0.3]],
      s: ["0,1 (0.5,1)0.5,0.5 (0.5,0)1,0 1.5,0", [2.1, 0.3]],
      c: ["2,1 (1.5,1)1.5,0.5 (1.5,0)1,0 0.5,0", [-0.1, 0.3]],
      x: "0,0 (1,0)1,1",
    },
    vowels: {
      a: "0,1 (0,2)1,2 (2,2)2,1",
      e: "0,1 (0,2)1,2",
      o: "0.5,1 0.5,1.5 (0.5,2)1,2 (1.5,2)1.5,1.5 1.5,1",
      u: "0.5,1 (0.5,1.5)1,1.5 (1.5,1.5)1.5,1",
      y: "1,1 1,2",
    },
  },
  frames: {
    name: "Frames",
    idea: "Square frames, as in the call and special marks: every letter is an open box, and a few add one round gesture. Only f, x and the round vowels curve.",
    consonants: {
      l: "1,1 1,0",
      "'": "1,1 1,0.5",
      n: "0,1 0,0 1,0 1,1",
      m: "0,1 0,0 2,0 2,1",
      p: "0,1 0,0 1,0",
      k: "0,0 1,0 1,1",
      t: "0,1 0,0 1,0 (1.5,0)1.5,0.5",
      r: "0,0.5 (0,0)0.5,0 1,0 1,1",
      s: "0,1 (0.5,1)0.5,0.5 0.5,0 1.5,0",
      c: "2,1 (1.5,1)1.5,0.5 1.5,0 0.5,0",
      x: "1,0 (2,0)2,1",
    },
    vowels: {
      a: "0,1 0,2 2,2 2,1",
      e: "0,1 0,2 1,2",
      o: "0.5,1 0.5,2 1.5,2 1.5,1",
      u: "0.5,1 (0.5,1.5)1,1.5 (1.5,1.5)1.5,1",
      y: "1,1 1,2",
    },
  },
  bells: {
    name: "Bells",
    idea: "Cursive: most strokes peel off the line along it, the way a pen leaves the baseline, so letters swell out of the line instead of standing on it.",
    consonants: {
      l: "0,1 (1,1)1,0",
      r: "0,1 (0.5,1)0.5,0.5",
      n: "0,1 (0.5,1)0.5,0.5 (0.5,0)1,0 (1.5,0)1.5,0.5 (1.5,1)2,1",
      m: "0,1 (0,0.5)0.5,0.5 (1,0.5)1,1 | 1,1 (1,0.5)1.5,0.5 (2,0.5)2,1",
      "'": "1,1 1,0.5",
      t: "0,1 (0.5,1)0.5,0.5 (0.5,0)0,0",
      k: "2,1 (1.5,1)1.5,0.5 (1.5,0)2,0",
      p: "0,1 (1,1)1,0 (2,0)2,1",
      s: "0,1 (0.5,1)0.5,0.5 (0.5,0)1,0 1.5,0",
      c: "2,1 (1.5,1)1.5,0.5 (1.5,0)1,0 0.5,0",
      x: "0,0 (1,0)1,1",
    },
    vowels: {
      a: "0,1 (0.5,1)0.5,1.5 (0.5,2)1,2 (1.5,2)1.5,1.5 (1.5,1)2,1",
      e: "0,1 (0,2)1,2",
      o: "0.5,1 0.5,1.5 (0.5,2)1,2 (1.5,2)1.5,1.5 1.5,1",
      u: "0.5,1 (0.5,1.5)1,1.5 (1.5,1.5)1.5,1",
      y: "0,1 (0.5,1)0.5,1.5 0.5,2",
    },
  },
  compact: {
    name: "Compact",
    idea: "Narrow and Latin-like: every letter but theor's hook fits one unit wide, with small round shoulders; t is a cross, m an n with a middle leg, o a ring hanging from the line.",
    consonants: {
      l: "0.5,1 0.5,0",
      "'": "0.5,1 0.5,0.5",
      n: "0,1 0,0.5 (0,0)0.5,0 (1,0)1,0.5 1,1",
      m: "0,1 0,0.5 (0,0)0.5,0 (1,0)1,0.5 1,1 | 0.5,0 0.5,1",
      r: "0,1 0,0.5 (0,0)0.5,0 1,0",
      p: "0,1 0,0.5 (0,0)0.5,0 (1,0)1,0.5",
      t: "0.5,1 0.5,0 | 0,0.35 1,0.35",
      k: "0.5,1 0.5,0 (1,0)1,0.5",
      s: "0,1 (0.5,1)0.5,0.5 (0.5,0)1,0",
      c: "1,1 (0.5,1)0.5,0.5 (0.5,0)0,0",
      x: "0,0 (1,0)1,1",
    },
    vowels: {
      a: "0,1 0,1.5 (0,2)0.5,2 (1,2)1,1.5 1,1",
      e: "0,1 0,1.5 (0,2)0.5,2 1,2",
      o: "0.5,1 (1,1)1,1.5 (1,2)0.5,2 (0,2)0,1.5 (0,1)0.5,1",
      u: "0,1 (0,1.5)0.5,1.5 (1,1.5)1,1",
      y: "0.5,1 0.5,2",
    },
  },
};

/** The sets' names, in the order the page shows them. */
export const SET_NAMES = Object.keys(SETS);

/** Theo's pick (round 18): the set the site writes in. */
export const DEFAULT_SET = "frames";

/** Voiced consonants: their voiceless partner, plus the dot. */
export const VOICED = { b: "p", d: "t", g: "k", v: "f", z: "s", j: "c" };

/** Parses written strokes into segments: { a, b, arc, flip }, the form the glyph drawers use. */
function segments(text) {
  if (!text) return [];
  return text.split("|").map((stroke) => {
    const steps = stroke.trim().split(/\s+/);
    const point = (t) => {
      const p = t.split(",").map(Number);
      if (p.length !== 2 || p.some(Number.isNaN)) throw new Error(`midline: bad point "${t}"`);
      return p;
    };
    let at = point(steps[0]);
    return steps.slice(1).map((step) => {
      const m = step.match(/^\(([^)]+)\)(.+)$/);
      const b = point(m ? m[2] : step);
      const a = at;
      at = b;
      if (!m) return { a, b, arc: false, flip: false };
      const [cx, cy] = point(m[1]);
      const flip = cx === b[0] && cy === a[1];
      if (!flip && !(cx === a[0] && cy === b[1]))
        throw new Error(`midline: no quarter arc from ${a} to ${b} round ${cx},${cy}`);
      return { a, b, arc: true, flip };
    });
  });
}

const KAPPA = 0.5523;
/** The arc's Bézier control points: KAPPA of the way from each end to the corner. */
export function controls(s) {
  const c = s.flip ? [s.b[0], s.a[1]] : [s.a[0], s.b[1]];
  return [
    [s.a[0] + (c[0] - s.a[0]) * KAPPA, s.a[1] + (c[1] - s.a[1]) * KAPPA],
    [s.b[0] + (c[0] - s.b[0]) * KAPPA, s.b[1] + (c[1] - s.b[1]) * KAPPA],
  ];
}
/** A point along a segment, t from 0 to 1. */
export function pointOn(s, t) {
  if (!s.arc) return [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
  const [p1, p2] = controls(s);
  const u = 1 - t;
  return [0, 1].map(
    (i) => u * u * u * s.a[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * s.b[i],
  );
}

/** How far a dot's centre must sit from the ink and the line, in lattice units. */
export const DOT_ROOM = 0.5;

/** Just right of the letter's top, or just left if that is crowded. */
function autoDot(strokes) {
  const ink = strokes
    .flat()
    .flatMap((s) => Array.from({ length: 25 }, (_, i) => pointOn(s, i / 24)));
  const top = ink.filter((p) => p[1] < 0.5).map((p) => p[0]);
  const spots = [
    [Math.max(...top) + 0.55, 0.3],
    [Math.min(...top) - 0.55, 0.3],
  ];
  const room = (q) => Math.min(0.7, ...ink.map((p) => Math.hypot(p[0] - q[0], p[1] - q[1])));
  const dot = spots.find((q) => room(q) >= DOT_ROOM);
  if (!dot) throw new Error("midline: no room for a voicing dot");
  return dot;
}

/** Every set, parsed: { name, idea, letters: { c: { strokes, dot } }, vowels: { v: strokes } }. */
export const ALPHABETS = Object.fromEntries(
  Object.entries(SETS).map(([key, set]) => {
    const letters = { ...set.consonants, f: F, "": "" };
    const parsed = Object.fromEntries(
      Object.entries(letters).map(([c, spec]) => {
        const [text, dot] = Array.isArray(spec) ? spec : [spec, null];
        const strokes = segments(text);
        const voiceless = Object.values(VOICED).includes(c);
        return [
          c,
          { strokes, dot: c === "f" ? RIM : voiceless ? (dot ?? autoDot(strokes)) : null },
        ];
      }),
    );
    const vowels = Object.fromEntries(
      Object.entries({ ...set.vowels, i: I, "": "" }).map(([v, text]) => [v, segments(text)]),
    );
    return [key, { name: set.name, idea: set.idea, letters: parsed, vowels }];
  }),
);

function alphabet(set) {
  const abc = ALPHABETS[set];
  if (!abc) throw new Error(`midline: no set "${set}"`);
  return abc;
}

/**
 * A syllable's glyph: its strokes (each a list of segments, above and below
 * the line), and a dot if the consonant is voiced. The line is the word's.
 */
export function syllableGlyph(consonant, vowel, set = DEFAULT_SET) {
  const abc = alphabet(set);
  const partner = VOICED[consonant];
  const letter = abc.letters[partner ?? consonant];
  if (!letter) throw new Error(`midline: no consonant "${consonant}"`);
  const below = abc.vowels[vowel];
  if (!below) throw new Error(`midline: no vowel "${vowel}"`);
  return { strokes: [...letter.strokes, ...below], dot: partner ? letter.dot : null };
}

/** The dot's radius and the stroke's width, in lattice units. */
export const DOT_RADIUS = 0.2;
export const WEIGHT = 0.26;
/** Plain line between one syllable's ink and the next. */
export const GAP = 0.6;
/** How far the line runs past a word's ink, unless a curve already meets it there. */
export const OVERRUN = 0.35;

/** The x-extent of a glyph's ink, dot included. */
export function extent(g) {
  const xs = g.strokes.flat().flatMap((s) => [s.a[0], s.b[0]]);
  if (g.dot) xs.push(g.dot[0] - DOT_RADIUS, g.dot[0] + DOT_RADIUS);
  return [Math.min(...xs), Math.max(...xs)];
}

/** Whether an arc lands on the line at x, so the line can stop flush there. */
const curveMeets = (g, x) =>
  g.strokes.flat().some((s) => s.arc && [s.a, s.b].some((p) => p[0] === x && p[1] === 1));

/**
 * A word laid out: each glyph with its x offset, and where the line starts
 * and ends, all in lattice units from the word's left edge.
 */
export function layout(word, set = DEFAULT_SET) {
  const glyphs = word.map((syl) => syllableGlyph(syl.consonant, syl.vowel, set));
  if (!glyphs.length) throw new Error("midline: an empty word");
  const placed = [];
  let x = 0;
  for (const g of glyphs) {
    const [lo, hi] = extent(g);
    placed.push({ glyph: g, x: x - lo });
    x += hi - lo + GAP;
  }
  const first = placed[0];
  const last = placed[placed.length - 1];
  const start = curveMeets(first.glyph, extent(first.glyph)[0]) ? 0 : -OVERRUN;
  const inkEnd = last.x + extent(last.glyph)[1];
  const end = curveMeets(last.glyph, extent(last.glyph)[1]) ? inkEnd : inkEnd + OVERRUN;
  return { placed, start, end, width: end - start };
}

/** Draws one word with its left edge at x and its top at y; `u` is the lattice unit. */
function drawWord(ctx, word, x, y, u) {
  const at = (p, dx) => [x + (p[0] + dx) * u, y + p[1] * u];
  const path = new Path2D();
  path.moveTo(x, y + u);
  path.lineTo(x + word.width * u, y + u);
  for (const { glyph, x: gx } of word.placed) {
    const dx = gx - word.start;
    for (const stroke of glyph.strokes) {
      stroke.forEach((s, i) => {
        const a = at(s.a, dx);
        const b = at(s.b, dx);
        if (i === 0) path.moveTo(...a);
        if (!s.arc) {
          path.lineTo(...b);
          return;
        }
        const [p1, p2] = controls(s).map((p) => at(p, dx));
        path.bezierCurveTo(...p1, ...p2, ...b);
      });
    }
  }
  ctx.stroke(path);
  for (const { glyph, x: gx } of word.placed) {
    if (!glyph.dot) continue;
    ctx.beginPath();
    ctx.arc(...at(glyph.dot, gx - word.start), DOT_RADIUS * u, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A line of text's height, in lattice units: the band plus the stroke's overhang. */
export const DEPTH = 2 + WEIGHT;
/** Between words, and between lines, in lattice units. */
export const SPACE = 1.6;
export const LEAD = 0.6;

/** The box `text` takes on one line at band height `size` px, as write() lays it out. */
export function measure(text, size, set = DEFAULT_SET) {
  const u = size / 2;
  const words = syllables(text).map((word) => layout(word, set));
  const wide = words.reduce((n, w) => n + w.width, 0) + SPACE * Math.max(0, words.length - 1);
  return { w: (wide + WEIGHT) * u, h: DEPTH * u };
}

/**
 * Writes Lojban across a box, wrapping on words. `size` is the height of the
 * band, line to line of the two zones. With `fill`, the text repeats (joined
 * by ".i") until the box is full.
 */
export function write(
  ctx,
  text,
  w,
  h,
  { color = "#141414", size = 16, fill = true, set = DEFAULT_SET } = {},
) {
  if (!(size > 0)) throw new Error(`midline: bad size ${size}`);
  if (!Number.isFinite(w) || !Number.isFinite(h)) throw new Error(`midline: bad box ${w} x ${h}`);
  const words = syllables(text).map((word) => layout(word, set));
  if (!words.length) return;
  const stop = layout(syllables(".i")[0], set);
  const u = Math.min(size / 2, h / DEPTH);
  const leading = (DEPTH + LEAD) * u;
  const lines = Math.max(1, Math.floor((h + LEAD * u) / leading));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = WEIGHT * u;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // The round caps overhang the ink by half a stroke on every side.
  const cap = (WEIGHT / 2) * u;
  let i = 0;
  let line = 0;
  let x = cap;
  for (;;) {
    if (!fill && i >= words.length) break;
    const k = i % (words.length + 1);
    const word = k === words.length ? stop : words[k];
    const wide = word.width * u;
    // Half a thousandth of a pixel of slack, so a box measured to fit does.
    if (wide + 2 * cap > w + 5e-4) break;
    if (x > cap && x + wide + cap > w + 5e-4) {
      line++;
      x = cap;
      if (line >= lines) break;
    }
    drawWord(ctx, word, x, cap + line * leading, u);
    x += wide + SPACE * u;
    i++;
  }
  ctx.restore();
}
