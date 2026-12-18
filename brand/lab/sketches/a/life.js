// Direction A, "Paper with a leak": a sparse line drawing with a few flat ink
// shapes on warm paper. Toward one side the drawing breaks into pixels and
// dissolves, as if the page were a rendering that is starting to show.

import { clamp, glyph, noise, rng, strokeGlyph } from "../shared/kit.js";

const PAPER = "#f3eee3";
const PAPER_RGB = [243, 238, 227];
const INK = "#1e1b18";
const INKS = ["#d93a2b", "#2c53a6", "#efb21b"];

export function mount(env) {
  switch (env.kind) {
    case "mark":
    case "avatar":
      return avatar(env);
    case "band":
    case "rule":
      return drawing(env, { lines: 2, discs: 2, marks: 3, leakFrom: 0.5 });
    case "banner":
      return drawing(env, { region: [0, 0, 0.6, 1], leakFrom: 0.3, dissolve: 1.25 });
    case "card":
      return drawing(env, { region: [0.56, 0.46, 1, 1], leakFrom: 0.72, dissolve: 1.1 });
    case "thumb":
      return undefined;
    default:
      return drawing(env, { leakFrom: 0.6 });
  }
}

function drawing({ ctx, canvas, w, h, dpr, seed }, opts) {
  const { region = [0, 0, 1, 1], leakFrom, dissolve } = opts;
  const r = rng(`a:${seed}`);
  const n = noise(`a:${seed}`);
  const x0 = region[0] * w;
  const y0 = region[1] * h;
  const x1 = region[2] * w;
  const y1 = region[3] * h;
  const rw = x1 - x0;
  const rh = y1 - y0;
  const s = clamp(rh / 300, 0.16, 1.5);

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);

  // Long wandering lines, left to right. Some make one loop on the way.
  const lineCount = opts.lines ?? clamp(Math.round(rw / 200) + 2, 3, 7);
  const lines = [];
  for (let i = 0; i < lineCount; i++) {
    let x = x0 - 12;
    let y = y0 + rh * (0.14 + 0.72 * r());
    let a = (r() - 0.5) * 0.8;
    const wander = 0.6 + r() * 0.9;
    const loops = r() < 0.4;
    const bend = (r() < 0.5 ? 1 : -1) * (0.02 + r() * 0.03);
    const loopStart = 40 + Math.floor(r() * (rw / 5));
    const loopEnd = loopStart + (Math.PI * 2) / Math.abs(bend);
    const pts = [];
    for (let step = 0; step < 2400 && x < x1 + 12 && x > x0 - 60; step++) {
      pts.push([x, y]);
      const looping = loops && step > loopStart && step < loopEnd;
      if (looping) {
        a += bend;
      } else {
        a += (n(x * 0.006 + i * 7.1, y * 0.006) - 0.5) * 0.24 * wander;
        a *= 0.985;
        if (y < y0 + rh * 0.1) a += 0.06;
        if (y > y1 - rh * 0.1) a -= 0.06;
      }
      x += Math.cos(a) * 3;
      y += Math.sin(a) * 3;
    }
    lines.push(pts);
  }
  const pointOn = (lo = 0.1, hi = 0.9) => {
    const pts = lines[Math.floor(r() * lines.length)];
    return pts[Math.floor(pts.length * (lo + r() * (hi - lo)))];
  };

  // Flat ink shapes under the lines, printed like riso: multiplied, with grain.
  const discCount = opts.discs ?? 4 + Math.floor(r() * 3);
  ctx.globalCompositeOperation = "multiply";
  const grain = [];
  for (let i = 0; i < discCount; i++) {
    // Spread the discs along the width so the colour doesn't clump.
    const pts = lines[Math.floor(r() * lines.length)];
    const along = ((i + 0.2 + r() * 0.6) / discCount) * 0.92;
    const [cx, cy] = pts[Math.floor(pts.length * along)];
    const radius = s * (i === 0 ? 40 + r() * 16 : 12 + r() * 30);
    ctx.fillStyle = INKS[Math.floor(r() * INKS.length)];
    ctx.beginPath();
    if (r() < 0.25) {
      // half disc
      const tilt = r() * Math.PI * 2;
      ctx.arc(cx, cy, radius, tilt, tilt + Math.PI);
    } else {
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
    ctx.fill();
    grain.push([cx, cy, radius]);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = PAPER;
  for (const [cx, cy, radius] of grain) {
    const specks = (radius * radius) / 7;
    for (let k = 0; k < specks; k++) {
      const ang = r() * Math.PI * 2;
      const dist = Math.sqrt(r()) * radius;
      ctx.globalAlpha = 0.25 + r() * 0.5;
      ctx.fillRect(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 1, 1);
    }
  }
  ctx.globalAlpha = 1;

  // The lines.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const pts of lines) {
    ctx.beginPath();
    for (const [i, [px, py]] of pts.entries()) {
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }

  // Small black marks riding the lines: dots, rings, bars, asterisks.
  const markCount = opts.marks ?? 5 + Math.floor(r() * 4);
  ctx.fillStyle = INK;
  for (let i = 0; i < markCount; i++) {
    const [cx, cy] = pointOn(0.05, 0.95);
    const size = s * (3.5 + r() * 4.5);
    const kind = r();
    ctx.beginPath();
    if (kind < 0.45) {
      ctx.arc(cx, cy, size, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind < 0.65) {
      ctx.arc(cx, cy, size * 1.7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind < 0.85) {
      const tilt = r() * Math.PI;
      ctx.lineWidth = Math.max(2.5, s * 5);
      ctx.moveTo(cx - Math.cos(tilt) * size * 3, cy - Math.sin(tilt) * size * 3);
      ctx.lineTo(cx + Math.cos(tilt) * size * 3, cy + Math.sin(tilt) * size * 3);
      ctx.stroke();
      ctx.lineWidth = 1.5;
    } else {
      for (let k = 0; k < 3; k++) {
        const tilt = (k * Math.PI) / 3 + 0.3;
        ctx.moveTo(cx - Math.cos(tilt) * size * 2, cy - Math.sin(tilt) * size * 2);
        ctx.lineTo(cx + Math.cos(tilt) * size * 2, cy + Math.sin(tilt) * size * 2);
      }
      ctx.stroke();
    }
  }

  leak(ctx, canvas, dpr, r, {
    from: leakFrom * w,
    to: x1,
    sizes: [3, 4, 5, 7, 9, 12, 16],
    dissolve,
  });
}

/**
 * Re-renders the area right of `from` as a mosaic whose blocks grow and drop
 * out toward `to`. A block survives when enough of it was inked.
 */
function leak(ctx, canvas, dpr, r, { from, to, sizes, dissolve = 0.8 }) {
  const W = canvas.width;
  const H = canvas.height;
  const image = ctx.getImageData(0, 0, W, H);
  const d = image.data;
  const start = Math.round(from * dpr);
  const end = Math.min(W, Math.round(to * dpr));
  let x = start;
  while (x < end) {
    const t = (x - start) / (end - start);
    const b = Math.max(
      2,
      Math.round(sizes[Math.min(sizes.length - 1, Math.floor(t * sizes.length))] * dpr),
    );
    for (let y = 0; y < H; y += b) {
      let inked = 0;
      let total = 0;
      let R = 0;
      let G = 0;
      let B = 0;
      for (let py = y; py < Math.min(H, y + b); py++) {
        for (let px = x; px < Math.min(W, x + b); px++) {
          const i = (py * W + px) * 4;
          total++;
          if (
            Math.abs(d[i] - PAPER_RGB[0]) +
              Math.abs(d[i + 1] - PAPER_RGB[1]) +
              Math.abs(d[i + 2] - PAPER_RGB[2]) >
            60
          ) {
            inked++;
            R += d[i];
            G += d[i + 1];
            B += d[i + 2];
          }
        }
      }
      const coverage = inked / total;
      const keep = coverage > 0.08 + r() * 0.2 && r() > t * t * dissolve;
      const out = keep ? [R / inked, G / inked, B / inked] : PAPER_RGB;
      for (let py = y; py < Math.min(H, y + b); py++) {
        for (let px = x; px < Math.min(W, x + b); px++) {
          const i = (py * W + px) * 4;
          d[i] = out[0];
          d[i + 1] = out[1];
          d[i + 2] = out[2];
        }
      }
    }
    x += b;
  }
  ctx.putImageData(image, 0, 0);
}

function avatar({ ctx, canvas, w, dpr, glyph: glyphSeed }) {
  const r = rng(`a:avatar:${glyphSeed}`);
  const small = w <= 40;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, w);

  // One ink disc behind the glyph, on a lattice point.
  const pad = 0.2;
  const cell = [Math.floor(r() * 3), Math.floor(r() * 3)];
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = INKS[Math.floor(r() * INKS.length)];
  ctx.beginPath();
  ctx.arc(
    w * (pad + (cell[0] / 2) * (1 - 2 * pad)),
    w * (pad + (cell[1] / 2) * (1 - 2 * pad)),
    w * 0.19,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  strokeGlyph(ctx, glyph(glyphSeed), 0, 0, w, { color: INK, weight: small ? 0.13 : 0.1 });
  if (w >= 64) {
    leak(ctx, canvas, dpr, r, {
      from: w * 0.58,
      to: w,
      sizes: [w / 44, w / 30, w / 22, w / 16],
      dissolve: 0.35,
    });
  }
}
