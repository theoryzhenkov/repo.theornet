// Canonical theor script ("Frames"): hand-drawn Lojban abugida on a shared midline.
//
// Consonants sit above y = 1 and vowels below y = 1; every word shares a
// continuous horizontal midline that breaks at spaces. A dot marks voicing
// (b/p, d/t, g/k, v/f, z/s, j/c). theor's mark reads "vi" ("here").

import type { Pt, Segment } from "./marks";
import { COLORS } from "./tokens";

export interface Syllable {
  readonly consonant: string;
  readonly vowel: string;
}

export interface MidGlyph {
  readonly strokes: readonly (readonly Segment[])[];
  readonly dot: Pt | null;
}

export interface WordLayout {
  readonly placed: ReadonlyArray<{ readonly glyph: MidGlyph; readonly x: number }>;
  readonly start: number;
  readonly end: number;
  readonly width: number;
}

const LETTERS = new Set(["", ..."bcdfgjklmnprstvxz'"]);
export const VOWELS = ["a", "e", "i", "o", "u", "y"] as const;

/** Canonical Lojban phrases used across theor.net surfaces. */
export const TEXTS = {
  /** hello everyone. I'm Theo. the garden grows. */
  banner: "coi ro do .i mi'e .te,os. .i lo purdi cu banro",
  /** I build. I find out. */
  cv: "mi zbasu .i mi facki",
  /** the garden grows. */
  rule: "lo purdi cu banro",
  /** this is a garden. */
  home: "ti purdi",
  /** here (theor's mark). */
  here: "vi",
} as const;

/**
 * Splits Lojban text into words of syllables: [[{ consonant, vowel }]].
 * Pauses (".") and spaces split words; a comma splits syllables.
 * Any non-Lojban character throws so typos cannot silently drop.
 */
export function syllables(text: string): Syllable[][] {
  const words: Syllable[][] = [];
  let word: { consonant: string; vowel: string }[] = [];
  const close = () => {
    if (word.length) words.push(word);
    word = [];
  };
  let split = false;
  for (const ch of text.toLowerCase()) {
    if (ch === " " || ch === ".") {
      close();
    } else if (ch === ",") {
      split = true;
      continue;
    } else if (ch !== "" && LETTERS.has(ch)) {
      word.push({ consonant: ch, vowel: "" });
    } else if ((VOWELS as readonly string[]).includes(ch)) {
      const last = word[word.length - 1];
      if (last && !split && last.consonant && !last.vowel) last.vowel = ch;
      else word.push({ consonant: "", vowel: ch });
    } else {
      throw new Error(`script: "${ch}" is not a Lojban letter (in "${text}")`);
    }
    split = false;
  }
  close();
  return words;
}

const RIM: Pt = [1 + Math.SQRT1_2, 1 - Math.SQRT1_2];
const F = "1,0 (0,0)0,1";
const I = "2,1 (2,2)1,2";

type LetterSpec = string | readonly [string, Pt];

interface RawSet {
  readonly name: string;
  readonly idea: string;
  readonly consonants: Record<string, LetterSpec>;
  readonly vowels: Record<string, string>;
}

const SETS = {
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
} as const satisfies Record<string, RawSet>;

export type ScriptSetName = keyof typeof SETS;
export const DEFAULT_SCRIPT_SET: ScriptSetName = "frames";

export const VOICED: Readonly<Record<string, string>> = {
  b: "p",
  d: "t",
  g: "k",
  v: "f",
  z: "s",
  j: "c",
};

const KAPPA = 0.5523;
export const DOT_ROOM = 0.5;
export const DOT_RADIUS = 0.2;
export const WEIGHT = 0.26;
export const GAP = 0.6;
export const OVERRUN = 0.35;
export const DEPTH = 2 + WEIGHT;
export const SPACE = 1.6;
export const LEAD = 0.6;

