// Direction D, "Overgrown signal": C's cobalt dither and pixel type, loosened.
// Imagery has no frame: dithered organic forms sit straight on the paper, a
// pixel vine grows across the layout, and layers shift with scroll and pointer.
// The collage pieces borrow A's riso drawing and B's character grass, and add
// three media of their own: an engraving, an annotated specimen photograph and
// a mosaic of glyphs.

import { mount as mountA } from "../a/life.js";
import { mount as mountB } from "../b/life.js";
import { clamp, fbm, hash, noise, rng } from "../shared/kit.js";
import {
  BOLD_GRID,
  bold,
  drawCells,
  GRID,
  markCells,
  rasterise,
  search,
  variants,
} from "../shared/marks.js";
import { markByName } from "../shared/picks.js";
import { TEXTS } from "./lojban.js";
import { DEFAULT_SET, write as writeMidline } from "./midline.js";
import { seal } from "./seal.js";

const INK = "#141414";
const PAPER = "#eee9dc";
const COBALT = "#2438f5";

// stem shade, stem, leaf, leaf vein, bud, bud centre
const VINE = ["#1f4d22", "#2f6b2a", "#4f9a3a", "#9bd84e", "#f0a01e", "#ffd97a"];

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

let paused = false;

export function mount(env) {
  const instance = create(env);
  if (!instance?.frame) return instance;
  return {
    frame(t, pointer) {
      if (!paused) instance.frame(t, pointer);
    },
  };
}

function create(env) {
  const data = env.canvas.dataset;
  switch (env.kind) {
    case "mark":
      return mark(env, data);
    case "emblem":
      return emblem(env, data);
    case "seal":
      return seal(env, data);
    case "target":
      drawCells(env.ctx, search(data.target).goal, 0, 0, env.w, data.color || "#d8d2c4");
      return undefined;
    case "engrave":
      return engrave(env, data.color || INK, data.field || "#f2621d");
    case "specimen":
      return specimen(env, data);
    case "mosaic":
      return mosaic(env, data);
    case "blob":
      return blob(env, FORMS[data.form] ?? FORMS.mass, data.color || COBALT);
    case "vine":
      return vine(env, data.plan || "stage");
    case "grass":
      return grass(env);
    case "field":
      return mountB({ ...env, kind: "hero" });
    case "scrap":
      return mountA({ ...env, kind: data.as || "figure" });
    case "script": {
      const text = data.text ?? TEXTS[data.seed];
      if (text === undefined) throw new Error(`script: no text for "${data.seed}"`);
      const color = data.color || INK;
      const size = Number(data.size) || 26;
      const fill = data.fill !== "no";
      writeMidline(env.ctx, text, env.w, env.h, {
        color,
        size,
        fill,
        set: data.set || DEFAULT_SET,
      });
      return undefined;
    }
    default:
      return undefined;
  }
}

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

// ---- the mark: the generated glyph as big pixels, no box -------------------------

/** The cells of a mark: a pinned pick (theor by default), or a lab candidate or variant. */
function markOf(data) {
  if (data.pick || !data.target) {
    const glyph = markByName(data.pick || "theor");
    if (!glyph) throw new Error(`life: no picked mark "${data.pick}"`);
    return rasterise(glyph);
  }
  if (data.variant != null) {
    // Past the last variant draws nothing, rather than repeating the base.
    const v = variants(data.target).picked[Number(data.variant)];
    return v ? v.cells : new Uint8Array(GRID * GRID);
  }
  const { picked } = search(data.target);
  return (picked[Number(data.rank) || 0] ?? picked[0]).cells;
}

function mark({ ctx, w, canvas }, data) {
  // In the lab, name the edit under a variant ("cut + dot").
  const how = canvas.closest("figure")?.querySelector(".how");
  if (how && data.variant != null)
    how.textContent = variants(data.target).picked[Number(data.variant)]?.how ?? "no more edits";
  if (data.bg) {
    ctx.fillStyle = data.bg;
    ctx.fillRect(0, 0, w, w);
  }
  const inset = data.bg ? w * 0.16 : 0;
  drawCells(ctx, markOf(data), inset, inset, w - inset * 2, data.color || INK);
  return undefined;
}

// ---- the emblem: the mark with mass -------------------------------------------------

