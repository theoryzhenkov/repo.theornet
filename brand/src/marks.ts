import { PROJECTS, type ProjectId } from "./projects";
import { COLORS, SEAL_RULES } from "./tokens";

export type Pt = readonly [number, number];

export interface Segment {
  readonly a: Pt;
  readonly b: Pt;
  readonly arc: boolean;
  readonly flip: boolean;
}

export interface Glyph {
  readonly segs: readonly Segment[];
  readonly dot: Pt | null;
}

type ShapeKind = "line" | "arc" | "arcFlip";
type RawSegment = readonly [number, number, number, number, ShapeKind];

const makeGlyph = (segs: readonly RawSegment[], dot: Pt | null): Glyph => ({
  segs: segs.map(([ax, ay, bx, by, shape]) => ({
    a: [ax, ay] as const,
    b: [bx, by] as const,
    arc: shape !== "line",
    flip: shape === "arcFlip",
  })),
  dot,
});

/**
 * Hand-drawn proposals for projects whose round-7 automated search did not land cleanly.
 */
export const PROPOSED = {
  "posthaste:1": makeGlyph(
    [
      [2, 0, 0, 0, "line"],
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 0, 1, 1, "arc"],
    ],
    null,
  ),
  "posthaste:2": makeGlyph(
    [
      [2, 0, 0, 0, "line"],
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
    ],
    [2, 1],
  ),
  "posthaste:3": makeGlyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 2, 2, 0, "line"],
      [0, 0, 1, 1, "arcFlip"],
    ],
    null,
  ),
  "graph:1": makeGlyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [1, 2, 2, 1, "arc"],
    ],
    [2, 0],
  ),
  "graph:2": makeGlyph(
    [
      [0, 0, 2, 0, "line"],
      [2, 0, 2, 2, "line"],
      [0, 0, 1, 1, "arc"],
    ],
    [0, 2],
  ),
  "graph:3": makeGlyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 1, 1, 1, "line"],
      [0, 2, 1, 2, "line"],
    ],
    [2, 1],
  ),
} as const satisfies Record<string, Glyph>;

/** Canonical pinned 3x3 lattice marks for theor and every project in the family. */
export const PICKS: Readonly<Record<ProjectId, Glyph>> = {
  theor: makeGlyph(
    [
      [1, 0, 0, 1, "arcFlip"],
      [0, 1, 2, 1, "line"],
      [2, 1, 1, 2, "arc"],
    ],
    [1 + Math.SQRT1_2, 1 - Math.SQRT1_2],
  ),
  schedule: makeGlyph(
    [
      [1, 0, 0, 1, "arcFlip"],
      [1, 2, 2, 1, "arcFlip"],
      [2, 1, 1, 0, "arc"],
      [1, 0, 1, 1, "line"],
      [1, 1, 2, 1, "line"],
    ],
    [1 - Math.SQRT1_2, 1 + Math.SQRT1_2],
  ),
  special: makeGlyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 2, 2, 1, "line"],
      [1, 0, 0, 0, "line"],
    ],
    null,
  ),
  call: makeGlyph(
    [
      [2, 0, 0, 0, "line"],
      [0, 0, 0, 2, "line"],
      [0, 2, 1, 1, "arcFlip"],
      [2, 1, 2, 0, "line"],
    ],
    [2, 2],
  ),
  cue: makeGlyph(
    [
      [1, 0, 2, 1, "arc"],
      [2, 1, 1, 2, "arcFlip"],
      [1, 2, 0, 1, "arc"],
    ],
    null,
  ),
  home: makeGlyph(
    [
      [0, 2, 2, 2, "line"],
      [2, 1, 1, 0, "line"],
      [1, 0, 0, 1, "line"],
    ],
    null,
  ),
  blank: makeGlyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 2, 2, 0, "line"],
      [2, 0, 0, 0, "line"],
    ],
    null,
  ),
  posthaste: PROPOSED["posthaste:1"],
  graph: PROPOSED["graph:1"],
  relay: makeGlyph(
    [
      [0, 0, 1, 0, "line"],
      [1, 0, 2, 1, "arcFlip"],
      [2, 2, 1, 2, "line"],
      [1, 2, 0, 1, "arcFlip"],
    ],
    [1, 1],
  ),
};

