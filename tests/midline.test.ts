import { describe, expect, test } from "bun:test";
import type { Seg } from "../brand/lab/sketches/d/lojban.js";
import { syllables, TEXTS } from "../brand/lab/sketches/d/lojban.js";
import {
  ALPHABETS,
  DOT_RADIUS,
  extent,
  GAP,
  layout,
  type MidGlyph,
  measure,
  pointOn,
  SET_NAMES,
  syllableGlyph,
  VOICED,
  WEIGHT,
  write,
} from "../brand/lab/sketches/d/midline.js";
import { PICKS } from "../brand/lab/sketches/shared/picks.js";

type Pt = [number, number];
const CONSONANTS = [..."bcdfgjklmnprstvxz'", ""];
const VOWELS = [..."aeiouy", ""];

const corner = (s: Seg): Pt => (s.flip ? [s.b[0], s.a[1]] : [s.a[0], s.b[1]]);
const unit = (from: Pt, to: Pt): Pt => {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return [(to[0] - from[0]) / d, (to[1] - from[1]) / d];
};
/** The direction a segment leaves its start, and arrives at its end. */
const leaves = (s: Seg): Pt => unit(s.a, s.arc ? corner(s) : s.b);
const arrives = (s: Seg): Pt => unit(s.arc ? corner(s) : s.a, s.b);
const samples = (segs: Seg[], n = 48) =>
  segs.flatMap((s) => Array.from({ length: n + 1 }, (_, i) => pointOn(s, i / n)));
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const same = (p: Pt | undefined, q: Pt | undefined) => !!p && !!q && dist(p, q) < 1e-9;