/**
 * The mark at logo weight, alone or knocked out of a solid shape:
 *   disc  - a filled circle
 *   seal  - a circle with one square corner, echoing the hook's corner
 *   block - a filled square
 *   bold  - the glyph alone, at logo weight
 *   thin  - the glyph alone, at script weight (as in round 7)
 * The knocked-out glyph is transparent unless data-hole gives it a colour.
 */
const EMBLEM_FORMS = {
  disc: { margin: 6, inside: (dx, dy, r) => dx * dx + dy * dy <= r * r },
  seal: { margin: 6, inside: (dx, dy, r) => dx * dx + dy * dy <= r * r || (dx > 0 && dy > 0) },
  block: { margin: 4, inside: () => true },
  bold: { margin: 0, inside: () => false },
};

function emblem({ ctx, w, h }, data) {
  const form = data.form || "disc";
  const color = data.color || COBALT;
  const cells = markOf(data);
  const size = Math.min(w, h);
  const x0 = (w - size) / 2;
  const y0 = (h - size) / 2;
  if (form === "thin") {
    drawCells(ctx, cells, x0, y0, size, color);
    return undefined;
  }
  const spec = EMBLEM_FORMS[form];
  if (!spec) throw new Error(`life: no emblem form "${form}"`);
  const glyph = bold(cells);
  const { margin } = spec;
  const n = BOLD_GRID + margin * 2;
  const shape = new Uint8Array(n * n);
  const r = n / 2;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const gx = x - margin;
      const gy = y - margin;
      const ink =
        gx >= 0 && gy >= 0 && gx < BOLD_GRID && gy < BOLD_GRID && glyph[gy * BOLD_GRID + gx];
      // A glyph alone is drawn; a glyph in a shape is cut out of it.
      const inside = spec.inside(x + 0.5 - r, y + 0.5 - r, r);
      shape[y * n + x] = form === "bold" ? (ink ? 1 : 0) : inside && !ink ? 1 : 0;
    }
  }
  drawCells(ctx, shape, x0, y0, size, color, n);
  if (data.hole && form !== "bold") {
    const hole = new Uint8Array(n * n);
    for (let y = 0; y < BOLD_GRID; y++) {
      for (let x = 0; x < BOLD_GRID; x++)
        hole[(y + margin) * n + x + margin] = glyph[y * BOLD_GRID + x];
    }
    drawCells(ctx, hole, x0, y0, size, data.hole, n);
  }
  return undefined;
}

// ---- dithered organic forms on a transparent ground ------------------------------

const FORMS = {
  // A large body that bleeds off the top right of the page.
  mass: {
    px: 3,
    cx: 0.72,
    cy: 0.5,
    rx: 0.62,
    ry: 0.46,
    grain: 0.0058,
    veins: 0.8,
    wobble: 1.5,
    contrast: 2.3,
  },
  // The same, entering from the right edge, for the article head.
  drift: {
    px: 3,
    cx: 0.86,
    cy: 0.46,
    rx: 0.7,
    ry: 0.46,
    grain: 0.0062,
    veins: 0.85,
    wobble: 1.7,
    contrast: 2.2,
  },
  // A small self-contained organism.
  specimen: { px: 2, cx: 0.5, cy: 0.5, rx: 0.52, ry: 0.52, grain: 0.03, veins: 0.75, wobble: 1.2 },
  // A medium one for figures.
  figure: { px: 3, cx: 0.5, cy: 0.52, rx: 0.56, ry: 0.6, grain: 0.0075, veins: 0.8, wobble: 1.6 },
};