export function markByName(name: string): Glyph | undefined {
  if (Object.hasOwn(PICKS, name)) return PICKS[name as ProjectId];
  if (Object.hasOwn(PROPOSED, name)) return PROPOSED[name as keyof typeof PROPOSED];
  return undefined;
}

// ---- seal & vector geometry ------------------------------------------------------

export const SEAL = {
  ratio: SEAL_RULES.ratio,
  stroke: SEAL_RULES.stroke,
  knockout: SEAL_RULES.knockout,
} as const;

const KAPPA = 0.5523;

const corner = (s: Segment): Pt => (s.flip ? [s.b[0], s.a[1]] : [s.a[0], s.b[1]]);

function bezierControls(s: Segment): readonly [Pt, Pt] {
  const c = corner(s);
  return [
    [s.a[0] + (c[0] - s.a[0]) * KAPPA, s.a[1] + (c[1] - s.a[1]) * KAPPA],
    [s.b[0] + (c[0] - s.b[0]) * KAPPA, s.b[1] + (c[1] - s.b[1]) * KAPPA],
  ];
}

function pointOn(s: Segment, t: number): Pt {
  if (!s.arc) {
    return [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
  }
  const [p1, p2] = bezierControls(s);
  const u = 1 - t;
  return [
    u * u * u * s.a[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * s.b[0],
    u * u * u * s.a[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * s.b[1],
  ];
}

function tangentOn(s: Segment, t: number): Pt {
  if (!s.arc) {
    const dx = s.b[0] - s.a[0];
    const dy = s.b[1] - s.a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  }
  const [p1, p2] = bezierControls(s);
  const u = 1 - t;
  const dx =
    3 * u * u * (p1[0] - s.a[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (s.b[0] - p2[0]);
  const dy =
    3 * u * u * (p1[1] - s.a[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (s.b[1] - p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

function leaving(s: Segment, from: Pt): Pt {
  const atA = from[0] === s.a[0] && from[1] === s.a[1];
  const toward = s.arc ? corner(s) : atA ? s.b : s.a;
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

/** Lattice points that receive a square cap/corner fill (matching seal.js). */
export function glyphCorners(glyph: Glyph): Pt[] {
  const at = new Map<string, { p: Pt; ends: Array<{ dir: Pt; arc: boolean }> }>();
  for (const s of glyph.segs) {
    for (const p of [s.a, s.b]) {
      const key = `${p[0]},${p[1]}`;
      let entry = at.get(key);
      if (!entry) {
        entry = { p, ends: [] };
        at.set(key, entry);
      }
      entry.ends.push({ dir: leaving(s, p), arc: s.arc });
    }
  }
  return [...at.values()]
    .filter(({ ends }) => {
      if (ends.length === 1) return !ends[0]?.arc;
      const through = ends.some((e, i) =>
        ends.some((f, j) => j > i && e.dir[0] * f.dir[0] + e.dir[1] * f.dir[1] < -0.99),
      );
      return !through;
    })
    .map(({ p }) => p);
}

export interface SealFit {
  readonly centre: Pt;
  readonly radius: number;
}

const fitCache = new Map<string, SealFit>();

/**
 * Pure-math fixed-point fit matching seal.js: centres the glyph's ink bounding
 * box on the disc and computes the lattice radius so the stroked glyph (with
 * knockout width, square corners, and dot) reaches exactly `ratio` of the disc.
 */
export function sealFit(
  glyph: Glyph,
  ratio: number = SEAL.ratio,
  stroke: number = SEAL.stroke,
): SealFit {
  if (!(ratio > 0 && ratio < 1 && stroke > 0 && stroke < 0.25)) {
    throw new Error(`seal: bad proportions (ratio ${ratio}, stroke ${stroke})`);
  }
  const key = `${JSON.stringify(glyph)}|${ratio}|${stroke}`;
  const cached = fitCache.get(key);
  if (cached) return cached;

  const pts: Pt[] = glyph.segs.flatMap((s) =>
    Array.from({ length: 17 }, (_, i) => pointOn(s, i / 16)),
  );
  if (glyph.dot) pts.push(glyph.dot);
  if (pts.length === 0) throw new Error("seal: glyph has no geometry");

  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const centre: Pt = [
    (Math.min(...xs) + Math.max(...xs)) / 2,
    (Math.min(...ys) + Math.max(...ys)) / 2,
  ];

  const squares: Pt[] = [...glyphCorners(glyph), ...(glyph.dot ? [glyph.dot] : [])];
  const samples = glyph.segs.flatMap((s) =>
    Array.from({ length: 33 }, (_, i) => {
      const t = i / 32;
      const p = pointOn(s, t);
      const tan = tangentOn(s, t);
      return { p, n: [-tan[1], tan[0]] as Pt };
    }),
  );

  // Stroke half-width in lattice units is `stroke * knockout * radius`.
  let radius = 2;
  for (let pass = 0; pass < 24; pass++) {
    const half = stroke * SEAL.knockout * radius;
    let reach = 0;
    for (const { p, n } of samples) {
      for (const sign of [-1, 1] as const) {
        const rx = p[0] + sign * n[0] * half - centre[0];
        const ry = p[1] + sign * n[1] * half - centre[1];
        reach = Math.max(reach, Math.hypot(rx, ry));
      }
    }
    for (const q of squares) {
      for (const sx of [-1, 1] as const) {
        for (const sy of [-1, 1] as const) {
          const rx = q[0] + sx * half - centre[0];
          const ry = q[1] + sy * half - centre[1];
          reach = Math.max(reach, Math.hypot(rx, ry));
        }
      }
    }
    if (!reach) throw new Error("seal: glyph draws no ink");
    radius = reach / ratio;
  }

  const result: SealFit = { centre, radius };
  fitCache.set(key, result);
  return result;
}

export interface SealGeometry {
  readonly size: number;
  readonly width: number;
  readonly cut: number;
  readonly ratio: number;
  readonly stroke: number;
  readonly map: (p: Pt) => readonly [number, number];
}

export function sealGeometry(
  glyph: Glyph,
  size: number,
  { ratio = SEAL.ratio, stroke = SEAL.stroke }: { ratio?: number; stroke?: number } = {},
): SealGeometry {
  const { centre, radius } = sealFit(glyph, ratio, stroke);
  const scale = size / 2 / radius;
  const width = stroke * size;
  return {
    size,
    width,
    cut: width * SEAL.knockout,
    ratio,
    stroke,
    map: (p) => [size / 2 + (p[0] - centre[0]) * scale, size / 2 + (p[1] - centre[1]) * scale],
  };
}

const r2 = (n: number): string => Number(n.toFixed(3)).toString();

export interface GlyphSvgParts {
  readonly pathData: string;
  readonly squares: ReadonlyArray<{ x: number; y: number; size: number }>;
}

export function glyphSvgParts(glyph: Glyph, geo: SealGeometry, width: number): GlyphSvgParts {
  const cmds: string[] = [];
  let at: Pt | null = null;
  for (const s of glyph.segs) {
    const a = geo.map(s.a);
    const b = geo.map(s.b);
    if (!at || at[0] !== s.a[0] || at[1] !== s.a[1]) {
      cmds.push(`M${r2(a[0])} ${r2(a[1])}`);
    }
    if (s.arc) {
      const c = geo.map(corner(s));
      const c1x = a[0] + (c[0] - a[0]) * KAPPA;
      const c1y = a[1] + (c[1] - a[1]) * KAPPA;
      const c2x = b[0] + (c[0] - b[0]) * KAPPA;
      const c2y = b[1] + (c[1] - b[1]) * KAPPA;
      cmds.push(`C${r2(c1x)} ${r2(c1y)} ${r2(c2x)} ${r2(c2y)} ${r2(b[0])} ${r2(b[1])}`);
    } else {
      cmds.push(`L${r2(b[0])} ${r2(b[1])}`);
    }
    at = s.b;
  }

  const pts: Pt[] = [...glyphCorners(glyph), ...(glyph.dot ? [glyph.dot] : [])];
  const squares = pts.map((p) => {
    const [x, y] = geo.map(p);
    return { x: x - width / 2, y: y - width / 2, size: width };
  });

  return { pathData: cmds.join(" "), squares };
}

function resolveGlyph(target: string | Glyph): { glyph: Glyph; id?: ProjectId } {
  if (typeof target !== "string") return { glyph: target };
  const found = markByName(target);
  if (!found) throw new Error(`brand: unknown mark "${target}"`);
  return {
    glyph: found,
    id: Object.hasOwn(PROJECTS, target) ? (target as ProjectId) : undefined,
  };
}

function glyphElements(parts: GlyphSvgParts, color: string, width: number): string {
  const path = `<path d="${parts.pathData}" fill="none" stroke="${color}" stroke-width="${r2(width)}" stroke-linecap="butt" stroke-linejoin="bevel"/>`;
  const rects = parts.squares
    .map(
      (sq) =>
        `<rect x="${r2(sq.x)}" y="${r2(sq.y)}" width="${r2(sq.size)}" height="${r2(sq.size)}" fill="${color}"/>`,
    )
    .join("");
  return `${path}${rects}`;
}

export interface MarkSvgOptions {
  /** ViewBox square size in px (default 64). */
  size?: number;
  /** Stroke and dot color (default "currentColor"). */
  color?: string;
  /** Fill ratio inside the square (default 0.78). */
  ratio?: number;
  /** Stroke width as a fraction of size (default 1/9). */
  stroke?: number;
}

/**
 * Renders a bare 3x3 lattice mark as a standalone SVG (no surrounding disc).
 * Ideal for icons, inline badges, and Elyx vector assets.
 */
export function renderMarkSvg(
  target: string | Glyph,
  { size = 64, color = "currentColor", ratio = 0.78, stroke = 1 / 9 }: MarkSvgOptions = {},
): string {
  const { glyph } = resolveGlyph(target);
  const geo = sealGeometry(glyph, size, { ratio, stroke });
  const parts = glyphSvgParts(glyph, geo, geo.width);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    `  ${glyphElements(parts, color, geo.width)}`,
    `</svg>`,
  ].join("\n");
}

export interface SealSvgOptions {
  /** ViewBox square size in px (default 64). */
  size?: number;
  /** Disc fill color; defaults to the project's canonical color (or cobalt). */
  disc?: string;
  /**
   * Optional ink color for the glyph. Omit (or pass "knockout") to punch the
   * glyph cleanly through the disc with an SVG mask so the underlying page shows through.
   */
  cut?: "knockout" | string;
  ratio?: number;
  stroke?: number;
}

/**
 * Renders the canonical theor.net seal: a disc with the mark knocked out
 * (or filled with `cut`), following the exact 0.62 / (1/12) / 1.08 geometry.
 */
export function renderSealSvg(
  target: string | Glyph,
  {
    size = 64,
    disc,
    cut = "knockout",
    ratio = SEAL.ratio,
    stroke = SEAL.stroke,
  }: SealSvgOptions = {},
): string {
  const { glyph, id } = resolveGlyph(target);
  const discColor = disc ?? (id ? PROJECTS[id].color : COLORS.cobalt);
  const geo = sealGeometry(glyph, size, { ratio, stroke });
  const r = size / 2;

  if (cut === "knockout") {
    const parts = glyphSvgParts(glyph, geo, geo.cut);
    const maskId = `seal-${id ?? "mark"}`;
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
      `  <defs>`,
      `    <mask id="${maskId}">`,
      `      <rect width="${size}" height="${size}" fill="#ffffff"/>`,
      `      ${glyphElements(parts, "#000000", geo.cut)}`,
      `    </mask>`,
      `  </defs>`,
      `  <circle cx="${r2(r)}" cy="${r2(r)}" r="${r2(r)}" fill="${discColor}" mask="url(#${maskId})"/>`,
      `</svg>`,
    ].join("\n");
  }

  const parts = glyphSvgParts(glyph, geo, geo.cut);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    `  <circle cx="${r2(r)}" cy="${r2(r)}" r="${r2(r)}" fill="${discColor}"/>`,
    `  ${glyphElements(parts, cut, geo.cut)}`,
    `</svg>`,
  ].join("\n");
}
