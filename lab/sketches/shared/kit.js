// Shared drawing kit for the direction sketches: seeded randomness, value noise,
// the generated glyph family, canvas sizing and the mount/animation loop.
// Plain browser modules, served as-is. These sketches are throwaway.

/** The seed of the glyph used as "the" mark in every direction. */
export const MARK_SEED = "theor-71";

export function hash(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** mulberry32, seeded from a string or integer. */
export function rng(seed) {
  let a = typeof seed === "string" ? hash(seed) : seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 2D value noise in [0, 1]. */
export function noise(seed) {
  const r = rng(`noise:${seed}`);
  const values = new Float32Array(256);
  const perm = new Uint8Array(512);
  const order = [...Array(256).keys()];
  for (let i = 0; i < 256; i++) values[i] = r();
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = order[i & 255];
  const at = (x, y) => values[perm[(x & 255) + perm[y & 255]]];
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = ease(x - x0);
    const fy = ease(y - y0);
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return top + (bottom - top) * fy;
  };
}

export function fbm(n, x, y, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += n(x, y) * amp;
    norm += amp;
    x = x * 2 + 17.3;
    y = y * 2 + 9.1;
    amp *= 0.5;
  }
  return sum / norm;
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// ---- glyphs ------------------------------------------------------------------
// A glyph is one continuous stroke walking a 3x3 lattice in straight lines and
// quarter arcs, plus an optional detached dot. Asymmetric by construction, so
// the family reads as an invented script rather than as ornament.

export function glyph(seed) {
  const r = rng(`glyph:${seed}`);
  const pick = (list) => list[Math.floor(r() * list.length)];
  const key = (p) => `${p[0]},${p[1]}`;
  let cur = [Math.floor(r() * 3), Math.floor(r() * 3)];
  const segs = [];
  const usedEdges = new Set();
  const visited = new Set([key(cur)]);
  const count = 3 + Math.floor(r() * 3);

  for (let i = 0; i < count; i++) {
    const options = [];
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (!dx && !dy) continue;
        if (Math.abs(dx) + Math.abs(dy) === 3) continue; // no knight moves
        const q = [cur[0] + dx, cur[1] + dy];
        if (q[0] < 0 || q[0] > 2 || q[1] < 0 || q[1] > 2) continue;
        const edge = [key(cur), key(q)].sort().join(">");
        if (usedEdges.has(edge)) continue;
        options.push({ q, edge, diagonal: dx !== 0 && dy !== 0 });
      }
    }
    if (options.length === 0) break;
    const fresh = options.filter((o) => !visited.has(key(o.q)));
    const choice = pick(fresh.length ? fresh : options);
    segs.push({
      a: cur,
      b: choice.q,
      arc: choice.diagonal && r() < 0.7,
      flip: r() < 0.5,
    });
    usedEdges.add(choice.edge);
    visited.add(key(choice.q));
    visited.add(key([(cur[0] + choice.q[0]) / 2, (cur[1] + choice.q[1]) / 2]));
    cur = choice.q;
  }

  const free = [];
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) if (!visited.has(key([x, y]))) free.push([x, y]);
  }
  const dot = free.length && r() < 0.8 ? pick(free) : null;
  return { segs, dot };
}

/** Maps a glyph into the square at (x, y) with side s. */
export function glyphPath(g, x, y, s, pad = 0.2) {
  const at = (p) => [
    x + s * (pad + (p[0] / 2) * (1 - 2 * pad)),
    y + s * (pad + (p[1] / 2) * (1 - 2 * pad)),
  ];
  const path = new Path2D();
  const K = 0.5523; // cubic approximation of a quarter circle
  g.segs.forEach((seg, i) => {
    const a = at(seg.a);
    const b = at(seg.b);
    if (i === 0) path.moveTo(a[0], a[1]);
    if (seg.arc) {
      const c = seg.flip ? [b[0], a[1]] : [a[0], b[1]];
      path.bezierCurveTo(
        a[0] + (c[0] - a[0]) * K,
        a[1] + (c[1] - a[1]) * K,
        b[0] + (c[0] - b[0]) * K,
        b[1] + (c[1] - b[1]) * K,
        b[0],
        b[1],
      );
    } else {
      path.lineTo(b[0], b[1]);
    }
  });
  return { path, dot: g.dot ? at(g.dot) : null };
}

