// Captures screenshots, palette and fonts for every reference in a round.
//
// Usage: bun run src/capture.ts <roundId> [refId...] [--force]
// Uses the locally installed Google Chrome (override with CHROME_PATH).

import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "playwright-core";
import type { CaptureMeta, ImageReference, Reference, SiteReference } from "./model";
import { extractPalette } from "./palette";
import { Store } from "./store";

const CHROME_PATH =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const USER_AGENT_SUFFIX = "brand-lab-research/0.1";
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const MAX_FULL_HEIGHT = 6000;
const SETTLE_MS = 2500;

// Runs in the page. Weighs each element's first font family by the length of
// its own text, so body copy dominates over UI labels.
const FONTS_SCRIPT = `(() => {
  const weights = new Map();
  for (const el of document.querySelectorAll("body *")) {
    let text = "";
    for (const node of el.childNodes) if (node.nodeType === 3) text += node.textContent.trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    weights.set(family, (weights.get(family) || 0) + text.length);
  }
  return [...weights].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([f]) => f);
})()`;

// Runs in the page. Downsamples an image to at most 240px wide and returns RGBA bytes.
const pixelsScript = (dataUrl: string) => `(async () => {
  const img = new Image();
  img.src = ${JSON.stringify(dataUrl)};
  await img.decode();
  const scale = Math.min(1, 240 / img.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return Array.from(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
})()`;

async function samplePixels(page: Page, bytes: Uint8Array, mime: string): Promise<number[]> {
  await page.goto("about:blank");
  const dataUrl = `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
  return (await page.evaluate(pixelsScript(dataUrl))) as number[];
}

async function settle(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
  // Scroll through once so lazy-loaded images appear in the full-page shot.
  await page.evaluate(`(async () => {
    for (let y = 0; y < Math.min(document.body.scrollHeight, ${MAX_FULL_HEIGHT}); y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  })()`);
  await page.waitForTimeout(SETTLE_MS);
}

async function captureSite(
  browser: Browser,
  ref: SiteReference,
  dir: string,
): Promise<Omit<CaptureMeta, "refId" | "capturedAt">> {
  const desktop = await browser.newContext({
    viewport: DESKTOP,
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 ${USER_AGENT_SUFFIX}`,
  });
  const mobile = await browser.newContext({
    viewport: MOBILE,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent: `Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 ${USER_AGENT_SUFFIX}`,
  });

  try {
    const page = await desktop.newPage();
    await page.goto(ref.url, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await settle(page);
    await page.screenshot({ path: join(dir, "desktop.jpg"), type: "jpeg", quality: 82 });
    const fullHeight = Math.min(
      (await page.evaluate("document.documentElement.scrollHeight")) as number,
      MAX_FULL_HEIGHT,
    );
    const full = await page.screenshot({
      path: join(dir, "desktop-full.jpg"),
      type: "jpeg",
      quality: 78,
      fullPage: true,
      clip: { x: 0, y: 0, width: DESKTOP.width, height: Math.max(fullHeight, DESKTOP.height) },
    });
    const fonts = (await page.evaluate(FONTS_SCRIPT)) as string[];
    const palette = extractPalette(await samplePixels(page, full, "image/jpeg"));

    const shots: CaptureMeta["shots"] = { desktop: "desktop.jpg", desktopFull: "desktop-full.jpg" };
    // A mobile failure shouldn't discard the desktop capture.
    try {
      const mpage = await mobile.newPage();
      await mpage.goto(ref.url, { waitUntil: "domcontentloaded", timeout: 45_000 });
      await settle(mpage);
      await mpage.screenshot({ path: join(dir, "mobile.jpg"), type: "jpeg", quality: 80 });
      shots.mobile = "mobile.jpg";
    } catch (error) {
      console.warn(`warn    ${ref.id}: mobile capture failed: ${firstLine(error)}`);
    }

    return { shots, palette, fonts };
  } finally {
    await desktop.close();
    await mobile.close();
  }
}