function blob({ ctx, w, h, seed }, form, color) {
  const { px, cx, cy, rx, ry, grain, veins, wobble, contrast = 3.2 } = form;
  const [red, green, blue] = rgb(color);
  const n = noise(`d:${seed}`);
  const cols = Math.ceil(w / px);
  const rows = Math.ceil(h / px);
  const buffer = document.createElement("canvas");
  buffer.width = cols;
  buffer.height = rows;
  const bctx = buffer.getContext("2d");
  const image = bctx.createImageData(cols, rows);
  const scale = grain * px;
  const aspect = w / h;

  // The outline is fixed; only the texture inside drifts.
  const shape = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const nx = (x / cols - cx) / rx;
      const ny = (y / rows - cy) / ry;
      const edge = fbm(n, (x / cols) * 3.1 * aspect + 31, (y / rows) * 3.1 + 7, 4);
      shape[y * cols + x] = clamp((1 - Math.hypot(nx, ny) - (0.5 - edge) * wobble) * 2.6);
    }
  }

  let tick = 0;
  const draw = (t) => {
    const d = image.data;
    const drift = t * 0.03;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const inside = shape[y * cols + x];
        if (inside <= 0) {
          d[i + 3] = 0;
          continue;
        }
        const u = x * scale;
        const v = y * scale;
        const warp = fbm(n, u + drift, v, 3);
        const raw = fbm(n, u + warp * 2.4, v + warp * 2.4 - drift, 4);
        // Ridges of the noise read as veins, mycelium, lichen.
        const ridge = 1 - Math.abs(2 * raw - 1);
        const light = clamp((raw + (ridge - raw) * veins - 0.5) * contrast + 0.5) * inside;
        d[i] = red;
        d[i + 1] = green;
        d[i + 2] = blue;
        d[i + 3] = light > (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 255 : 0;
      }
    }
    bctx.putImageData(image, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, 0, 0, cols * px, rows * px);
  };

  draw(0);
  if (cols * rows < 2500) return undefined; // small specimens stay still
  return {
    frame(t) {
      if (tick++ % 4 === 0) draw(t);
    },
  };
}

// ---- the vine: pixel growth that crosses the layout ------------------------------

const PLANS = {
  // Home stage: in from the left under the text, then up into the lichen.
  // A small second plant hugs the left margin. Neither crosses the words.
  stage: {
    px: 3,
    mode: "time",
    starts: [
      {
        x: 0.0,
        y: 0.97,
        a: -0.3,
        reach: 1.4,
        via: [
          [0.16, 0.88],
          [0.34, 0.9],
          [0.5, 0.84],
          [0.58, 0.68],
          [0.62, 0.48],
          [0.7, 0.3],
        ],
      },
      {
        x: 0.0,
        y: 0.84,
        a: -1.2,
        reach: 0.14,
        via: [
          [0.03, 0.72],
          [0.04, 0.6],
        ],
      },
    ],
  },
  // Article margin: grows down the page as you read.
  margin: {
    px: 3,
    mode: "scroll",
    starts: [{ x: 0.42, y: 0.0, a: Math.PI / 2, reach: 3, pull: 0.07 }],
  },
  // A short sprig for corners and product pages.
  sprig: {
    px: 3,
    mode: "time",
    starts: [
      {
        x: 0.0,
        y: 0.55,
        a: -0.4,
        reach: 1.2,
        via: [
          [0.2, 0.3],
          [0.4, 0.22],
          [0.6, 0.5],
          [0.76, 0.78],
        ],
      },
    ],
  },
};

