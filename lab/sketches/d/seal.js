// The seal: the theor mark knocked out of a disc, drawn from the glyph's
// geometry instead of its pixels, so it can be rendered at any fidelity and
// in any of D's media. Proportions follow three rules (see the seal page):
//
//   size    the middle of the glyph's ink, dot included, is the middle of the
//           disc, and the ink reaches RATIO of its radius
//   weight  the stroke is STROKE of the disc, so it still holds at 16 px
//   cut     a knocked-out stroke is drawn KNOCKOUT thicker, since light on a
//           dark ground reads thinner than it is

import { clamp, fbm, noise, rng } from "../shared/kit.js";
import { drawCells } from "../shared/marks.js";
import { markByName } from "../shared/picks.js";

export const SEAL = { ratio: 0.62, stroke: 1 / 12, knockout: 1.08 };

const KAPPA = 0.5523; // quarter arcs as cubic Béziers, as in marks.js
const LIME = "#c9f03a";
const INK = "#141414";
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

const corner = (s) => (s.flip ? [s.b[0], s.a[1]] : [s.a[0], s.b[1]]);

function pointOn(s, t) {
  if (!s.arc) return [s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t];
  const c = corner(s);
  const p1 = [s.a[0] + (c[0] - s.a[0]) * KAPPA, s.a[1] + (c[1] - s.a[1]) * KAPPA];
  const p2 = [s.b[0] + (c[0] - s.b[0]) * KAPPA, s.b[1] + (c[1] - s.b[1]) * KAPPA];
  const u = 1 - t;
  return [0, 1].map(
    (i) => u * u * u * s.a[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * s.b[i],
  );
}

/**
 * Where the glyph sits in a disc of size `size` (px). The middle of its ink's
 * bounding box, dot included, goes to the middle of the disc, so a ring or a
 * frame sits on the disc's centre. The drawn ink, at the cut width, with its
 * corner squares and dot, then reaches exactly `ratio` of the disc's radius
 * from there. A dot that would sit outside the body and pull the ring off
 * centre belongs inside it (schedule's is in the clock's gap). Returns a
 * lattice → px mapping and the stroke widths.
 */
export function geometry(glyph, size, { ratio = SEAL.ratio, stroke = SEAL.stroke } = {}) {
  if (!(ratio > 0 && ratio < 1 && stroke > 0 && stroke < 0.25))
    throw new Error(`seal: bad proportions (ratio ${ratio}, stroke ${stroke})`);
  const { centre, radius } = fit(glyph, ratio, stroke);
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

const fits = new Map();

/**
 * The glyph's centre and the disc radius, in lattice units, for which the
 * drawn glyph reaches `ratio` of the radius. The stroke grows with the disc,
 * so this is a fixed point: draw the glyph, measure how far its ink reaches
 * from the centre, rescale, repeat. Measured, not estimated, so corner squares
 * and the dot's corners all count. Depends only on the glyph and the
 * proportions, never on the size drawn, so it is cached.
 */
function fit(glyph, ratio, stroke) {
  const key = `${JSON.stringify(glyph)}|${ratio}|${stroke}`;
  const known = fits.get(key);
  if (known) return known;
  const n = 384;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const pts = glyph.segs.flatMap((s) => Array.from({ length: 9 }, (_, i) => pointOn(s, i / 8)));
  if (glyph.dot) pts.push(glyph.dot);
  const lo = [0, 1].map((i) => Math.min(...pts.map((p) => p[i])));
  const hi = [0, 1].map((i) => Math.max(...pts.map((p) => p[i])));
  const centre = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
  let radius = 2;
  for (let pass = 0; pass < 16; pass++) {
    const scale = n / 2 / radius;
    const geo = {
      map: (p) => [n / 2 + (p[0] - centre[0]) * scale, n / 2 + (p[1] - centre[1]) * scale],
    };
    ctx.clearRect(0, 0, n, n);
    ctx.strokeStyle = ctx.fillStyle = "#000";
    drawGlyph(ctx, glyph, geo, stroke * n * SEAL.knockout);
    const alpha = ctx.getImageData(0, 0, n, n).data;
    let reach = 0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (alpha[(y * n + x) * 4 + 3] < 128) continue;
        reach = Math.max(reach, Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2));
      }
    }
    if (!reach) throw new Error("seal: the glyph draws no ink");
    // Pixel centres: the ink's true edge is half a pixel further out.
    radius *= (reach + 0.5) / (ratio * (n / 2));
  }
  const result = { centre, radius };
  fits.set(key, result);
  return result;
}

