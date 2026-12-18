// Renders the round 4 direction sketches (A, B, C): the same markup for every
// direction, styled and brought to life by sketches/<dir>/style.css and
// sketches/<dir>/life.js. Direction D has its own markup in render-d.ts.

import {
  ARTICLE,
  type Block,
  BODY,
  ELSEWHERE,
  type Entry,
  FAMILY,
  NAV,
  NOTE,
  PERSON,
  PROJECTS,
  WHO,
  WRITING,
} from "./content";
import { renderD } from "./render-d";
import { DIRECTIONS, type Direction, esc, life, type Page, pagesOf, shell } from "./shell";

export { isDirection, isPage } from "./shell";

/** Wraps the last characters of a title in spans that a direction may style as "degrading". */
function leakyTitle(title: string, tail = 5): string {
  const chars = [...title];
  const start = chars.length - tail;
  return chars
    .map((ch, i) =>
      i < start || ch === " " ? esc(ch) : `<span class="dg dg${i - start + 1}">${esc(ch)}</span>`,
    )
    .join("");
}

function siteHead(current: string): string {
  return `<header class="site-head">
  ${life("band", 'class="band" data-seed="head"')}
  <div class="wrap head-row">
    <a class="brand" href="#">${life("mark", 'class="mark"')}<span class="brand-name">theor</span></a>
    <nav class="site-nav meta">${NAV.map((n) => `<a href="#"${n === current ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
  </div>
</header>`;
}

function siteFoot(): string {
  return `<footer class="site-foot">
  ${life("band", 'class="band" data-seed="foot"')}
  <div class="wrap foot-row meta"><span>theor.net · built with wit</span><span>${ELSEWHERE.map(([k]) => `<a href="#">${esc(k)}</a>`).join(" · ")}</span></div>
</footer>`;
}

function block(b: Block): string {
  switch (b.t) {
    case "p":
      return `<p>${b.html}</p>`;
    case "h2":
    case "h3":
      return `<${b.t}>${esc(b.text)}</${b.t}>`;
    case "callout":
      return `<div class="callout callout-${b.tone}"><span class="callout-label meta">${esc(b.label)}</span><p>${b.html}</p></div>`;
    case "sidenote":
      return `<aside class="sidenote">${b.html}</aside>`;
    case "figure":
      return `<figure class="life-fig">${life("figure", 'data-seed="article" data-regrow')}<figcaption class="meta"><span>fig. 1 · grown on page load · seed <span data-seed-label>article</span></span><span class="hint">click to regrow</span></figcaption></figure>`;
    case "rule":
      return `<div class="rule" role="separator">${life("rule", 'data-seed="rule"')}</div>`;
  }
}

function article(dir: Direction): string {
  return shell(
    dir,
    "article",
    ARTICLE.title,
    `${siteHead("blog")}
<main class="wrap">
  <article>
    <header class="article-head">
      <p class="kicker meta"><a href="#">blog</a> / ai-aware-software-design</p>
      <h1>${leakyTitle(ARTICLE.title)}</h1>
      <p class="dek">${esc(ARTICLE.dek)}</p>
      <dl class="article-meta meta">${ARTICLE.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    </header>
    <nav class="toc meta" aria-label="Contents"><span class="toc-title">Contents</span><ol>${ARTICLE.toc.map((t) => `<li><a href="#">${esc(t)}</a></li>`).join("")}</ol></nav>
    <div class="prose">${BODY.map(block).join("\n")}</div>
  </article>
</main>
${siteFoot()}`,
  );
}

function entries(list: readonly Entry[], thumbs: boolean): string {
  return `<ul class="entries">${list
    .map(
      (e, i) => `<li class="entry">
      ${thumbs ? life("thumb", `class="thumb" data-seed="${esc(e.title)}-${i}"`) : ""}
      <a class="entry-title" href="#">${esc(e.title)}</a>
      ${e.description ? `<span class="entry-desc">${esc(e.description)}</span>` : ""}
      <span class="entry-meta meta">${e.meta.map((m) => `<span>${esc(m)}</span>`).join("")}</span>
    </li>`,
    )
    .join("")}</ul>`;
}

function home(dir: Direction): string {
  return shell(
    dir,
    "home",
    "Home",
    `${siteHead("index")}
<main class="wrap home">
  <section class="intro">
    <p class="kicker meta">index · rough · updated 2026-06-22</p>
    <h1>${leakyTitle(PERSON.greeting, 8)}</h1>
    <p class="lede">I aspire to build &amp; research to empower good agents of all kinds! I believe in a friendly, free, abundant world and want to help accelerate its arrival through thought and praxis.</p>
  </section>
  <section class="hero"><figure class="life-fig">${life("hero", 'data-seed="home" data-regrow')}<figcaption class="meta"><span>seed <span data-seed-label>home</span></span><span class="hint">click to regrow</span></figcaption></figure></section>
  <section class="writing"><h2><span>Writing</span></h2>${entries(WRITING, true)}</section>
  <section class="projects"><h2><span>Projects</span></h2>${entries(PROJECTS, false)}</section>
  <section class="who"><h2><span>Who is?</span></h2><p>So far, I:</p><ul>${WHO.map((w) => `<li>${w}</li>`).join("")}</ul></section>
  <section class="notes"><h2><span>Notes</span></h2><blockquote>${esc(NOTE.quote)}</blockquote><p>${esc(NOTE.body)}</p><p class="meta">${NOTE.meta.map(esc).join(" ")}</p></section>
  <section class="elsewhere"><h2><span>Elsewhere</span></h2><dl class="meta">${ELSEWHERE.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd><a href="#">${esc(v)}</a></dd></div>`).join("")}</dl></section>
</main>
${siteFoot()}`,
  );
}

function banner(extra = ""): string {
  return `<div class="banner ${extra}">${life("banner", 'data-seed="banner"')}<div class="banner-text"><span class="b-name">${esc(PERSON.name)}</span><span class="b-tag meta">${esc(PERSON.tagline)}</span><span class="b-url meta">${esc(PERSON.site)}</span></div></div>`;
}

function avatar(size: number, shape: "round" | "square" = "round"): string {
  return `<figure class="av"><span class="av-frame av-${shape}" style="width:${size}px;height:${size}px">${life("avatar", "")}</span><figcaption>${size}px</figcaption></figure>`;
}

function identity(dir: Direction): string {
  return shell(
    dir,
    "identity",
    "Identity sheet",
    `<main class="sheet">
  <h1 class="sheet-title">${esc(DIRECTIONS[dir])} <span>identity sheet</span></h1>

  <section><h2>Avatar, down to favicon size</h2>
    <div class="av-row">${avatar(200)}${avatar(96)}${avatar(48)}${avatar(32)}${avatar(16)}${avatar(96, "square")}${avatar(32, "square")}${avatar(16, "square")}</div>
  </section>

  <section><h2>On a social profile</h2>
    <div class="profile">
      ${banner("profile-banner")}
      <div class="profile-body">
        <span class="av-frame av-round profile-avatar">${life("avatar", "")}</span>
        <strong>${esc(PERSON.name)}</strong>
        <span class="profile-handle">${esc(PERSON.handle)}</span>
        <p>${esc(PERSON.tagline)} Founding technical team at Palisade. NeurIPS 2025. Posthaste, SPECial, wit.</p>
      </div>
    </div>
  </section>

  <section><h2>Profile banner, 3:1</h2>${banner()}</section>

  <section><h2>Link preview card, 1200 × 630</h2>
    <div class="og">${life("card", 'data-seed="card"')}<div class="og-text">
      <span class="og-site meta">${life("mark", 'class="mark"')}<span>theor.net / blog</span></span>
      <span class="og-title">${leakyTitle(ARTICLE.title)}</span>
      <span class="og-meta meta">blog note · updated 2026-06-25 · 6 min</span>
    </div></div>
  </section>

  <section><h2>The mark as a family: one generated glyph per site or project</h2>
    <div class="family">${FAMILY.map((name, i) => `<figure><span class="av-frame av-square" style="width:72px;height:72px">${life("avatar", i === 0 ? "" : `data-glyph="${name}"`)}</span><figcaption>${name}</figcaption></figure>`).join("")}</div>
  </section>

  <section><h2>Palette and type</h2>
    <div class="swatches">${[1, 2, 3, 4, 5, 6].map((i) => `<span class="swatch sw${i}"></span>`).join("")}</div>
    <div class="specimen">
      <p class="spec-display">${leakyTitle("Good agents of all kinds", 6)}</p>
      <p class="spec-body">LLMs equip everyone with a pocket “computer guy”. It would be naive to think this doesn’t change things for software developers.</p>
      <p class="spec-meta meta">blog note · updated 2026-06-25 · part of Blog · seed 0x7e0f</p>
    </div>
  </section>
</main>`,
  );
}

/** Dev page: candidate glyphs with their seeds, for choosing the mark. */
function glyphs(dir: Direction): string {
  const seeds = Array.from({ length: 72 }, (_, i) => `theor-${i}`);
  return shell(
    dir,
    "glyphs",
    "Glyph candidates",
    `<main class="sheet"><h1 class="sheet-title">Glyph candidates</h1><div class="family">${seeds.map((s) => `<figure><span class="av-frame av-square" style="width:72px;height:72px">${life("avatar", `data-glyph="${s}"`)}</span><figcaption>${s}</figcaption></figure>`).join("")}</div></main>`,
  );
}

/** Returns the page's HTML, or null when the direction has no such page. */
export function renderSketch(dir: Direction, page: Page): string | null {
  if (!pagesOf(dir).includes(page)) return null;
  if (dir === "d") return renderD(page);
  switch (page) {
    case "article":
      return article(dir);
    case "home":
      return home(dir);
    case "identity":
      return identity(dir);
    case "glyphs":
      return glyphs(dir);
    default:
      return null;
  }
}