function vine({ ctx, w, h, seed }, planName) {
  const plan = PLANS[planName] ?? PLANS.stage;
  const { px } = plan;
  const cols = Math.ceil(w / px);
  const rows = Math.ceil(h / px);
  const r = rng(`vine:${seed}`);
  const n = noise(`vine:${seed}`);
  const cmds = []; // flat: x, y, colour index

  const put = (x, y, c) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= cols || iy >= rows) return;
    cmds.push(ix, iy, c);
  };
  const leaf = (x, y, angle, length) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const mx = x + cos * (length * 0.5 + 1);
    const my = y + sin * (length * 0.5 + 1);
    for (let dy = -length; dy <= length; dy++) {
      for (let dx = -length; dx <= length; dx++) {
        const along = (dx * cos + dy * sin) / (length * 0.5);
        const across = Math.abs(-dx * sin + dy * cos);
        if (Math.abs(along) > 1) continue;
        if (across > length * 0.3 * (1 - Math.abs(along)) ** 0.75 + 0.25) continue;
        put(mx + dx, my + dy, across < 0.5 ? 3 : 2);
      }
    }
  };
  const bud = (x, y, big) => {
    const reach = big ? 2 : 1;
    for (let k = -reach; k <= reach; k++) {
      put(x + k, y, 4);
      put(x, y + k, 4);
    }
    if (big) {
      for (const dx of [-1, 1]) for (const dy of [-1, 1]) put(x + dx, y + dy, 4);
    }
    put(x, y, 5);
  };

  const span = Math.max(cols, rows);
  const tips = plan.starts.map((s, i) => ({
    x: s.x * (cols - 1),
    y: s.y * (rows - 1),
    a: s.a,
    home: s.a,
    pull: s.pull ?? 0.24,
    via: s.via ? s.via.map(([vx, vy]) => [vx * (cols - 1), vy * (rows - 1)]) : null,
    life: Math.round(s.reach * span),
    depth: 0,
    side: i % 2 ? 1 : -1,
    next: 6 + Math.floor(r() * 8),
    lane: i * 13.7,
  }));

  // All tips advance together, so the plant grows everywhere at once.
  while (tips.length && cmds.length < 240000) {
    for (let i = tips.length - 1; i >= 0; i--) {
      const tip = tips[i];
      const steep = Math.abs(Math.sin(tip.a)) > Math.abs(Math.cos(tip.a));
      put(tip.x, tip.y, 1);
      if (tip.depth === 0) put(tip.x + (steep ? 1 : 0), tip.y + (steep ? 0 : 1), 0);

      if (tip.life < 12 && tip.depth > 0) {
        tip.a += 0.3 * tip.side; // curl the end into a tendril
      } else {
        if (tip.via?.length) {
          const dx = tip.via[0][0] - tip.x;
          const dy = tip.via[0][1] - tip.y;
          // Move on when close, or when the waypoint is already behind the tip,
          // so the stem never circles a point it cannot quite reach.
          const behind = dx * Math.cos(tip.a) + dy * Math.sin(tip.a) < 0;
          if (Math.hypot(dx, dy) < 10 || (behind && Math.hypot(dx, dy) < 30)) tip.via.shift();
          else tip.home = Math.atan2(dy, dx);
        }
        const wander = tip.via ? 0.5 : 0.55;
        tip.a += (n(tip.x * 0.035 + tip.lane, tip.y * 0.035) - 0.5) * wander;
        tip.a += Math.atan2(Math.sin(tip.home - tip.a), Math.cos(tip.home - tip.a)) * tip.pull;
      }
      tip.x += Math.cos(tip.a);
      tip.y += Math.sin(tip.a);
      tip.life--;

      if (--tip.next <= 0) {
        tip.next = 7 + Math.floor(r() * 9);
        tip.side = -tip.side;
        const out = tip.a + tip.side * (0.9 + r() * 0.5);
        if (tip.depth < 2 && r() < (tip.depth === 0 ? 0.34 : 0.2)) {
          tips.push({
            ...tip,
            a: out,
            home: out,
            pull: 0.03,
            via: null,
            // Short side shoots: the stem carries the composition, not the branches.
            life: Math.round(Math.min(tip.life, 44) * (0.45 + r() * 0.55)) + 8,
            depth: tip.depth + 1,
            next: 5 + Math.floor(r() * 6),
            lane: tip.lane + 5.1 + r(),
          });
        } else {
          leaf(tip.x, tip.y, out, 3 + Math.floor(r() * 4));
        }
      }

      const gone = tip.x < -2 || tip.y < -2 || tip.x > cols + 2 || tip.y > rows + 2;
      if (tip.life <= 0 || gone) {
        if (!gone && r() < 0.7) bud(tip.x, tip.y, tip.depth === 0);
        tips.splice(i, 1);
      }
    }
  }

  const buffer = document.createElement("canvas");
  buffer.width = cols;
  buffer.height = rows;
  const bctx = buffer.getContext("2d");
  const total = cmds.length / 3;
  let shown = 0;
  const paint = (target) => {
    const until = Math.min(total, Math.floor(target));
    if (until <= shown && shown > 0) return;
    for (; shown < until; shown++) {
      bctx.fillStyle = VINE[cmds[shown * 3 + 2]];
      bctx.fillRect(cmds[shown * 3], cmds[shown * 3 + 1], 1, 1);
    }
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, 0, 0, cols * px, rows * px);
  };

  if (plan.mode === "scroll") {
    const progress = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      return clamp(0.16 + (room > 0 ? scrollY / room : 1) * 0.84);
    };
    paint(total * progress());
    return { frame: () => paint(total * progress()) };
  }

  // Arrive mostly grown, then finish growing over about half a minute of
  // unpaused time (frames are not called while the simulation is paused).
  let last = null;
  let grown = 0;
  paint(total * 0.7);
  return {
    frame(t) {
      grown += Math.min(0.5, t - (last ?? t));
      last = t;
      paint(total * (0.7 + (grown / 28) * 0.3));
    },
  };
}

