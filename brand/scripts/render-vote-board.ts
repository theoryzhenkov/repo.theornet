#!/usr/bin/env bun
// Compiles a single-file interactive reference-voting board HTML from a JSON round spec.
// Works inside Paseo's Interactive Views (`{"type":"html","path":"..."}` / side panel)
// with zero network requests by inlining local images as base64 data URIs.
//
// Usage:
//   bun run brand/scripts/render-vote-board.ts <round.json> <output.html>

import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";

interface RoundRef {
  id: string;
  title: string;
  category?: string;
  url?: string;
  imagePath?: string;
  images?: Array<{ path: string; caption?: string }>;
  why: string;
  probe?: string;
  control?: boolean;
}

interface RoundSpec {
  id: string;
  title: string;
  intro?: string;
  aspects?: string[];
  refs: RoundRef[];
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function safeJson(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

const MAX_IMAGE_DIM = 1400;

async function toDataUrl(rawPath: string, baseDir: string): Promise<string> {
  const abs = isAbsolute(rawPath) ? rawPath : resolve(baseDir, rawPath);
  const ext = extname(abs).toLowerCase();

  // Downscale large raster screenshots into crisp JPEGs (macOS sips) so 15+ card
  // boards stay ~1–2 MB instead of 7–15 MB of uncompressed PNG base64.
  if (ext !== ".svg" && ext !== ".gif" && process.platform === "darwin") {
    const tmpDir = await mkdtemp(join(tmpdir(), "vote-board-"));
    const outFile = join(tmpDir, "opt.jpg");
    try {
      const proc = Bun.spawn(
        [
          "sips",
          "-Z",
          String(MAX_IMAGE_DIM),
          "-s",
          "format",
          "jpeg",
          "-s",
          "formatOptions",
          "82",
          abs,
          "--out",
          outFile,
        ],
        { stdout: "ignore", stderr: "ignore" },
      );
      if ((await proc.exited) === 0) {
        const compressed = await readFile(outFile);
        const raw = await readFile(abs);
        if (compressed.length > 0 && compressed.length < raw.length) {
          return `data:image/jpeg;base64,${compressed.toString("base64")}`;
        }
      }
    } catch {
      // Fall back to original bytes below if sips is unavailable.
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  }

  const bytes = await readFile(abs);
  const mime = MIME_BY_EXT[ext] ?? "application/octet-stream";
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

async function buildHtml(spec: RoundSpec, baseDir: string): Promise<string> {
  const aspects = spec.aspects?.length
    ? spec.aspects
    : ["density", "chrome", "type", "colour", "tactility", "mood"];

  const hydratedRefs = await Promise.all(
    spec.refs.map(async (ref) => {
      const imgs: Array<{ src: string; caption?: string }> = [];
      if (ref.imagePath) {
        imgs.push({ src: await toDataUrl(ref.imagePath, baseDir) });
      }
      if (ref.images) {
        for (const item of ref.images) {
          imgs.push({
            src: await toDataUrl(item.path, baseDir),
            caption: item.caption,
          });
        }
      }
      return {
        id: ref.id,
        title: ref.title,
        category: ref.category ?? "",
        url: ref.url ?? "",
        why: ref.why,
        probe: ref.probe ?? "",
        control: Boolean(ref.control),
        images: imgs,
      };
    }),
  );

  const payload = safeJson({
    id: spec.id,
    title: spec.title,
    aspects,
    refs: hydratedRefs.map((r) => ({ id: r.id, title: r.title })),
  });

  const cardsHtml = hydratedRefs
    .map((ref, idx) => {
      const num = String(idx + 1).padStart(2, "0");
      const thumbs = ref.images
        .map(
          (img, imgIdx) => `
            <button type="button" class="img-btn" data-zoom-ref="${escapeHtml(ref.id)}" data-zoom-idx="${imgIdx}" aria-label="Zoom ${escapeHtml(ref.title)}">
              <img src="${img.src}" alt="${escapeHtml(img.caption || ref.title)}" loading="lazy" />
              ${img.caption ? `<span class="img-cap">${escapeHtml(img.caption)}</span>` : ""}
            </button>`,
        )
        .join("");

      const aspectHtml = aspects
        .map(
          (aspect) =>
            `<button type="button" class="chip" data-ref="${escapeHtml(ref.id)}" data-aspect="${escapeHtml(aspect)}" data-val="0">${escapeHtml(aspect)}</button>`,
        )
        .join("");

      return `
      <article class="card" data-ref-card="${escapeHtml(ref.id)}">
        <div class="card-head">
          <div class="card-title-wrap">
            <span class="num">${num}</span>
            <h2>${escapeHtml(ref.title)}</h2>
            ${ref.category ? `<span class="cat">${escapeHtml(ref.category)}</span>` : ""}
            ${ref.control ? `<span class="cat control">control</span>` : ""}
          </div>
          ${ref.url ? `<a class="ext" href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">${escapeHtml(ref.url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a>` : ""}
        </div>

        <div class="media-strip ${ref.images.length > 1 ? "multi" : "single"}">
          ${thumbs || `<div class="missing">No screenshot attached</div>`}
        </div>

        <div class="notes">
          <p class="why">${escapeHtml(ref.why)}</p>
          ${ref.probe ? `<p class="probe"><strong>Probe:</strong> ${escapeHtml(ref.probe)}</p>` : ""}
        </div>

        <div class="controls">
          <div class="scores" role="group" aria-label="Score ${escapeHtml(ref.title)}">
            <button type="button" class="score-btn" data-ref="${escapeHtml(ref.id)}" data-score="-1">-1 Reject</button>
            <button type="button" class="score-btn" data-ref="${escapeHtml(ref.id)}" data-score="0">0 Meh</button>
            <button type="button" class="score-btn" data-ref="${escapeHtml(ref.id)}" data-score="1">+1 Like</button>
            <button type="button" class="score-btn" data-ref="${escapeHtml(ref.id)}" data-score="2">+2 Yes, this</button>
          </div>
          <div class="chips" title="Click once to like (+), twice to dislike (-), third click clears">
            ${aspectHtml}
          </div>
          <input type="text" class="comment" data-comment-ref="${escapeHtml(ref.id)}" placeholder="One-line reaction (worth more than scores)..." />
        </div>
      </article>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(spec.title)}</title>
<style>
  :root {
    --bg: #111317;
    --surface: #181b21;
    --surface-2: #21252e;
    --border: #2d323e;
    --fg: #edf0f5;
    --muted: #98a1b2;
    --accent: #4c6ef5;
    --good: #3fb950;
    --bad: #f85149;
    --warn: #d29922;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 20px 20px 96px;
    background: var(--bg);
    color: var(--fg);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    line-height: 1.45;
  }
  header {
    max-width: 1240px;
    margin: 0 auto 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border);
  }
  .eyebrow {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 6px;
  }
  h1 {
    margin: 0 0 8px;
    font-size: 22px;
    font-weight: 600;
  }
  .intro {
    margin: 0;
    color: var(--muted);
    font-size: 14px;
    max-width: 820px;
  }
  .grid {
    max-width: 1240px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: 16px;
  }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .card[data-rated="1"] { border-color: #3c4d8a; }
  .card[data-rated="2"] { border-color: var(--good); }
  .card[data-rated="-1"] { border-color: #6b2f30; }
  .card-head {
    padding: 12px 14px 10px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    border-bottom: 1px solid var(--border);
  }
  .card-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .num {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: var(--accent);
  }
  .card h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  .cat {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--surface-2);
    color: var(--muted);
  }
  .cat.control {
    color: var(--warn);
    border: 1px solid rgba(210, 153, 34, 0.35);
  }
  .ext {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    color: var(--muted);
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ext:hover { color: var(--fg); }
  .media-strip {
    display: grid;
    gap: 4px;
    background: #090b0e;
    border-bottom: 1px solid var(--border);
  }
  .media-strip.single { grid-template-columns: 1fr; }
  .media-strip.multi { grid-template-columns: repeat(2, 1fr); }
  .img-btn {
    padding: 0;
    border: 0;
    background: #090b0e;
    cursor: zoom-in;
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    display: block;
    width: 100%;
  }
  .img-btn img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }
  .img-cap {
    position: absolute;
    left: 6px;
    bottom: 6px;
    background: rgba(17, 19, 23, 0.85);
    color: var(--fg);
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 4px;
  }
  .missing {
    padding: 28px;
    text-align: center;
    color: var(--muted);
    font-size: 12px;
  }
  .notes {
    padding: 10px 14px 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .why, .probe {
    margin: 0;
    font-size: 12.5px;
    color: var(--muted);
  }
  .probe strong { color: var(--fg); font-weight: 500; }
  .controls {
    padding: 10px 14px 14px;
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .scores {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 5px;
  }
  .score-btn {
    cursor: pointer;
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--muted);
    font-size: 11.5px;
    font-weight: 500;
    padding: 6px 4px;
    border-radius: 6px;
  }
  .score-btn:hover { color: var(--fg); border-color: #464e60; }
  .score-btn.active[data-score="-1"] { background: rgba(248,81,73,0.18); border-color: var(--bad); color: #ff9490; }
  .score-btn.active[data-score="0"] { background: rgba(152,161,178,0.18); border-color: var(--muted); color: var(--fg); }
  .score-btn.active[data-score="1"] { background: rgba(76,110,245,0.22); border-color: var(--accent); color: #b7c8ff; }
  .score-btn.active[data-score="2"] { background: rgba(63,185,80,0.22); border-color: var(--good); color: #8be99a; }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .chip {
    cursor: pointer;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--muted);
    font-size: 11px;
    padding: 2px 7px;
    border-radius: 999px;
  }
  .chip[data-val="1"] { background: rgba(63,185,80,0.18); border-color: var(--good); color: #8be99a; }
  .chip[data-val="-1"] { background: rgba(248,81,73,0.18); border-color: var(--bad); color: #ff9490; text-decoration: line-through; }
  .comment, .overall-input {
    width: 100%;
    background: var(--bg);
    color: var(--fg);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 7px 9px;
    font-size: 12.5px;
    font-family: inherit;
  }
  .comment:focus, .overall-input:focus {
    outline: none;
    border-color: var(--accent);
  }
  .footer-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(17, 19, 23, 0.96);
    border-top: 1px solid var(--border);
    padding: 12px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 20;
  }
  .footer-inner {
    max-width: 1240px;
    width: 100%;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .overall-input { flex: 1; min-width: 220px; }
  .count {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    color: var(--muted);
    white-space: nowrap;
  }
  .submit-btn {
    cursor: pointer;
    border: 0;
    background: var(--accent);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    padding: 8px 14px;
    border-radius: 7px;
    white-space: nowrap;
  }
  .submit-btn:hover { filter: brightness(1.08); }
  .modal {
    position: fixed;
    inset: 0;
    background: rgba(8, 10, 14, 0.92);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 24px;
    z-index: 50;
  }
  .modal.open { display: flex; }
  .modal-inner {
    max-width: 96vw;
    max-height: 92vh;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .modal img {
    max-width: 94vw;
    max-height: 84vh;
    object-fit: contain;
    border-radius: 6px;
    border: 1px solid var(--border);
  }
  .modal-cap {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    color: var(--muted);
  }
  .modal-close {
    cursor: pointer;
    background: var(--surface-2);
    color: var(--fg);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 4px 10px;
    font-size: 12px;
  }
</style>
</head>
<body>
  <header>
    <div class="eyebrow">${escapeHtml(spec.id)} // DESIGN CALIBRATION BOARD · CLICK ASPECTS ONCE (+), TWICE (-), THIRD CLEARS</div>
    <h1>${escapeHtml(spec.title)}</h1>
    ${spec.intro ? `<p class="intro">${escapeHtml(spec.intro)}</p>` : ""}
  </header>

  <main class="grid">${cardsHtml}</main>

  <div class="footer-bar">
    <div class="footer-inner">
      <input id="overall" class="overall-input" type="text" placeholder="Overall direction note across the whole round (optional)..." />
      <span id="count" class="count">0 / ${hydratedRefs.length} scored</span>
      <button id="submit" type="button" class="submit-btn">Send round feedback</button>
    </div>
  </div>

  <div id="modal" class="modal" role="dialog" aria-modal="true">
    <div class="modal-inner">
      <img id="modal-img" src="" alt="" />
      <div class="modal-cap">
        <span id="modal-label"></span>
        <button id="modal-close" type="button" class="modal-close">Close (Esc)</button>
      </div>
    </div>
  </div>

  <script>
    const META = ${payload};
    const state = { overall: "", refs: {} };
    for (const r of META.refs) {
      state.refs[r.id] = { score: null, aspects: {}, comment: "" };
    }

    const countEl = document.getElementById("count");
    const submitBtn = document.getElementById("submit");
    const overallEl = document.getElementById("overall");

    function updateSummary() {
      const scored = Object.values(state.refs).filter((r) => r.score !== null || r.comment.trim() || Object.keys(r.aspects).length > 0).length;
      countEl.textContent = scored + " / " + META.refs.length + " rated";
    }

    if (!window.__paseo?.hosted) {
      submitBtn.textContent = "Copy feedback JSON";
    }

    document.querySelectorAll(".score-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const refId = btn.dataset.ref;
        const val = Number(btn.dataset.score);
        const entry = state.refs[refId];
        entry.score = entry.score === val ? null : val;
        const card = document.querySelector('[data-ref-card="' + refId + '"]');
        card.querySelectorAll(".score-btn").forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.score) === entry.score);
        });
        if (entry.score === null) delete card.dataset.rated;
        else card.dataset.rated = String(entry.score);
        updateSummary();
      });
    });

    document.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const refId = chip.dataset.ref;
        const aspect = chip.dataset.aspect;
        const cur = Number(chip.dataset.val || "0");
        const next = cur === 0 ? 1 : cur === 1 ? -1 : 0;
        chip.dataset.val = String(next);
        if (next === 0) delete state.refs[refId].aspects[aspect];
        else state.refs[refId].aspects[aspect] = next;
        updateSummary();
      });
    });