/** The direction a segment leaves `from` (one of its ends) in, as a unit vector. */
function leaving(s, from) {
  const atA = from[0] === s.a[0] && from[1] === s.a[1];
  const toward = s.arc ? corner(s) : atA ? s.b : s.a;
  const d = [toward[0] - from[0], toward[1] - from[1]];
  const len = Math.hypot(d[0], d[1]);
  return [d[0] / len, d[1] / len];
}

/**
 * The lattice points that get a square, as the pixel glyphs have:
 *   - the free end of a straight line (a square cap); an arc's free end stays
 *     cut square to its own curve, so a ring stays round
 *   - a corner, where segments meet at an angle and the join would notch
 * Not where the stroke passes straight through, as the rim of a clock does
 * where a hand meets it: a square there would put a bump on the rim.
 */
function corners(glyph) {
  const at = new Map();
  for (const s of glyph.segs) {
    for (const p of [s.a, s.b]) {
      const key = `${p}`;
      if (!at.has(key)) at.set(key, { p, ends: [] });
      at.get(key).ends.push({ dir: leaving(s, p), arc: s.arc });
    }
  }
  return [...at.values()]
    .filter(({ ends }) => {
      if (ends.length === 1) return !ends[0].arc;
      const through = ends.some((e, i) =>
        ends.some((f, j) => j > i && e.dir[0] * f.dir[0] + e.dir[1] * f.dir[1] < -0.99),
      );
      return !through;
    })
    .map(({ p }) => p);
}

/** Restricts drawing to the disc until the matching ctx.restore(). */
function clipDisc(ctx, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
}

/** Draws the glyph (stroke and dot) in the current fill/stroke colour. */
export function drawGlyph(ctx, glyph, geo, width) {
  ctx.lineWidth = width;
  ctx.lineCap = "butt";
  ctx.lineJoin = "bevel";
  ctx.beginPath();
  let at = null;
  for (const s of glyph.segs) {
    const a = geo.map(s.a);
    const b = geo.map(s.b);
    if (!at || at[0] !== s.a[0] || at[1] !== s.a[1]) ctx.moveTo(a[0], a[1]);
    if (s.arc) {
      const c = geo.map(corner(s));
      ctx.bezierCurveTo(
        a[0] + (c[0] - a[0]) * KAPPA,
        a[1] + (c[1] - a[1]) * KAPPA,
        b[0] + (c[0] - b[0]) * KAPPA,
        b[1] + (c[1] - b[1]) * KAPPA,
        b[0],
        b[1],
      );
    } else ctx.lineTo(b[0], b[1]);
    at = s.b;
  }
  ctx.stroke();
  // A square on every lattice point a segment starts or ends at, as the pixel
  // glyphs have: free ends get square caps, joints are filled, and nothing
  // pokes out where a diagonal leaves a corner.
  for (const end of corners(glyph)) {
    const [x, y] = geo.map(end);
    ctx.fillRect(x - width / 2, y - width / 2, width, width);
  }
  if (glyph.dot) {
    const [x, y] = geo.map(glyph.dot);
    ctx.fillRect(x - width / 2, y - width / 2, width, width);
  }
}

function disc(ctx, size, paint, inset = 0) {
  ctx.fillStyle = paint;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - inset, 0, Math.PI * 2);
  ctx.fill();
}