// ---- B's character grass, cut to an organic patch --------------------------------

function grass(env) {
  const { ctx, canvas, w, h, seed } = env;
  const cell = 6;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const n = noise(`patch:${seed}`);
  const mask = document.createElement("canvas");
  mask.width = cols;
  mask.height = rows;
  const mctx = mask.getContext("2d");
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const nx = (x / cols - 0.5) / 0.5;
      const ny = (y / rows - 0.5) / 0.5;
      const edge = fbm(n, x * 0.07, y * 0.07, 3);
      if (Math.hypot(nx, ny) + (0.5 - edge) * 1.1 < 0.86) mctx.fillRect(x, y, 1, 1);
    }
  }
  const cut = () => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  };
  const field = mountB({ ...env, kind: "hero" });
  cut();
  if (!field?.frame) return undefined;
  // B's field redraws every other tick, starting with the first; mask only then.
  let tick = 0;
  return {
    frame(t, pointer) {
      field.frame(t, pointer);
      if (tick++ % 2 === 0) cut();
    },
  };
}

// ---- layers: parallax from scroll and pointer, and the simulation switch ---------

function stage() {
  const root = document.documentElement;
  let queued = false;
  let mx = 0;
  let my = 0;
  const apply = () => {
    queued = false;
    root.style.setProperty("--sy", String(scrollY));
    root.style.setProperty("--mx", mx.toFixed(3));
    root.style.setProperty("--my", my.toFixed(3));
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(apply);
  };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("scroll", queue, { passive: true });
    addEventListener("pointermove", (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      queue();
    });
  }
  document.addEventListener("click", (e) => {
    const toggle = e.target.closest?.("[data-sim]");
    if (!toggle) return;
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(!paused));
  });
}

stage();

// ---- engraving: a slowly turning seed pod, drawn in lines -------------------------

function engrave({ ctx, w, h }, ink, field) {
  const [ir, ig, ib] = rgb(ink);
  const [fr, fg, fb] = rgb(field);
  const W = Math.ceil(w);
  const H = Math.ceil(h);
  const buffer = document.createElement("canvas");
  buffer.width = W;
  buffer.height = H;
  const bctx = buffer.getContext("2d");
  const image = bctx.createImageData(W, H);
  const R = Math.min(W * 0.4, H * 0.34);
  const cx = W * 0.52;
  const cy = H * 0.44;
  const spacing = 4;
  const light = [-0.55, -0.62, 0.56];
  let tick = 0;

  const draw = (t) => {
    const d = image.data;
    const spin = t * 0.22;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ex = (x - cx) / R;
        const ey = (y - cy) / (R * 1.22);
        const d2 = ex * ex + ey * ey;
        let dark;
        let v = y;
        if (d2 < 1) {
          // A ribbed pod: an ellipsoid with nine ribs running pole to pole.
          const z = Math.sqrt(1 - d2);
          const lon = Math.atan2(ex, z) + spin;
          const rib = Math.sin(lon * 9);
          const k = 0.55 * rib * Math.sqrt(1 - ey * ey);
          const nx = ex + Math.cos(lon) * k;
          const nz = z - Math.sin(lon) * k;
          const len = Math.hypot(nx, ey, nz);
          const lit = (nx * light[0] + ey * light[1] + nz * light[2]) / len;
          dark = clamp(1 - (lit * 0.9 + 0.25)) * (0.55 + 0.45 * z) + (1 - z) * 0.35;
          v = y + z * R * 0.34;
        } else {
          const sx = (x - cx) / (R * 1.15);
          const sy = (y - (cy + R * 1.3)) / (R * 0.2);
          dark = sx * sx + sy * sy < 1 ? 0.62 * (1 - sx * sx - sy * sy) + 0.12 : 0.06;
        }
        const along = Math.abs(((v / spacing) % 1) - 0.5) * spacing;
        const on = along < (clamp(dark) * spacing * 0.92 + 0.3) / 2;
        const i = (y * W + x) * 4;
        d[i] = on ? ir : fr;
        d[i + 1] = on ? ig : fg;
        d[i + 2] = on ? ib : fb;
        d[i + 3] = 255;
      }
    }
    bctx.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buffer, 0, 0, w, h);
  };

  draw(0);
  return {
    frame(t) {
      if (tick++ % 3 === 0) draw(t);
    },
  };
}