function parseSegments(text: string): Segment[][] {
  if (!text) return [];
  return text.split("|").map((stroke) => {
    const steps = stroke.trim().split(/\s+/);
    const point = (t: string): Pt => {
      const p = t.split(",").map(Number);
      if (p.length !== 2 || p.some(Number.isNaN)) throw new Error(`script: bad point "${t}"`);
      return [p[0] as number, p[1] as number];
    };
    const first = steps[0];
    if (!first) return [];
    let at = point(first);
    return steps.slice(1).map((step) => {
      const m = step.match(/^\(([^)]+)\)(.+)$/);
      const b = point(m?.[2] ?? step);
      const a = at;
      at = b;
      if (!m?.[1]) return { a, b, arc: false, flip: false };
      const [cx, cy] = point(m[1]);
      const flip = cx === b[0] && cy === a[1];
      if (!flip && !(cx === a[0] && cy === b[1])) {
        throw new Error(`script: no quarter arc from ${a} to ${b} round ${cx},${cy}`);
      }
      return { a, b, arc: true, flip };
    });
  });
}

function controls(s: Segment): readonly [Pt, Pt] {
  const c: Pt = s.flip ? [s.b[0], s.a[1]] : [s.a[0], s.b[1]];
  return [
    [s.a[0] + (c[0] - s.a[0]) * KAPPA, s.a[1] + (c[1] - s.a[1]) * KAPPA],
    [s.b[0] + (c[0] - s.b[0]) * KAPPA, s.b[1] + (c[1] - s.b[1]) * KAPPA],
  ];
}