    document.querySelectorAll(".comment").forEach((input) => {
      input.addEventListener("input", () => {
        state.refs[input.dataset.commentRef].comment = input.value;
        updateSummary();
      });
    });

    overallEl.addEventListener("input", () => {
      state.overall = overallEl.value;
    });

    // Zoom lightbox
    const modal = document.getElementById("modal");
    const modalImg = document.getElementById("modal-img");
    const modalLabel = document.getElementById("modal-label");
    document.querySelectorAll(".img-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const img = btn.querySelector("img");
        if (!img) return;
        modalImg.src = img.src;
        modalLabel.textContent = img.alt || btn.dataset.zoomRef;
        modal.classList.add("open");
      });
    });
    const closeModal = () => modal.classList.remove("open");
    document.getElementById("modal-close").addEventListener("click", closeModal);
    modal.addEventListener("click", (ev) => { if (ev.target === modal) closeModal(); });
    window.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeModal(); });

    submitBtn.addEventListener("click", async () => {
      const compactRefs = {};
      for (const [id, entry] of Object.entries(state.refs)) {
        if (entry.score !== null || entry.comment.trim() || Object.keys(entry.aspects).length > 0) {
          compactRefs[id] = {
            ...(entry.score !== null ? { score: entry.score } : {}),
            ...(Object.keys(entry.aspects).length > 0 ? { aspects: entry.aspects } : {}),
            ...(entry.comment.trim() ? { comment: entry.comment.trim() } : {}),
          };
        }
      }
      const result = {
        roundId: META.id,
        title: META.title,
        overallComment: state.overall.trim(),
        refs: compactRefs,
      };
      if (window.__paseo?.hosted) {
        window.__paseo.action("design_round_votes", result, "Submitted votes for " + META.title);
        submitBtn.textContent = "Sent to agent ✓";
        setTimeout(() => { submitBtn.textContent = "Send round feedback"; }, 2000);
      } else {
        const text = JSON.stringify(result, null, 2);
        try {
          await navigator.clipboard.writeText(text);
          submitBtn.textContent = "Copied JSON ✓";
        } catch {
          prompt("Copy feedback JSON:", text);
        }
        setTimeout(() => { submitBtn.textContent = "Copy feedback JSON"; }, 2000);
      }
    });
  </script>
</body>
</html>`;
}

async function main(): Promise<void> {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error("Usage: bun run render-vote-board.ts <round.json> <output.html>");
    process.exit(1);
  }
  const absIn = resolve(inputPath);
  const absOut = resolve(outputPath);
  const spec = JSON.parse(await readFile(absIn, "utf8")) as RoundSpec;
  const html = await buildHtml(spec, dirname(absIn));
  await writeFile(absOut, html, "utf8");
  console.log(`Rendered ${spec.refs.length} reference cards -> ${absOut}`);
}

await main();