// ---- specimen: a photograph, dithered to three inks, with instrument marks --------

const ANNOTATION = { font: '11px "Departure Mono", monospace' };

function specimen({ ctx, w, h }, data) {
  const inks = [data.color || INK, data.mid || COBALT, data.field || PAPER].map(rgb);
  const accent = rgb(data.accent || "#c9f03a");
  const px = 2;
  const cols = Math.ceil(w / px);
  const rows = Math.ceil(h / px);
  const [fx = 0.6, fy = 0.4] = (data.focus || "").split(",").filter(Boolean).map(Number);
  const base = document.createElement("canvas");
  const lit = document.createElement("canvas");
  for (const c of [base, lit]) {
    c.width = cols;
    c.height = rows;
  }
  let ready = false;
  let scan = 0;

  const img = new Image();
  img.onload = () => {
    // Cover-fit the photo into the grid and read its luminance.
    const probe = document.createElement("canvas");
    probe.width = cols;
    probe.height = rows;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    const scale = Math.max(cols / img.width, rows / img.height);
    pctx.drawImage(
      img,
      (cols - img.width * scale) * fx,
      (rows - img.height * scale) * fy,
      img.width * scale,
      img.height * scale,
    );
    const src = pctx.getImageData(0, 0, cols, rows).data;
    const out = [base, lit].map((c) => c.getContext("2d").createImageData(cols, rows));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const lum = (0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]) / 255;
        const v = clamp((lum - 0.5) * 1.5 + 0.55) * 2;
        const level = Math.floor(v);
        const pick = Math.min(
          2,
          v - level > (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? level + 1 : level,
        );
        const plain = inks[pick];
        const marked = pick === 2 ? inks[2] : pick === 1 ? accent : inks[0];
        for (const [o, c] of [
          [out[0], plain],
          [out[1], marked],
        ]) {
          o.data[i] = c[0];
          o.data[i + 1] = c[1];
          o.data[i + 2] = c[2];
          o.data[i + 3] = 255;
        }
      }
    }
    base.getContext("2d").putImageData(out[0], 0, 0);
    lit.getContext("2d").putImageData(out[1], 0, 0);
    ready = true;
    draw();
  };
  img.onerror = () => console.warn(`specimen: could not load ${data.src}`);
  img.src = data.src;

  const draw = () => {
    if (!ready) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(base, 0, 0, cols * px, rows * px);
    // A scanning band, as if an instrument were reading the specimen.
    const band = Math.max(6, Math.floor(rows * 0.07));
    const top = Math.floor(scan % (rows + band)) - band;
    if (top + band > 0) {
      const y0 = Math.max(0, top);
      ctx.drawImage(
        lit,
        0,
        y0,
        cols,
        top + band - y0,
        0,
        y0 * px,
        cols * px,
        (top + band - y0) * px,
      );
    }
    annotate();
  };

  const annotate = () => {
    const tx = w * Number(data.tx || 0.62);
    const ty = h * Number(data.ty || 0.36);
    ctx.save();
    ctx.strokeStyle = data.field || PAPER;
    ctx.fillStyle = data.field || PAPER;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(tx, ty, 22, 0, Math.PI * 2);
    ctx.moveTo(tx - 34, ty);
    ctx.lineTo(tx - 12, ty);
    ctx.moveTo(tx + 12, ty);
    ctx.lineTo(tx + 34, ty);
    ctx.moveTo(tx, ty - 34);
    ctx.lineTo(tx, ty - 12);
    ctx.moveTo(tx, ty + 12);
    ctx.lineTo(tx, ty + 34);
    ctx.moveTo(tx + 16, ty + 16);
    ctx.lineTo(tx + 60, ty + 60);
    ctx.lineTo(tx + 90, ty + 60);
    ctx.stroke();
    // Label with a hard shadow, like the stuck-on tags.
    ctx.font = ANNOTATION.font;
    const text = (data.label || "specimen").toUpperCase();
    const lw = ctx.measureText(text).width + 16;
    const lx = Math.min(w - lw - 8, tx + 90);
    const ly = ty + 50;
    ctx.fillStyle = INK;
    ctx.fillRect(lx + 3, ly + 3, lw, 21);
    ctx.fillStyle = data.field || PAPER;
    ctx.fillRect(lx, ly, lw, 21);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, ly, lw, 21);
    ctx.fillStyle = INK;
    ctx.fillText(text, lx + 8, ly + 14.5);
    // Scale bar and corner ticks.
    ctx.fillStyle = data.field || PAPER;
    ctx.fillRect(14, h - 20, 60, 3);
    ctx.fillRect(14, h - 26, 2, 9);
    ctx.fillRect(72, h - 26, 2, 9);
    ctx.fillText((data.scale || "10 mm").toUpperCase(), 82, h - 15);
    for (const [x, y, sx, sy] of [
      [8, 8, 1, 1],
      [w - 8, 8, -1, 1],
      [8, h - 8, 1, -1],
      [w - 8, h - 8, -1, -1],
    ]) {
      ctx.fillRect(x, y, 14 * sx, 2 * sy);
      ctx.fillRect(x, y, 2 * sx, 14 * sy);
    }
    ctx.restore();
  };

  return {
    frame() {
      scan += 1.2;
      draw();
    },
  };
}