/** Cuts the glyph out of whatever is drawn so far, with an optional offset. */
function punch(ctx, glyph, geo, width = geo.cut, dx = 0, dy = 0) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.translate(dx, dy);
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#000";
  drawGlyph(ctx, glyph, geo, width);
  ctx.restore();
}

/** A layer of its own, at device resolution, for treatments that composite. */
function layer(size, dpr, read = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.round(size * dpr);
  const ctx = canvas.getContext("2d", { willReadFrequently: read });
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas, ctx };
}

/** The glyph's cut, sampled on an n x n grid (1 = cut). */
function cutCells(glyph, geo, n) {
  const small = document.createElement("canvas");
  small.width = small.height = n;
  const sctx = small.getContext("2d", { willReadFrequently: true });
  const k = n / geo.size;
  sctx.scale(k, k);
  sctx.strokeStyle = sctx.fillStyle = "#000";
  drawGlyph(sctx, glyph, geo, geo.cut);
  const alpha = sctx.getImageData(0, 0, n, n).data;
  const cells = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) cells[i] = alpha[i * 4 + 3] > 110 ? 1 : 0;
  return cells;
}

/** A grid of at most one cell per device pixel, so small sizes stay legible. */
function cellsFor(wanted, geo, env) {
  return Math.max(8, Math.min(wanted, Math.floor(geo.size * env.dpr)));
}

/**
 * A disc whose rim is eaten away by noise, on an n x n grid: `ink` is what
 * is left, `lichen` grows in the gaps. Lichen may spill 4% past the rim; the
 * ink stays inside it.
 */
function erosion(n, seed) {
  const nz = noise(seed);
  const ink = new Uint8Array(n * n);
  const lichen = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const d = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2);
      if (d > 1.04) continue;
      const edge = clamp((d - 0.84) / 0.2); // 0 inside, 1 at the rim
      const f = fbm(nz, (x / n) * 12, (y / n) * 12, 3);
      if (edge === 0 || f > 0.3 + edge * 0.38) ink[i] = d <= 1 ? 1 : 0;
      else if (f > 0.24 + edge * 0.3) lichen[i] = 1;
    }
  }
  return { ink, lichen };
}

/** Runs f(x, y, alpha) → alpha over every inked device pixel of a layer. */
function perPixel(target, f) {
  const px = target.canvas.width;
  const image = target.ctx.getImageData(0, 0, px, px);
  const d = image.data;
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      const i = (y * px + x) * 4 + 3;
      if (d[i]) d[i] = f(x, y, d[i]);
    }
  }
  target.ctx.putImageData(image, 0, 0);
}

/**
 * Riso grain: knock out specks, denser where a coarse noise says the ink ran
 * thin. Measured in CSS pixels, so it looks the same at any dpr.
 */
function grain(target, seed, dpr) {
  const n = noise(seed);
  perPixel(target, (x, y, a) => {
    const speck = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 1000) / 1000;
    if (speck >= 0.19) return a; // above the densest grain: never a speck
    const thin = fbm(n, x / dpr / 60, y / dpr / 60, 3);
    return speck < 0.03 + 0.16 * clamp((thin - 0.5) * 3) ? 0 : a;
  });
}

/** Shading of a sphere lit from the top left, for a point at (u, v) in [-1, 1]. */
function light(u, v) {
  const r2 = u * u + v * v;
  if (r2 > 1) return -1;
  const z = Math.sqrt(1 - r2);
  return clamp(-0.42 * u - 0.5 * v + 0.76 * z);
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => Number.parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => Number.parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}

// ---- treatments -----------------------------------------------------------------