for (const set of SET_NAMES) {
  const abc = ALPHABETS[set];
  if (!abc) throw new Error(`no set ${set}`);
  const shapes: [string, Seg[][], "above" | "below"][] = [
    ...Object.entries(abc.letters).map(([c, l]): [string, Seg[][], "above"] => [
      c,
      l.strokes,
      "above",
    ]),
    ...Object.entries(abc.vowels).map(([v, s]): [string, Seg[][], "below"] => [v, s, "below"]),
  ];

  describe(`midline ${set}`, () => {
    test.each(shapes)("%s is drawn from the kit, in its own zone", (_, strokes, zone) => {
      for (const stroke of strokes) {
        stroke.forEach((s, i) => {
          // Only horizontals, verticals and circular quarter arcs.
          const dx = Math.abs(s.b[0] - s.a[0]);
          const dy = Math.abs(s.b[1] - s.a[1]);
          if (s.arc) expect(dx).toBeCloseTo(dy);
          else expect(dx === 0 || dy === 0).toBe(true);
          // Nothing runs along the line itself.
          expect(!s.arc && s.a[1] === 1 && s.b[1] === 1).toBe(false);
          // Each join is a tangent or a right angle, never a switchback.
          const next = stroke[i + 1];
          if (next) {
            const [p, q] = [arrives(s), leaves(next)];
            const dot = p[0] * q[0] + p[1] * q[1];
            expect(Math.abs(dot) < 1e-9 || dot > 1 - 1e-9).toBe(true);
          }
        });
        // Above the line or below it, and touching it only at a stroke's ends
        // (a tangent meet hugs the line for a little way).
        const ends = [stroke[0]?.a, stroke[stroke.length - 1]?.b];
        for (const p of samples(stroke)) {
          expect(zone === "above" ? p[1] <= 1 + 1e-9 : p[1] >= 1 - 1e-9).toBe(true);
          if (Math.abs(p[1] - 1) < 0.02)
            expect(ends.some((e) => e && dist(e, p) < 0.25)).toBe(true);
        }
      }
    });

    test("no stroke crosses itself (a ring may close)", () => {
      for (const [, strokes] of shapes) {
        for (const stroke of strokes) {
          const pts = samples(stroke, 24);
          const closed = same(stroke[0]?.a, stroke[stroke.length - 1]?.b);
          for (let i = 0; i < pts.length; i++)
            for (let j = i + 12; j < pts.length; j++) {
              if (closed && i < 3 && j > pts.length - 4) continue;
              expect(dist(pts[i] as Pt, pts[j] as Pt)).toBeGreaterThan(0.05);
            }
        }
      }
    });

    test("every syllable draws, and no two look the same", () => {
      // Each segment by its ends in either order, and its corner if it bends.
      const key = (g: MidGlyph) =>
        `${g.strokes
          .flat()
          .map((s) => {
            const ends = [String(s.a), String(s.b)].sort().join(">");
            return s.arc ? `${ends}@${corner(s)}` : ends;
          })
          .sort()
          .join(";")}|${g.dot ?? ""}`;
      const seen = new Map<string, string>();
      for (const c of CONSONANTS)
        for (const v of VOWELS) {
          if (!c && !v) continue;
          const k = key(syllableGlyph(c, v, set));
          expect(seen.get(k)).toBeUndefined();
          seen.set(k, c + v);
        }
      expect(seen.size).toBe(19 * 7 - 1);
    });

    test.each(Object.keys(VOICED))("%s's voicing dot sits clear of the ink and the line", (c) => {
      for (const v of VOWELS) {
        const g = syllableGlyph(c, v, set);
        const [lo, hi] = extent(g);
        const line: Seg = { a: [lo - 0.35, 1], b: [hi + 0.35, 1], arc: false, flip: false };
        const ink = samples([...g.strokes.flat(), line]);
        const room = Math.min(...ink.map((p) => dist(p, g.dot as Pt)));
        expect(room - DOT_RADIUS - WEIGHT / 2).toBeGreaterThan(0.15);
      }
    });

    test("neighbouring syllables keep a clear gap", () => {
      const ink = (g: MidGlyph, dx: number): Pt[] => {
        const pts = samples(g.strokes.flat(), 16).map((p): Pt => [p[0] + dx, p[1]]);
        return g.dot ? [...pts, [g.dot[0] + dx, g.dot[1]]] : pts;
      };
      for (const word of syllables(Object.values(TEXTS).join(" .i "))) {
        const { placed } = layout(word, set);
        for (let i = 1; i < placed.length; i++) {
          const [a, b] = [placed[i - 1], placed[i]];
          if (!a || !b) continue;
          const [p, q] = [ink(a.glyph, a.x), ink(b.glyph, b.x)];
          const near = Math.min(...p.flatMap((m) => q.map((n) => dist(m, n))));
          expect(near).toBeGreaterThanOrEqual(GAP - 1e-9);
        }
      }
    });

    test("text written into its measured box stays on one line, inside it", () => {
      // A stand-in canvas that records every point drawn.
      const drawn: Pt[] = [];
      class Path {
        moveTo(x: number, y: number) {
          drawn.push([x, y]);
        }
        lineTo(x: number, y: number) {
          drawn.push([x, y]);
        }
        bezierCurveTo(...p: number[]) {
          drawn.push([p[4] ?? 0, p[5] ?? 0]);
        }
      }
      Object.assign(globalThis, { Path2D: Path });
      const ctx = {
        save() {},
        restore() {},
        stroke() {},
        beginPath() {},
        fill() {},
        arc(x: number, y: number) {
          drawn.push([x, y]);
        },
      };
      for (const text of Object.values(TEXTS)) {
        drawn.length = 0;
        const size = 30;
        const box = measure(text, size, set);
        write(ctx as unknown as CanvasRenderingContext2D, text, box.w, box.h, {
          size,
          fill: false,
          set,
        });
        const cap = (WEIGHT / 2) * (size / 2);
        const xs = drawn.map((p) => p[0]);
        const ys = drawn.map((p) => p[1]);
        expect(Math.min(...xs)).toBeGreaterThanOrEqual(cap - 1e-6);
        expect(Math.max(...xs)).toBeLessThanOrEqual(box.w - cap + 1e-6);
        expect(Math.max(...ys)).toBeLessThanOrEqual(box.h - cap + 1e-6);
        // Every word was drawn: the last word's line end is the box's right edge.
        expect(Math.max(...xs)).toBeCloseTo(box.w - cap);
      }
    });

    test("theor's mark is vi: f with its dot over i, on a line just as long", () => {
      const word = syllables("vi")[0];
      if (!word) throw new Error("no word");
      const { placed, start, end } = layout(word, set);
      expect([start, end]).toEqual([0, 2]);
      const g = placed[0]?.glyph;
      if (!g) throw new Error("no glyph");
      const bar: Seg = { a: [0, 1], b: [2, 1], arc: false, flip: false };
      const norm = (segs: Seg[]) => segs.map((s) => JSON.stringify(s)).sort();
      expect(norm([...g.strokes.flat(), bar])).toEqual(norm(PICKS.theor?.segs ?? []));
      expect(g.dot).toEqual(PICKS.theor?.dot ?? null);
    });
  });
}