// ---- mosaic: a field of glyphs, with one large shape written in it ----------------

function mosaic({ ctx, w, h, seed, dpr }, data) {
  const tile = 15;
  const cols = Math.ceil(w / tile);
  const rows = Math.ceil(h / tile);
  const ink = data.color || PAPER;
  const faint = data.faint || "#4057ff";
  const field = data.field || COBALT;
  const r = rng(`mosaic:${seed}`);

  // A small alphabet, pre-drawn in both colours at device resolution.
  const letters = 40;
  const size = Math.round(13 * dpr);
  const sprites = [ink, faint].map((color) =>
    Array.from({ length: letters }, (_, i) => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      drawCells(c.getContext("2d"), markCells(`script-${seed}-${i}`), 0, 0, size, color);
      return c;
    }),
  );

  // The large shape: the theor mark, or a ring, measured in tiles.
  const big = data.shape === "ring" ? null : markOf(data);
  const inside = (col, row) => {
    const u = (col + 0.5) / cols;
    const v = (row + 0.5) / rows;
    if (!big) {
      const d = Math.hypot((u - 0.5) * (cols / rows), v - 0.5);
      return d > 0.24 && d < 0.44;
    }
    const span = Math.min(cols, rows) * 0.92;
    const gx = Math.floor(((col - (cols - span) / 2) / span) * GRID);
    const gy = Math.floor(((row - (rows - span) / 2) / span) * GRID);
    return gx >= 0 && gy >= 0 && gx < GRID && gy < GRID && big[gy * GRID + gx] === 1;
  };
  const mask = new Uint8Array(cols * rows);
  const letter = new Uint8Array(cols * rows);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      mask[row * cols + col] = inside(col, row) ? 1 : 0;
      letter[row * cols + col] = Math.floor(r() * letters);
    }
  }

  const draw = () => {
    ctx.fillStyle = field;
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        const sprite = sprites[mask[i] ? 0 : 1][letter[i]];
        ctx.drawImage(sprite, col * tile + 1, row * tile + 1, 13, 13);
      }
    }
  };
  draw();

  // A slow wave rewrites the letters as it passes, like text being recomputed.
  let tick = 0;
  return {
    frame(t) {
      if (tick++ % 2) return;
      const front = (t * 6) % (cols + rows);
      for (let row = 0; row < rows; row++) {
        const col = Math.floor(front - row);
        if (col < 0 || col >= cols) continue;
        const i = row * cols + col;
        letter[i] = hash(`${i}:${Math.floor(t)}`) % letters;
      }
      draw();
    },
  };
}
