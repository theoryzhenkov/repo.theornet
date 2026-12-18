// Direction C, "Signal": flat colour blocks and ordered-dither imagery. The
// images are slow, organic noise fields reduced to two colours, drawn as large
// pixels. The mark is the same generated glyph, rasterised to a coarse grid.

import { clamp, fbm, glyph, glyphMask, hash, noise } from "../shared/kit.js";

const PAPER = "#f1efe9";
const INK = "#0c0c0c";
const COBALT = "#2438f5";
const RED = "#e8402f";
const LIME = "#c9f03a";
// [foreground, background]
const PAIRS = [
  [COBALT, PAPER],
  [INK, LIME],
  [PAPER, COBALT],
  [RED, PAPER],
  [INK, PAPER],
  [LIME, INK],
];

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

export function mount(env) {
  switch (env.kind) {
    case "mark":
    case "avatar":
      return avatar(env);
    case "rule":
      return undefined;
    case "band":
      return dither(env, { pair: [LIME, INK], px: 3 });
    case "banner":
      return dither(env, { pair: [COBALT, PAPER], px: Math.max(2, env.w / 300) });
    case "card":
      return dither(env, { pair: [PAPER, COBALT], px: Math.max(2, env.w / 220) });
    case "thumb":
      return dither(env, { px: 3 });
    default:
      return dither(env, { pair: [COBALT, PAPER], px: 3 });
  }
}

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

function dither({ ctx, w, h, seed }, { pair, px }) {
  const [fg, bg] = (pair ?? PAIRS[hash(seed) % PAIRS.length]).map(rgb);
  const n = noise(`c:${seed}`);
  const cols = Math.ceil(w / px);
  const rows = Math.ceil(h / px);
  const buffer = document.createElement("canvas");
  buffer.width = cols;
  buffer.height = rows;
  const bctx = buffer.getContext("2d");
  const image = bctx.createImageData(cols, rows);
  const scale = 0.0058 * px;
  let tick = 0;

  const draw = (t) => {
    const d = image.data;
    const drift = t * 0.035;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const u = x * scale;
        const v = y * scale;
        // Domain-warped noise: reads as lichen, marbling, slow growth.
        const warp = fbm(n, u + drift, v, 3);
        let light = fbm(n, u + warp * 2.4, v + warp * 2.4 - drift, 4);
        light = clamp((light - 0.5) * 3 + 0.5);
        const on = light > (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
        const c = on ? fg : bg;
        const i = (y * cols + x) * 4;
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
        d[i + 3] = 255;
      }
    }
    bctx.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, 0, 0, cols * px, rows * px);
  };

  draw(0);
  // The field moves slowly; redrawing every fourth tick is enough.
  return {
    frame(t) {
      if (tick++ % 4 === 0) draw(t);
    },
  };
}

function avatar({ ctx, w, glyph: glyphSeed }) {
  const grid = w <= 20 ? 9 : 13;
  const mask = glyphMask(glyph(glyphSeed), grid, { weight: w <= 20 ? 0.16 : 0.13, pad: 0.19 });
  const cell = w / grid;
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, w, w);
  ctx.fillStyle = INK;
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      if (mask[y * grid + x] > 0.42) ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
    }
  }
  return undefined;
}
