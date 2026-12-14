// The page shell shared by every direction sketch, and the list of directions
// and pages that exist.

export const DIRECTIONS = {
  a: "A · Paper with a leak",
  b: "B · Living glyphs",
  c: "C · Signal",
  d: "D · Overgrown signal",
} as const;
export type Direction = keyof typeof DIRECTIONS;

const SHARED_PAGES = ["article", "home", "identity", "glyphs"] as const;
const D_PAGES = [
  "home",
  "article",
  "family",
  "marks",
  "media",
  "emblem",
  "badges",
  "feed",
  "seal",
  "seals",
  "kit",
  "script",
] as const;
export const PAGES = [...SHARED_PAGES, ...D_PAGES] as const;
export type Page = (typeof PAGES)[number];

/** The pages a direction has: A, B and C share one set, D has its own. */
export function pagesOf(dir: Direction): readonly Page[] {
  return dir === "d" ? D_PAGES : SHARED_PAGES;
}

export function isDirection(value: string): value is Direction {
  return Object.hasOwn(DIRECTIONS, value);
}

export function isPage(value: string): value is Page {
  return (PAGES as readonly string[]).includes(value);
}

export const esc = (text: string): string =>
  text.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c,
  );

export const life = (kind: string, attrs = ""): string =>
  `<canvas data-life="${kind}" ${attrs}></canvas>`;

export function shell(dir: Direction, page: Page, title: string, body: string): string {
  return `<!doctype html>
<html lang="en" class="dir-${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ${esc(DIRECTIONS[dir])}</title>
<link rel="stylesheet" href="/sketch-assets/shared/base.css">
<link rel="stylesheet" href="/sketch-assets/${dir}/style.css">
</head>
<body class="page-${page}">
${body}
<nav class="switcher meta" aria-label="Sketch navigation">
  ${(Object.keys(DIRECTIONS) as Direction[])
    .filter((d) => pagesOf(d).includes(page))
    .map(
      (d) =>
        `<a href="/sketch/${d}/${page}"${d === dir ? ' aria-current="true"' : ""}>${d.toUpperCase()}</a>`,
    )
    .join("")}
  <span>·</span>
  ${pagesOf(dir)
    .filter((p) => p !== "glyphs")
    .map((p) => `<a href="/sketch/${dir}/${p}"${p === page ? ' aria-current="true"' : ""}>${p}</a>`)
    .join("")}
</nav>
<script type="module">
import { boot } from "/sketch-assets/shared/kit.js";
import * as life from "/sketch-assets/${dir}/life.js";
boot(life);
</script>
</body>
</html>`;
}