function pointOn(s: Segment, t: number): Pt {
  if (!s.arc) return [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
  const [p1, p2] = controls(s);
  const u = 1 - t;
  return [
    u * u * u * s.a[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * s.b[0],
    u * u * u * s.a[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * s.b[1],
  ];
}

function autoDot(strokes: readonly (readonly Segment[])[]): Pt {
  const ink = strokes
    .flat()
    .flatMap((s) => Array.from({ length: 25 }, (_, i) => pointOn(s, i / 24)));
  const top = ink.filter((p) => p[1] < 0.5).map((p) => p[0]);
  const spots: Pt[] = [
    [Math.max(...top) + 0.55, 0.3],
    [Math.min(...top) - 0.55, 0.3],
  ];
  const room = (q: Pt) => Math.min(0.7, ...ink.map((p) => Math.hypot(p[0] - q[0], p[1] - q[1])));
  const dot = spots.find((q) => room(q) >= DOT_ROOM);
  if (!dot) throw new Error("script: no room for a voicing dot");
  return dot;
}

interface ParsedAlphabet {
  readonly name: string;
  readonly idea: string;
  readonly letters: Record<string, { readonly strokes: Segment[][]; readonly dot: Pt | null }>;
  readonly vowels: Record<string, Segment[][]>;
}

const VOICELESS_SET = new Set(Object.values(VOICED));

function buildAlphabet(set: RawSet): ParsedAlphabet {
  const rawLetters: Record<string, LetterSpec> = { ...set.consonants, f: F, "": "" };
  const letters: ParsedAlphabet["letters"] = {};
  for (const [c, spec] of Object.entries(rawLetters)) {
    const [text, pinnedDot]: readonly [string, Pt | null] =
      typeof spec === "string" ? [spec, null] : [spec[0], spec[1]];
    const strokes = parseSegments(text);
    letters[c] = {
      strokes,
      dot: c === "f" ? RIM : VOICELESS_SET.has(c) ? (pinnedDot ?? autoDot(strokes)) : null,
    };
  }
  const rawVowels: Record<string, string> = { ...set.vowels, i: I, "": "" };
  const vowels: ParsedAlphabet["vowels"] = {};
  for (const [v, text] of Object.entries(rawVowels)) {
    vowels[v] = parseSegments(text);
  }
  return { name: set.name, idea: set.idea, letters, vowels };
}

export const FRAMES_ALPHABET = buildAlphabet(SETS.frames);

export function syllableGlyph(consonant: string, vowel: string): MidGlyph {
  const partner = VOICED[consonant];
  const letter = FRAMES_ALPHABET.letters[partner ?? consonant];
  if (!letter) throw new Error(`script: no consonant "${consonant}"`);
  const below = FRAMES_ALPHABET.vowels[vowel];
  if (!below) throw new Error(`script: no vowel "${vowel}"`);
  return { strokes: [...letter.strokes, ...below], dot: partner ? letter.dot : null };
}

export function glyphExtent(g: MidGlyph): readonly [number, number] {
  const xs = g.strokes.flat().flatMap((s) => [s.a[0], s.b[0]]);
  if (g.dot) xs.push(g.dot[0] - DOT_RADIUS, g.dot[0] + DOT_RADIUS);
  return [Math.min(...xs), Math.max(...xs)];
}

const curveMeets = (g: MidGlyph, x: number): boolean =>
  g.strokes.flat().some((s) => s.arc && [s.a, s.b].some((p) => p[0] === x && p[1] === 1));

export function layoutWord(word: readonly Syllable[]): WordLayout {
  const glyphs = word.map((syl) => syllableGlyph(syl.consonant, syl.vowel));
  if (glyphs.length === 0) throw new Error("script: an empty word");
  const placed: Array<{ glyph: MidGlyph; x: number }> = [];
  let x = 0;
  for (const g of glyphs) {
    const [lo, hi] = glyphExtent(g);
    placed.push({ glyph: g, x: x - lo });
    x += hi - lo + GAP;
  }
  const first = placed[0];
  const last = placed[placed.length - 1];
  if (!first || !last) throw new Error("script: layout failed");
  const firstLo = glyphExtent(first.glyph)[0];
  const lastHi = glyphExtent(last.glyph)[1];
  const start = curveMeets(first.glyph, firstLo) ? 0 : -OVERRUN;
  const inkEnd = last.x + lastHi;
  const end = curveMeets(last.glyph, lastHi) ? inkEnd : inkEnd + OVERRUN;
  return { placed, start, end, width: end - start };
}

/** Single-line bounding box of `text` at band height `size` px. */
export function measureScript(
  text: string,
  size: number,
): { readonly w: number; readonly h: number } {
  const u = size / 2;
  const words = syllables(text).map((word) => layoutWord(word));
  const wide = words.reduce((n, w) => n + w.width, 0) + SPACE * Math.max(0, words.length - 1);
  return { w: (wide + WEIGHT) * u, h: DEPTH * u };
}

const r2 = (n: number): string => Number(n.toFixed(3)).toString();

export interface ScriptSvgOptions {
  /** Height of the two-zone band in px (default 24). */
  size?: number;
  /** Stroke and dot color (default "currentColor"). */
  color?: string;
  /** Optional max width to wrap words onto multiple lines. */
  maxWidth?: number;
}

/**
 * Renders Lojban text in the canonical Frames script as a crisp vector SVG.
 */
export function renderScriptSvg(
  text: string,
  { size = 24, color = "currentColor", maxWidth }: ScriptSvgOptions = {},
): string {
  if (!(size > 0)) throw new Error(`script: bad size ${size}`);
  const words = syllables(text).map((word) => layoutWord(word));
  const u = size / 2;
  const cap = (WEIGHT / 2) * u;
  const leading = (DEPTH + LEAD) * u;

  if (words.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 0 ${r2(DEPTH * u)}" width="0" height="${r2(DEPTH * u)}"></svg>`;
  }

  const lines: Array<Array<{ word: WordLayout; x: number }>> = [[]];
  let x = cap;
  let maxX = cap;

  for (const word of words) {
    const wide = word.width * u;
    const currentLine = lines[lines.length - 1];
    if (
      maxWidth !== undefined &&
      currentLine &&
      currentLine.length > 0 &&
      x + wide + cap > maxWidth + 5e-4
    ) {
      lines.push([]);
      x = cap;
    }
    lines[lines.length - 1]?.push({ word, x });
    maxX = Math.max(maxX, x + wide + cap);
    x += wide + SPACE * u;
  }

  const totalW = maxWidth !== undefined ? Math.min(maxWidth, maxX) : maxX;
  const totalH = (lines.length - 1) * leading + DEPTH * u;

  const pathCmds: string[] = [];
  const circles: string[] = [];

  lines.forEach((lineWords, lineIdx) => {
    const y = cap + lineIdx * leading;
    for (const { word, x: wx } of lineWords) {
      const at = (p: Pt, dx: number): readonly [number, number] => [
        wx + (p[0] + dx) * u,
        y + p[1] * u,
      ];
      pathCmds.push(`M${r2(wx)} ${r2(y + u)} L${r2(wx + word.width * u)} ${r2(y + u)}`);
      for (const { glyph, x: gx } of word.placed) {
        const dx = gx - word.start;
        for (const stroke of glyph.strokes) {
          stroke.forEach((s, i) => {
            const a = at(s.a, dx);
            const b = at(s.b, dx);
            if (i === 0) pathCmds.push(`M${r2(a[0])} ${r2(a[1])}`);
            if (!s.arc) {
              pathCmds.push(`L${r2(b[0])} ${r2(b[1])}`);
              return;
            }
            const [c1, c2] = controls(s);
            const p1 = at(c1, dx);
            const p2 = at(c2, dx);
            pathCmds.push(
              `C${r2(p1[0])} ${r2(p1[1])} ${r2(p2[0])} ${r2(p2[1])} ${r2(b[0])} ${r2(b[1])}`,
            );
          });
        }
        if (glyph.dot) {
          const [cx, cy] = at(glyph.dot, dx);
          circles.push(
            `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(DOT_RADIUS * u)}" fill="${color}"/>`,
          );
        }
      }
    }
  });

  const strokeW = WEIGHT * u;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(totalW)} ${r2(totalH)}" width="${r2(totalW)}" height="${r2(totalH)}">`,
    `  <path d="${pathCmds.join(" ")}" fill="none" stroke="${color}" stroke-width="${r2(strokeW)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    ...circles.map((c) => `  ${c}`),
    `</svg>`,
  ].join("\n");
}

export interface WriteScriptOptions {
  color?: string;
  size?: number;
  fill?: boolean;
}

/**
 * Draws Lojban in the canonical Frames script onto a Canvas2D context,
 * wrapping on words and optionally repeating (joined by ".i") to fill the box.
 */
export function writeScript(
  ctx: CanvasRenderingContext2D,
  text: string,
  w: number,
  h: number,
  { color = COLORS.ink, size = 16, fill = true }: WriteScriptOptions = {},
): void {
  if (!(size > 0)) throw new Error(`script: bad size ${size}`);
  if (!Number.isFinite(w) || !Number.isFinite(h)) throw new Error(`script: bad box ${w} x ${h}`);
  const words = syllables(text).map((word) => layoutWord(word));
  if (words.length === 0) return;
  const stopSyllables = syllables(".i")[0];
  if (!stopSyllables) return;
  const stop = layoutWord(stopSyllables);
  const u = Math.min(size / 2, h / DEPTH);
  const leading = (DEPTH + LEAD) * u;
  const maxLines = Math.max(1, Math.floor((h + LEAD * u) / leading));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = WEIGHT * u;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const cap = (WEIGHT / 2) * u;
  let i = 0;
  let line = 0;
  let x = cap;

  for (;;) {
    if (!fill && i >= words.length) break;
    const k = i % (words.length + 1);
    const word = k === words.length ? stop : words[k];
    if (!word) break;
    const wide = word.width * u;
    if (wide + 2 * cap > w + 5e-4) break;
    if (x > cap && x + wide + cap > w + 5e-4) {
      line++;
      x = cap;
      if (line >= maxLines) break;
    }
    const y = cap + line * leading;
    const at = (p: Pt, dx: number): readonly [number, number] => [
      x + (p[0] + dx) * u,
      y + p[1] * u,
    ];
    ctx.beginPath();
    ctx.moveTo(x, y + u);
    ctx.lineTo(x + word.width * u, y + u);
    for (const { glyph, x: gx } of word.placed) {
      const dx = gx - word.start;
      for (const stroke of glyph.strokes) {
        stroke.forEach((s, idx) => {
          const a = at(s.a, dx);
          const b = at(s.b, dx);
          if (idx === 0) ctx.moveTo(a[0], a[1]);
          if (!s.arc) {
            ctx.lineTo(b[0], b[1]);
            return;
          }
          const [c1, c2] = controls(s);
          const p1 = at(c1, dx);
          const p2 = at(c2, dx);
          ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], b[0], b[1]);
        });
      }
    }
    ctx.stroke();
    for (const { glyph, x: gx } of word.placed) {
      if (!glyph.dot) continue;
      const [cx, cy] = at(glyph.dot, gx - word.start);
      ctx.beginPath();
      ctx.arc(cx, cy, DOT_RADIUS * u, 0, Math.PI * 2);
      ctx.fill();
    }
    x += wide + SPACE * u;
    i++;
  }
  ctx.restore();
}