export function strokeGlyph(ctx, g, x, y, s, { color = "#000", weight = 0.11, pad = 0.2 } = {}) {
  const { path, dot } = glyphPath(g, x, y, s, pad);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = s * weight;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(path);
  if (dot) {
    ctx.beginPath();
    ctx.arc(dot[0], dot[1], s * weight * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Rasterises a glyph to an n x n coverage grid (values 0..1). */
export function glyphMask(g, n, opts = {}) {
  const scale = 8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n * scale;
  const ctx = canvas.getContext("2d");
  strokeGlyph(ctx, g, 0, 0, n * scale, opts);
  const data = ctx.getImageData(0, 0, n * scale, n * scale).data;
  const mask = new Float32Array(n * n);
  for (let cy = 0; cy < n; cy++) {
    for (let cx = 0; cx < n; cx++) {
      let sum = 0;
      for (let py = 0; py < scale; py++) {
        for (let px = 0; px < scale; px++) {
          sum += data[((cy * scale + py) * n * scale + cx * scale + px) * 4 + 3];
        }
      }
      mask[cy * n + cx] = sum / (255 * scale * scale);
    }
  }
  return mask;
}

// ---- canvases ----------------------------------------------------------------

export function fit(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h, dpr };
}

/**
 * Mounts `life.mount(env)` on every <canvas data-life="kind">. A mount may
 * return { frame(t) } to animate; frames run at ~14fps while on screen.
 * Canvases marked data-regrow get a new seed on click.
 */
export function boot(life) {
  const live = new Map();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -1e4, y: -1e4 };

  const mountOne = (canvas) => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const env = {
      ...fit(canvas),
      canvas,
      kind: canvas.dataset.life,
      seed: canvas.dataset.seed || "theor",
      glyph: canvas.dataset.glyph || MARK_SEED,
      pointer,
    };
    const instance = life.mount(env) || {};
    live.set(canvas, { instance, visible: live.get(canvas)?.visible ?? true });
    observer.observe(canvas); // a repeat call for the same canvas is a no-op
  };
  // One canvas that fails to mount is logged, and the rest still mount.
  const mountAll = () =>
    document.querySelectorAll("canvas[data-life]").forEach((canvas) => {
      try {
        mountOne(canvas);
      } catch (error) {
        console.error("life: could not mount", canvas, error);
      }
    });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const state = live.get(entry.target);
      if (state) state.visible = entry.isIntersecting;
    }
  });

  document.fonts.ready.then(() => {
    mountAll();
    if (reduced) return;
    let last = 0;
    let interval = 70;
    const loop = (now) => {
      if (now - last > interval) {
        last = now;
        const started = performance.now();
        for (const [canvas, state] of live) {
          if (!state.visible || !state.instance.frame) continue;
          const rect = canvas.getBoundingClientRect();
          state.instance.frame(now / 1000, { x: pointer.x - rect.left, y: pointer.y - rect.top });
        }
        // Never spend more than about a third of the time drawing.
        interval = Math.max(70, (performance.now() - started) * 3);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });

  let resizeTimer;
  let lastWidth = innerWidth;
  let lastDpr = devicePixelRatio;
  addEventListener("resize", () => {
    // Ignore mobile URL-bar height changes; do refit when moved to another screen.
    if (innerWidth === lastWidth && devicePixelRatio === lastDpr) return;
    lastWidth = innerWidth;
    lastDpr = devicePixelRatio;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(mountAll, 150);
  });

  document.addEventListener("click", (e) => {
    const canvas = e.target.closest?.("canvas[data-regrow]");
    if (!canvas) return;
    canvas.dataset.seed = Math.random().toString(36).slice(2, 8);
    mountOne(canvas);
    const label = canvas.closest("figure")?.querySelector("[data-seed-label]");
    if (label) label.textContent = canvas.dataset.seed;
  });
}