// Image hosts such as Wikimedia answer bursts with 429; wait and retry rather than fail.
// Images are loaded by navigating Chrome to them: Wikimedia throttled Bun's fetch
// from the second request on, and Playwright's request API breaks under Bun.
async function fetchImage(
  page: Page,
  url: string,
  attempts = 5,
): Promise<{ mime: string; bytes: Uint8Array }> {
  for (let attempt = 1; ; attempt++) {
    const response = await page.goto(url, { timeout: 30_000 });
    if (!response) throw new Error(`GET ${url} returned no response`);
    if (response.status() === 429 && attempt < attempts) {
      const waitMs = 4000 * attempt;
      console.warn(`warn    429 from ${new URL(url).host}, retrying in ${waitMs / 1000}s`);
      await Bun.sleep(waitMs);
      continue;
    }
    if (!response.ok()) throw new Error(`GET ${url} -> ${response.status()}`);
    const mime = response.headers()["content-type"] ?? "image/jpeg";
    if (!mime.startsWith("image/")) throw new Error(`GET ${url} returned ${mime}, not an image`);
    return { mime, bytes: new Uint8Array(await response.body()) };
  }
}

function firstLine(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.split("\n")[0] ?? message;
}

function extensionFor(mime: string): string {
  if (mime.includes("svg")) return "svg";
  if (mime.includes("avif")) return "avif";
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  return "jpg";
}

async function captureImages(
  browser: Browser,
  ref: ImageReference,
  dir: string,
): Promise<Omit<CaptureMeta, "refId" | "capturedAt">> {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    const images: string[] = [];
    let pixels: number[] = [];
    for (const [index, source] of ref.images.entries()) {
      const { mime, bytes } = await fetchImage(page, source.url);
      const name = `img-${index + 1}.${extensionFor(mime)}`;
      await Bun.write(join(dir, name), bytes);
      images.push(name);
      // concat, not push(...spread): a spread of ~300k values overflows the stack.
      pixels = pixels.concat(await samplePixels(page, bytes, mime));
    }
    return { shots: { images }, palette: extractPalette(pixels), fonts: [] };
  } finally {
    await context.close();
  }
}

async function captureRef(
  browser: Browser,
  store: Store,
  roundId: string,
  ref: Reference,
): Promise<CaptureMeta> {
  const dir = store.mediaDir(roundId, ref.id);
  await mkdir(dir, { recursive: true });
  const base = { refId: ref.id, capturedAt: new Date().toISOString() };
  try {
    const result =
      ref.kind === "site"
        ? await captureSite(browser, ref, dir)
        : await captureImages(browser, ref, dir);
    return { ...base, ...result };
  } catch (error) {
    return { ...base, shots: {}, palette: [], fonts: [], error: firstLine(error) };
  }
}

async function main(): Promise<void> {
  const args = Bun.argv.slice(2);
  const force = args.includes("--force");
  const [roundId, ...only] = args.filter((a) => a !== "--force");
  if (!roundId) {
    console.error("usage: bun run src/capture.ts <roundId> [refId...] [--force]");
    process.exit(2);
  }

  const store = new Store();
  const round = await store.loadRound(roundId);
  const refs = round.refs.filter((r) => only.length === 0 || only.includes(r.id));

  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  try {
    for (const ref of refs) {
      const existing = await store.loadMeta(roundId, ref.id);
      if (existing && !existing.error && !force) {
        console.log(`skip    ${ref.id} (already captured)`);
        continue;
      }
      const meta = await captureRef(browser, store, roundId, ref);
      // A failed re-capture must not replace a good earlier one.
      if (meta.error && existing && !existing.error) {
        console.log(`FAILED  ${ref.id}: ${meta.error} (kept previous capture)`);
        continue;
      }
      await store.saveMeta(roundId, meta);
      console.log(
        meta.error
          ? `FAILED  ${ref.id}: ${meta.error}`
          : `ok      ${ref.id}  fonts=${meta.fonts.join(" | ")}`,
      );
    }
  } finally {
    await browser.close();
  }
}

if (import.meta.main) await main();
