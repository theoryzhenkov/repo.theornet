// Dev helper: screenshot a URL with local Chrome.
//
// Usage: bun run src/shot.ts <url> <out.png> [width=1440] [height=900] [--full]

import { chromium } from "playwright-core";

const CHROME_PATH =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const args = Bun.argv.slice(2);
const full = args.includes("--full");
const [url, out, width = "1440", height = "900"] = args.filter((a) => a !== "--full");
if (!url || !out) {
  console.error("usage: bun run src/shot.ts <url> <out.png> [width] [height] [--full]");
  process.exit(2);
}

const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: Number(width), height: Number(height) },
  });
  page.on("pageerror", (error) => console.error(`page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") console.error(`console: ${message.text()}`);
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out, fullPage: full });
} finally {
  await browser.close();
}
