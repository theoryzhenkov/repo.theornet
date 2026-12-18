// Direction B, "Living glyphs": fields of small characters, each rotated to
// follow the wind, shaded like grass on a hillside. Nature drawn by text.
// The field bends away from the pointer.

import { clamp, fbm, glyph, glyphMask, noise, strokeGlyph } from "../shared/kit.js";

const DEEP = "#0f2416";
// Dark-to-light ramps: one for fields on deep green, one for sparse strokes on paper.
const ON_DEEP = [
  "#17381f",
  "#1f4a25",
  "#2b602b",
  "#3f7a30",
  "#5a9634",
  "#7fb53a",
  "#a5d145",
  "#c9ea5c",
  "#e6f78f",
];
const ON_PAPER = ["#d3dcbd", "#b9cb97", "#9ab871", "#77a04e", "#578838", "#3c702f", "#285a29"];
const CHARS = [".", "'", ",", ":", ";", "i", "!", "|", "l", "|"];
// Characters are drawn taller than they are wide, so they read as blades.
const STRETCH = 1.45;

export function mount(env) {
  switch (env.kind) {
    case "mark":
    case "avatar":
      return avatar(env);
    case "rule":
      return field(env, { onPaper: true });
    case "thumb":
      return undefined;
    default:
      return field(env, {});
  }
}

function field(
  { ctx, w, h, dpr, seed },
  { cell = 6, fontPx = 11, onPaper = false, mask = null, still = false },
) {
  const hill = noise(`b:${seed}:hill`);
  const wind = noise(`b:${seed}:wind`);
  const cols = Math.ceil(w / cell) + 1;
  const rows = Math.ceil(h / cell) + 1;
  const ramp = onPaper ? ON_PAPER : ON_DEEP;

  // Static per-cell shading: hills lit from the upper left, plus fine variation.
  const height = (x, y) => fbm(hill, x * 0.0042, y * 0.0085, 4);
  const base = new Float32Array(cols * rows);
  const jitter = new Float32Array(cols * rows * 2);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cell;
      const y = row * cell;
      const here = height(x, y);
      const slope = here - height(x - 16, y - 20);
      const fine = fbm(hill, x * 0.05 + 40, y * 0.05, 2) - 0.5;
      const i = row * cols + col;
      base[i] = clamp(0.47 + slope * 4.4 + (here - 0.5) * 0.9 + fine * 0.24);
      jitter[i * 2] = (hill(x * 1.7, y * 1.3) - 0.5) * cell * 1.5;
      jitter[i * 2 + 1] = (hill(x * 1.1 + 9, y * 1.9) - 0.5) * cell * 1.5;
    }
  }

  // Every (character, colour) pair is drawn once into an atlas; frames then
  // stamp rotated sprites, which is far cheaper than thousands of fillText calls.
  const sprite = Math.ceil(fontPx * dpr * 1.6);
  const atlas = document.createElement("canvas");
  atlas.width = sprite * CHARS.length;
  atlas.height = sprite * ramp.length;
  const actx = atlas.getContext("2d");
  actx.font = `${fontPx * dpr}px "Departure Mono", monospace`;
  actx.textAlign = "center";
  actx.textBaseline = "middle";
  ramp.forEach((color, ci) => {
    actx.fillStyle = color;
    CHARS.forEach((ch, chi) => {
      actx.fillText(ch, (chi + 0.5) * sprite, (ci + 0.5) * sprite);
    });
  });

  const frame = (t, pointer) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (onPaper) {
      ctx.clearRect(0, 0, w, h);
    } else {
      ctx.fillStyle = DEEP;
      ctx.fillRect(0, 0, w, h);
    }
    const reach = 110;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        const x = col * cell;
        const y = row * cell;
        const gust = wind(x * 0.0038 + t * 0.22, y * 0.007 - t * 0.04);
        let angle = 0.38 + (gust - 0.5) * 1.5;
        let light = base[i] + (gust - 0.5) * 0.24;

        if (pointer) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < reach * reach) {
            const f = 1 - Math.sqrt(d2) / reach;
            angle += f * 1.3 * Math.sign(dx || 1);
            light += f * 0.25;
          }
        }
        if (mask) {
          const inside = mask[i] > 0.45;
          light = inside ? 0.86 + gust * 0.14 : light * 0.52;
          if (inside) angle *= 0.2;
        }
        light = clamp(light, 0, 0.999);
        if (onPaper && light < 0.34) continue;

        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        ctx.setTransform(
          cos,
          sin,
          -sin * STRETCH,
          cos * STRETCH,
          (x + jitter[i * 2]) * dpr,
          (y + jitter[i * 2 + 1]) * dpr,
        );
        ctx.drawImage(
          atlas,
          Math.floor(light * CHARS.length) * sprite,
          Math.floor(light * ramp.length) * sprite,
          sprite,
          sprite,
          -sprite / 2,
          -sprite / 2,
          sprite,
          sprite,
        );
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  frame(0, null);
  if (still) return undefined;
  // Redraw on every other tick: the wind is slow and each frame is thousands of glyphs.
  let tick = 0;
  return {
    frame(t, pointer) {
      if (tick++ % 2 === 0) frame(t, pointer);
    },
  };
}

function avatar(env) {
  const { ctx, w, glyph: glyphSeed } = env;
  const g = glyph(glyphSeed);
  if (w <= 80) {
    // Too small for texture: a flat field and a bright glyph.
    ctx.fillStyle = "#143220";
    ctx.fillRect(0, 0, w, w);
    strokeGlyph(ctx, g, 0, 0, w, { color: "#c9ea5c", weight: w <= 20 ? 0.15 : 0.13 });
    return undefined;
  }
  const cell = Math.max(3, w / 34);
  const cols = Math.ceil(w / cell) + 1;
  const mask = glyphMask(g, cols, { weight: 0.14 });
  return field(
    { ...env, h: w, seed: `avatar:${glyphSeed}` },
    { cell, fontPx: Math.max(5, cell * 1.7), mask, still: w < 180 },
  );
}