const TREATMENTS = {
  /** The master: a flat disc and a clean cut. */
  flat(ctx, glyph, geo, o) {
    disc(ctx, geo.size, o.color);
    punch(ctx, glyph, geo);
  },

  /** The master on a coarse pixel grid: the small-size and pixel-type version. */
  pixel(ctx, glyph, geo, o, env) {
    const n = cellsFor(o.cells || 40, geo, env);
    const cut = cutCells(glyph, geo, n);
    const cells = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2);
        cells[y * n + x] = d <= n / 2 && !cut[y * n + x] ? 1 : 0;
      }
    }
    drawCells(ctx, cells, 0, 0, geo.size, o.color, n);
  },

  /** The disc as a lit sphere in two inks, ordered dither, a lime glint. */
  dither(ctx, glyph, geo, o, env) {
    const n = cellsFor(o.cells || 120, geo, env);
    const cut = cutCells(glyph, geo, n);
    const ink = new Uint8Array(n * n);
    const shade = new Uint8Array(n * n);
    const glint = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        const l = light((x + 0.5) / (n / 2) - 1, (y + 0.5) / (n / 2) - 1);
        if (l < 0 || cut[i]) continue;
        const threshold = (BAYER[(y % 8) * 8 + (x % 8)] + 0.5) / 64;
        const v = 0.12 + 0.88 * l;
        if (v > 0.993 && threshold < 0.75) glint[i] = 1;
        else if (v > threshold) ink[i] = 1;
        else shade[i] = 1;
      }
    }
    drawCells(ctx, shade, 0, 0, geo.size, mix(o.color, INK, 0.62), n);
    drawCells(ctx, ink, 0, 0, geo.size, o.color, n);
    drawCells(ctx, glint, 0, 0, geo.size, LIME, n);
  },

  /** Engraved like a coin: lines that thicken into shadow, a rim, a contour. */
  engrave(ctx, glyph, geo, o) {
    const { size } = geo;
    const gap = size / 56;
    const r = size / 2;
    const step = Math.max(0.5, size / 400);
    clipDisc(ctx, size);
    ctx.fillStyle = o.color;
    // One filled band per line: top edge left to right, bottom edge back.
    for (let k = 0; k * gap < size; k++) {
      const y0 = (k + 0.5) * gap;
      const v = (y0 - r) / r;
      if (Math.abs(v) >= 1) continue;
      const half = Math.sqrt(1 - v * v) * r;
      const top = [];
      const bottom = [];
      for (let x = r - half; x <= r + half; x += step) {
        const u = (x - r) / r;
        const l = Math.max(0, light(u, v));
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const mid = y0 + v * (1 - z) * gap * 1.6; // lines follow the dome
        const t = gap * (0.3 + 0.62 * (1 - l));
        top.push([x, mid - t / 2]);
        bottom.push([x, mid + t / 2]);
      }
      ctx.beginPath();
      for (const [x, y] of top) ctx.lineTo(x, y);
      for (let b = bottom.length - 1; b >= 0; b--) ctx.lineTo(bottom[b][0], bottom[b][1]);
      ctx.fill();
    }
    ctx.restore();
    ctx.lineWidth = size / 70;
    ctx.strokeStyle = o.color;
    ctx.beginPath();
    ctx.arc(r, r, r - ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.stroke();
    // A solid band around the cut, then the cut: a hairline contour remains.
    ctx.strokeStyle = ctx.fillStyle = o.color;
    drawGlyph(ctx, glyph, geo, geo.cut + size / 40);
    punch(ctx, glyph, geo);
  },

  /** Two riso layers slightly out of register, with paper grain. */
  riso(ctx, glyph, geo, o, env) {
    const { size } = geo;
    const { dpr } = env;
    const offset = size * 0.022;
    const under = layer(size, dpr);
    disc(under.ctx, size, o.accent || LIME);
    punch(under.ctx, glyph, geo);
    const top = layer(size, dpr);
    disc(top.ctx, size, o.color);
    punch(top.ctx, glyph, geo);
    // The lime layer shows only where the cobalt one misses it. Both are
    // composed on a layer of their own, so the grain pass below works in that
    // layer's pixels, whatever transform the page's canvas has.
    const print = layer(size, dpr, true);
    print.ctx.drawImage(under.canvas, offset, offset * 0.6, size, size);
    print.ctx.drawImage(top.canvas, 0, 0, size, size);
    grain(print, `riso:${o.seed}`, dpr);
    ctx.drawImage(print.canvas, 0, 0, size, size);
  },

  /** theor: the riso print, overgrown. Eroded rim, lichen, two layers, grain. */
  overgrown(ctx, glyph, geo, o, env) {
    const { size } = geo;
    const { dpr } = env;
    const n = cellsFor(o.cells || 96, geo, env);
    const { ink, lichen } = erosion(n, `overgrown:${o.seed}`);
    const offset = size * 0.02;
    const under = layer(size, dpr);
    drawCells(under.ctx, ink, 0, 0, size, o.accent || LIME, n);
    punch(under.ctx, glyph, geo);
    const top = layer(size, dpr);
    drawCells(top.ctx, ink, 0, 0, size, o.color, n);
    punch(top.ctx, glyph, geo);
    const print = layer(size, dpr, true);
    drawCells(print.ctx, lichen, 0, 0, size, "#6fa83a", n);
    print.ctx.drawImage(under.canvas, offset, offset * 0.6, size, size);
    print.ctx.drawImage(top.canvas, 0, 0, size, size);
    grain(print, `overgrown:${o.seed}`, dpr);
    ctx.drawImage(print.canvas, 0, 0, size, size);
  },

  /** posthaste: a rubber postmark, inked in a hurry. Mottled ink, a ring, voids. */
  stamp(ctx, glyph, geo, o, env) {
    const { size } = geo;
    const r = size / 2;
    const print = layer(size, env.dpr, true);
    disc(print.ctx, size, o.color);
    // The postmark's inner ring, cut out.
    print.ctx.save();
    print.ctx.globalCompositeOperation = "destination-out";
    print.ctx.lineWidth = size / 55;
    print.ctx.beginPath();
    print.ctx.arc(r, r, r * 0.89, 0, Math.PI * 2);
    print.ctx.stroke();
    print.ctx.restore();
    punch(print.ctx, glyph, geo);
    // Rubber on paper: the ink pools and thins, and skips where the stamp
    // did not press, mostly on one side.
    const n = noise(`stamp:${o.seed}`);
    const dpr = env.dpr;
    perPixel(print, (x, y, a) => {
      const u = x / dpr;
      const v = y / dpr;
      const pool = fbm(n, u / 9, v / 9, 3);
      const press = fbm(n, u / 40 + 30, v / 40, 2) + (u / size) * 0.35;
      if (press < 0.42 && pool < 0.55) return 0;
      return a * (0.68 + 0.32 * pool);
    });
    ctx.drawImage(print.canvas, 0, 0, size, size);
  },

  /** schedule: a meadow. Blades of grass leaning in a slow wind. */
  grass(ctx, glyph, geo, o) {
    const { size } = geo;
    const r = size / 2;
    const deep = mix(o.color, INK, 0.55);
    clipDisc(ctx, size);
    ctx.fillStyle = deep;
    ctx.fillRect(0, 0, size, size);
    const wind = noise(`grass:${o.seed}`);
    const random = rng(`grass-blades:${o.seed}`);
    const tints = [o.color, mix(o.color, "#9bd84e", 0.45), mix(o.color, "#c9ea5c", 0.75)];
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(0.8, size / 160);
    // One path per tint, so the cost is three strokes whatever the size.
    const paths = tints.map(() => new Path2D());
    const count = Math.round((size * size) / 14);
    for (let i = 0; i < count; i++) {
      const x = random() * size;
      const y = random() * size;
      const roll = random();
      const length = (size / 26) * (0.6 + random() * 0.7);
      if (Math.hypot(x - r, y - r) > r + length) continue;
      const gust = fbm(wind, x / 40, y / 40, 3);
      const lean = -0.45 + gust * 0.9;
      const path = paths[Math.min(2, Math.floor(gust * 2.4 + roll * 0.8))];
      path.moveTo(x, y);
      path.lineTo(x + Math.sin(lean) * length, y - Math.cos(lean) * length);
    }
    paths.forEach((path, i) => {
      ctx.strokeStyle = tints[i];
      ctx.stroke(path);
    });
    ctx.restore();
    punch(ctx, glyph, geo);
  },

  /** special: a technical drawing. Hatched section, a rim, the cut outlined. */
  hatch(ctx, glyph, geo, o) {
    const { size } = geo;
    const r = size / 2;
    const hair = Math.max(1, size / 180);
    clipDisc(ctx, size);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = hair;
    const gap = size / 42;
    ctx.beginPath();
    for (let k = -size; k < size; k += gap) {
      ctx.moveTo(k, size);
      ctx.lineTo(k + size, 0);
    }
    ctx.stroke();
    ctx.restore();
    ctx.lineWidth = Math.max(1.2, size / 60);
    ctx.strokeStyle = o.color;
    ctx.beginPath();
    ctx.arc(r, r, r - ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.stroke();
    // A solid hairline round the cut, like the outline of a drafted part.
    ctx.strokeStyle = ctx.fillStyle = o.color;
    drawGlyph(ctx, glyph, geo, geo.cut + hair * 2);
    punch(ctx, glyph, geo);
  },

  /** call: a video signal. Scanlines, a vignette, colour fringes at the cut. */
  scanline(ctx, glyph, geo, o) {
    const { size } = geo;
    const r = size / 2;
    disc(ctx, size, o.color);
    const fringe = Math.max(1, size / 110);
    for (const [shift, color] of [
      [-fringe, "#ff5a7a"],
      [fringe, "#5ae0ff"],
    ]) {
      ctx.save();
      ctx.translate(shift, 0);
      ctx.strokeStyle = ctx.fillStyle = color;
      drawGlyph(ctx, glyph, geo, geo.cut);
      ctx.restore();
    }
    punch(ctx, glyph, geo);
    clipDisc(ctx, size);
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = mix(o.color, INK, 0.4);
    const pitch = Math.max(2, size / 70);
    for (let y = 0; y < size; y += pitch) ctx.fillRect(0, y, size, pitch * 0.38);
    const glow = ctx.createRadialGradient(r, r, r * 0.4, r, r, r);
    glow.addColorStop(0, "rgba(255,255,255,0.12)");
    glow.addColorStop(1, "rgba(0,0,0,0.35)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
  },

  /** graph: a map. Contour lines of a noise terrain, the cut a clearing. */
  contour(ctx, glyph, geo, o, env) {
    const n = cellsFor(150, geo, env);
    const field = noise(`contour:${o.seed}`);
    const lines = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const h = fbm(field, x / (n / 4), y / (n / 4), 4) * 13;
        lines[y * n + x] = h - Math.floor(h) < 0.17 ? 1 : 0;
      }
    }
    disc(ctx, geo.size, o.color);
    clipDisc(ctx, geo.size);
    drawCells(ctx, lines, 0, 0, geo.size, mix(o.color, "#ffffff", 0.42), n);
    ctx.restore();
    punch(ctx, glyph, geo);
  },

  /** Struck into metal: a domed disc, the glyph sunk with a shadow and a lit edge. */
  relief(ctx, glyph, geo, o, env) {
    const { size } = geo;
    const r = size / 2;
    const dome = ctx.createRadialGradient(r * 0.62, r * 0.55, r * 0.1, r, r, r);
    dome.addColorStop(0, mix(o.color, "#ffffff", 0.32));
    dome.addColorStop(0.7, o.color);
    dome.addColorStop(1, mix(o.color, INK, 0.45));
    disc(ctx, size, dome);
    // The sunken floor of the glyph, a shade darker.
    ctx.strokeStyle = ctx.fillStyle = mix(o.color, INK, 0.38);
    drawGlyph(ctx, glyph, geo, geo.cut);
    // Inner shadow on the top-left walls, light on the bottom-right ones.
    const depth = Math.max(1, size / 70);
    for (const [shift, color] of [
      [depth, mix(o.color, INK, 0.72)],
      [-depth, mix(o.color, "#ffffff", 0.45)],
    ]) {
      const wall = layer(size, env.dpr);
      wall.ctx.strokeStyle = wall.ctx.fillStyle = color;
      drawGlyph(wall.ctx, glyph, geo, geo.cut);
      punch(wall.ctx, glyph, geo, geo.cut, shift, shift);
      ctx.drawImage(wall.canvas, 0, 0, size, size);
    }
    // A bevelled rim.
    ctx.lineWidth = size / 50;
    const rim = ctx.createLinearGradient(0, 0, size, size);
    rim.addColorStop(0, mix(o.color, "#ffffff", 0.5));
    rim.addColorStop(1, mix(o.color, INK, 0.6));
    ctx.strokeStyle = rim;
    ctx.beginPath();
    ctx.arc(r, r, r - ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.stroke();
  },

  /** Overgrown: the disc's edge eaten away, lichen in the gaps, the cut untouched. */
  eroded(ctx, glyph, geo, o, env) {
    const n = cellsFor(o.cells || 76, geo, env);
    const { ink, lichen } = erosion(n, `eroded:${o.seed}`);
    drawCells(ctx, lichen, 0, 0, geo.size, o.accent || "#7fb53a", n);
    drawCells(ctx, ink, 0, 0, geo.size, o.color, n);
    punch(ctx, glyph, geo);
  },

  /** The construction: disc, the glyph's circle, the lattice, the stroke. */
  construct(ctx, glyph, geo, o) {
    const { size } = geo;
    const r = size / 2;
    disc(ctx, size, mix(o.color, "#ffffff", 0.84));
    ctx.strokeStyle = ctx.fillStyle = mix(o.color, "#ffffff", 0.45);
    drawGlyph(ctx, glyph, geo, geo.cut);
    ctx.lineWidth = 1;
    ctx.strokeStyle = o.color;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(r, r, r * geo.ratio, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(r, r, r - 0.5, 0, Math.PI * 2);
    ctx.moveTo(r - 8, r);
    ctx.lineTo(r + 8, r);
    ctx.moveTo(r, r - 8);
    ctx.lineTo(r, r + 8);
    ctx.stroke();
    ctx.fillStyle = o.color;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const [x, y] = geo.map([i, j]);
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
    }
    ctx.font = '11px "Departure Mono", monospace';
    ctx.fillText(
      `glyph circle ${geo.ratio} D`,
      r + r * geo.ratio * 0.72 + 6,
      r - r * geo.ratio * 0.72,
    );
    ctx.fillText(`stroke D/${Math.round(1 / geo.stroke)}`, 8, size - 10);
    ctx.fillText("lattice", geo.map([2, 2])[0] + 8, geo.map([2, 2])[1] + 16);
  },
};

export function seal(env, data) {
  const { ctx, w, h } = env;
  const size = Math.min(w, h);
  const glyph = markByName(data.pick || "theor");
  if (!glyph) throw new Error(`seal: no picked mark "${data.pick}"`);
  const treat = TREATMENTS[data.treat || "flat"];
  if (!treat) throw new Error(`seal: no treatment "${data.treat}"`);
  const geo = geometry(glyph, size, {
    ratio: Number(data.ratio) || SEAL.ratio,
    stroke: data.stroke ? 1 / Number(data.stroke) : SEAL.stroke,
  });
  const options = {
    color: data.color || "#2438f5",
    accent: data.accent,
    cells: Number(data.cells) || 0,
    seed: env.seed,
  };
  ctx.save();
  ctx.translate((w - size) / 2, (h - size) / 2);
  treat(ctx, glyph, geo, options, env);
  ctx.restore();
  return undefined;
}
