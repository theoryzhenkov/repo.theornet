// Direction D, "Overgrown signal": direction C opened up after round 4. It has
// its own markup, because the point is a looser, layered layout that the shared
// A/B/C skeleton cannot express. Looks live in sketches/d/.

import { TEXTS } from "../../sketches/d/lojban.js";
import { ALPHABETS, DEFAULT_SET, measure, SET_NAMES } from "../../sketches/d/midline.js";
import { ARTICLE, type Block, BODY, FAMILY, NAV, PROJECTS, WHO, WRITING } from "./content";
import { esc, life, type Page, shell } from "./shell";

const COBALT = "#2438f5";
const PAPER = "#eee9dc";
const INK = "#141414";
const ORANGE = "#f2621d";

/**
 * Everything in the family, with what it does, its colour, and the two targets
 * its mark can be chosen against: its initial and a sign of what it does.
 */
interface Thing {
  does: string;
  color: string;
  letter: string;
  sign?: string;
  /** True when the sign is a guess from the name alone. */
  guess?: boolean;
  /** Two letters that name it in the badge set. */
  code: string;
  /**
   * The variant Theo picked in round 7, or "proposed" for a hand-drawn
   * proposal; both are pinned in sketches/shared/picks.js.
   */
  pick?: number | "proposed";
}

const THINGS: Record<string, Thing> = {
  posthaste: {
    does: "email workstation",
    color: COBALT,
    letter: "P",
    sign: "mail",
    code: "PH",
    pick: "proposed",
  },
  schedule: {
    does: "book a time to talk",
    color: "#1d6a35",
    letter: "S",
    sign: "clock",
    code: "SC",
    pick: 7,
  },
  special: {
    does: "specification standard",
    color: "#df3524",
    letter: "S",
    sign: "page",
    code: "SP",
    pick: 2,
  },
  call: { does: "video calls", color: "#7440d8", letter: "C", sign: "bubble", code: "CL", pick: 7 },
  cue: { does: "generative art", color: ORANGE, letter: "C", sign: "sparkle", code: "CU", pick: 2 },
  graph: {
    does: "map of the site's pages",
    color: "#0d7d78",
    letter: "G",
    sign: "nodes",
    code: "GR",
    pick: "proposed",
  },
  home: {
    does: "personal website",
    color: "#8a5a12",
    letter: "H",
    sign: "house",
    code: "HM",
    pick: 6,
  },
  blank: {
    does: "calmer browsing",
    color: "#8c877b",
    letter: "B",
    sign: "frame",
    code: "BL",
    pick: 0,
  },
};

const thing = (name: string): Thing | undefined => THINGS[name];

/** The target a project's mark is chosen against on the pages: its sign if it has one. */
function markTarget(name: string): string {
  const t = thing(name);
  if (!t) throw new Error(`render-d: no mark for "${name}"`);
  return t.sign ? `sign:${t.sign}` : `letter:${t.letter}`;
}

/**
 * data-* attributes selecting a project's mark: its pinned pick, or the best
 * glyph for its sign when nothing has been picked. Empty for theor.
 */
function markData(name?: string): string {
  if (!name || name === "theor") return "";
  return thing(name)?.pick === undefined
    ? `data-target="${esc(markTarget(name))}"`
    : `data-pick="${esc(name)}"`;
}

/** A pixel mark from the round 7 lab. Without a name it is the theor mark. */
function pixelMark(size: number, name?: string, color?: string, extra = ""): string {
  const attrs = [
    `class="d-glyph" style="width:${size}px;height:${size}px"`,
    markData(name),
    color ? `data-color="${color}"` : "",
    extra,
  ];
  return life("mark", attrs.filter(Boolean).join(" "));
}

/**
 * A project's mark as used on the pages: its flat seal master, the glyph
 * knocked out of a disc. Without a name it is theor's; without a colour, the
 * project's own.
 */
function mark(size: number, name = "theor", color = thing(name)?.color ?? COBALT): string {
  return life(
    "seal",
    `class="d-glyph" style="width:${size}px;height:${size}px" data-pick="${esc(name)}" data-treat="flat" data-color="${color}"`,
  );
}

function head(current: string): string {
  return `<header class="d-head">
  <a class="d-brand" href="/sketch/d/home">${mark(30)}<span>theor</span></a>
  <nav class="d-nav meta">${NAV.map((n) => `<a href="#"${n === current ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
  <button class="d-switch meta" type="button" data-sim aria-pressed="true" title="Pause or resume the simulation"><span class="d-switch-track"><span class="d-switch-knob"></span></span>sim</button>
</header>`;
}

/**
 * The rail: the one element every theor site and product carries. The family
 * of glyphs doubles as navigation between them; the current one is lit in its
 * own colour. `color` inks the unlit seals; `litColor` the current one, for
 * rails whose ground is too close to the project's own colour.
 */
function rail(current: string, tone = "", color?: string, litColor?: string): string {
  const family: readonly string[] = FAMILY;
  const names = family.includes(current) ? family : [...family, current];
  const item = (name: string): string => {
    const lit = name === current;
    const ink = litColor ?? thing(name)?.color ?? INK;
    const style = lit ? ` style="--lit:${ink}"` : "";
    return `<a href="#" title="${name}"${lit ? ' aria-current="true"' : ""}${style}>${mark(18, name, lit ? ink : (color ?? INK))}</a>`;
  };
  return `<footer class="d-rail ${tone}">
  <a class="d-rail-home meta" href="/sketch/d/home">${mark(18, "theor", color)}<span>theor.net</span></a>
  <span class="d-rail-family">${names.map(item).join("")}</span>
  <span class="d-rail-note meta">one of ${names.length} things grown here</span>
</footer>`;
}

/** A stuck-on label naming a project, with its mark. */
function tag(name: string): string {
  return `<figcaption class="d-tag meta">${mark(16, name)}${esc(name)}</figcaption>`;
}

function home(): string {
  return shell(
    "d",
    "home",
    "Home",
    `${head("index")}
<main class="d-home">
  <section class="d-stage">
    ${life("blob", 'class="layer l-mass" style="--depth:0.4" data-form="mass" data-seed="home" data-regrow')}
    <div class="layer d-hello" style="--depth:0.1">
      <p class="meta">digital garden · rough · updated 2026-06-22</p>
      <h1><span>Hello! I’m Theo Ryzhenkov.</span></h1>
      <p class="d-lede">I build &amp; research to empower good agents of all kinds.</p>
    </div>
    ${life("vine", 'class="layer l-vine" style="--depth:0.75" data-plan="stage" data-seed="home-3"')}
    <p class="layer d-tag t-mass meta" style="--depth:1"><b>fig. 0</b> lichen, simulated</p>
    ${life("script", `class="layer l-script" style="--depth:1" data-seed="home" data-size="16" data-color="${COBALT}"`)}
  </section>

  <section class="d-writing">
    <h2 class="meta">writing</h2>
    <ul>${WRITING.map((e) => `<li>${life("blob", `class="spec" data-form="specimen" data-seed="${esc(e.title)}"`)}<a href="/sketch/d/article">${esc(e.title)}</a><span class="meta">${esc(e.meta.at(-1) ?? "")}</span></li>`).join("")}</ul>
  </section>

  <section class="d-collage">
    <h2 class="meta">things</h2>
    <figure class="layer piece p-riso" style="--depth:0.15"><i class="tape"></i>${life("scrap", 'data-seed="special"')}${tag("special")}</figure>
    <figure class="layer piece p-grass" style="--depth:0.5">${life("grass", 'data-seed="schedule"')}${tag("schedule")}</figure>
    <figure class="layer piece p-engrave" style="--depth:0.3">${life("engrave", `data-field="${ORANGE}"`)}${tag("cue")}</figure>
    <figure class="layer piece p-specimen" style="--depth:0.22">${life("specimen", 'data-src="/sketch-assets/d/img/fern.jpg" data-focus="0.55,0.3" data-tx="0.5" data-ty="0.2" data-label="fig. 2 · fiddlehead, unfurling" data-scale="20 mm"')}${tag("graph")}</figure>
    <figure class="layer piece p-mosaic" style="--depth:0.4">${life("mosaic", `data-seed="posthaste" data-target="${markTarget("posthaste")}"`)}${tag("posthaste")}</figure>
    ${life("vine", 'class="layer c-vine" style="--depth:0.8" data-plan="sprig" data-seed="collage"')}
  </section>

  <section class="d-logos">${PROJECTS.map((p) => {
    const name = p.title.toLowerCase();
    return `<a href="#">${mark(52, name)}<span>${esc(p.title)}</span></a>`;
  }).join("")}</section>

  <section class="d-who">
    <h2 class="meta">who is?</h2>
    <ul>${WHO.map((w) => `<li>${w}</li>`).join("")}</ul>
  </section>
</main>
${rail("theor")}`,
  );
}

function block(b: Block): string {
  switch (b.t) {
    case "p":
      return `<p>${b.html}</p>`;
    case "h2":
    case "h3":
      return `<${b.t}>${esc(b.text)}</${b.t}>`;
    case "callout":
      return `<aside class="slip slip-${b.tone}"><span class="d-tag meta">${esc(b.label)}</span><p>${b.html}</p></aside>`;
    case "sidenote":
      return `<aside class="d-side">${b.html}</aside>`;
    case "figure":
      return `<figure class="d-fig">${life("blob", 'data-form="figure" data-seed="article" data-regrow')}<figcaption class="meta"><span><b>fig. 1</b> grown on page load · seed <span data-seed-label>article</span></span><span>click to regrow</span></figcaption></figure>`;
    case "rule":
      return `<div class="d-rule" role="separator">${life("script", `data-seed="rule" data-size="16" data-color="${COBALT}"`)}</div>`;
  }
}

function article(): string {
  return shell(
    "d",
    "article",
    ARTICLE.title,
    `${life("blob", 'class="layer a-mass" style="--depth:0.3" data-form="drift" data-seed="article-head"')}
${life("vine", 'class="a-vine" data-plan="margin" data-seed="article"')}
${head("blog")}
<main class="d-article">
  <header class="a-head">
    <p class="meta"><a href="#">blog</a> / ai-aware-software-design</p>
    <h1><span>${esc(ARTICLE.title)}</span></h1>
    <p class="a-dek">${esc(ARTICLE.dek)}</p>
    <p class="a-meta meta">${ARTICLE.meta.map(([k, v]) => `<span>${esc(k)} <b>${esc(v)}</b></span>`).join("")}</p>
  </header>
  <nav class="a-toc meta" aria-label="Contents"><ol>${ARTICLE.toc.map((t) => `<li><a href="#">${esc(t)}</a></li>`).join("")}</ol></nav>
  <div class="a-prose">${BODY.map(block).join("\n")}</div>
</main>
${rail("theor")}`,
  );
}

function productWindow(host: string, kind: string, inner: string, railHtml: string): string {
  return `<section class="win win-${kind}">
  <div class="win-bar meta"><span class="win-dots"><i></i><i></i><i></i></span><span>${esc(host)}</span></div>
  <div class="win-body">${inner}</div>
  ${railHtml}
</section>`;
}

function family(): string {
  const posthaste = productWindow(
    "posthaste.theor.net",
    "dither",
    `${life("blob", 'class="win-art" data-form="mass" data-seed="posthaste"')}
    <p class="win-logo">${mark(40, "posthaste")}<span>posthaste</span></p>
    <h2><span>A modern, fast &amp; powerful OSS email workstation.</span></h2>
    <p class="win-keys"><a class="key" href="#">get posthaste</a><a class="key key-quiet" href="#">docs</a></p>`,
    rail("posthaste"),
  );
  const schedule = productWindow(
    "schedule.theor.net",
    "grass",
    `${life("field", 'class="win-art" data-seed="schedule"')}
    <div class="win-card">
      <p class="win-logo">${mark(40, "schedule", "#0f2416")}<span>schedule</span></p>
      <h2>Find a time to talk.</h2>
      <p class="win-keys"><a class="key" href="#">pick a slot</a></p>
    </div>`,
    rail("schedule", "rail-deep", "#c9ea5c", "#c9ea5c"),
  );
  const special = productWindow(
    "special.theor.net",
    "riso",
    `${life("scrap", 'class="win-art" data-seed="special" data-as="card"')}
    <p class="win-logo">${mark(40, "special")}<span>SPECial</span></p>
    <h2>A specification standard for the AI era.</h2>
    <p class="win-keys"><a class="key" href="#">read the standard</a></p>`,
    rail("special", "rail-riso"),
  );
  const cue = productWindow(
    "cue.theor.net",
    "engrave",
    `${life("engrave", `class="win-art" data-field="${ORANGE}" data-seed="cue"`)}
    <div class="win-cue">
      <p class="win-logo">${mark(40, "cue", INK)}<span>cue</span></p>
      <h2>Generative art, grown slowly.</h2>
      <p class="win-keys"><a class="key key-quiet" href="#">enter the gallery</a></p>
    </div>`,
    rail("cue", "rail-orange", undefined, INK),
  );
  return shell(
    "d",
    "family",
    "One garden, many products",
    `<main class="d-family">
  <header class="sheet-note">
    <h1>One garden, many products</h1>
    <p>The home page is a collage of the aesthetics. Each product takes one medium and one colour from it and stays inside them. Three things never change: the generated mark as the logo, the pixel type for labels and buttons, and the rail at the bottom, where the row of marks links the sites and the current one is lit in its colour.</p>
  </header>
  ${posthaste}
  ${schedule}
  ${special}
  ${cue}
</main>`,
  );
}

// ---- the mark lab ----------------------------------------------------------------

function candidates(spec: string, color: string, label: string): string {
  const cell = (rank: number): string =>
    `<figure>${life("mark", `class="lab-mark" data-target="${esc(spec)}" data-rank="${rank}" data-color="${color}"`)}<figcaption class="meta">${esc(label)} ${rank + 1}</figcaption></figure>`;
  const small = [0, 1, 2, 3]
    .map((rank) =>
      life(
        "mark",
        `class="lab-tiny" data-target="${esc(spec)}" data-rank="${rank}" data-color="${color}"`,
      ),
    )
    .join("");
  return `<div class="lab-row">
    <figure class="lab-goal">${life("target", `class="lab-mark" data-target="${esc(spec)}"`)}<figcaption class="meta">target</figcaption></figure>
    ${[0, 1, 2, 3].map(cell).join("")}
    <div class="lab-small">${small}</div>
  </div>`;
}

/** The unedited best glyph for a target, then its edits, numbered for comments. */
function variantRow(spec: string, color: string, label: string): string {
  const shown = [0, 1, 2, 3, 4, 5, 6, 7];
  const cell = (v: number): string =>
    `<figure>${life("mark", `class="lab-mark" data-target="${esc(spec)}" data-variant="${v}" data-color="${color}"`)}<figcaption class="meta">${v ? `${esc(label)} v${v}` : esc(label)}<span class="how"></span></figcaption></figure>`;
  const small = shown
    .map((v) =>
      life(
        "mark",
        `class="lab-tiny" data-target="${esc(spec)}" data-variant="${v}" data-color="${color}"`,
      ),
    )
    .join("");
  return `<div class="lab-row">
    <figure class="lab-goal">${life("target", `class="lab-mark" data-target="${esc(spec)}"`)}<figcaption class="meta">target</figcaption></figure>
    ${shown.map(cell).join("")}
    <div class="lab-small">${small}</div>
  </div>`;
}

const THEOR_IDEAS: ReadonlyArray<readonly [string, string, string]> = [
  [
    "sign:at-hook",
    "θ@ hook",
    "The θ 4 you liked: the ring breaks at the top right, a dot sits in the gap, and the bar curls in from the right like an @.",
  ],
  [
    "sign:at-sun",
    "θ@ sun",
    "A closed ring with a dot at its heart and a tail down the right side: an @ that keeps θ's round body.",
  ],
  [
    "sign:at-tail",
    "θ@ tail",
    "θ with its lower-right quarter open, so the bar runs out like an @'s tail. On this grid it turns into an e.",
  ],
];

function marks(): string {
  const names = Object.keys(THINGS);
  return shell(
    "d",
    "marks",
    "Mark lab",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>Mark lab: legible, but still letters</h1>
    <p>Each row starts from the glyph you liked (the first pick from the search), then edits it to look more like a letter from an invented script: one or two segments cut, a straight segment bent into an arc, a dot added. An edit is kept only if it still looks like the sign. The edit is named under each mark. Refer to them as, say, “mail v3”.</p>
  </header>

  <section>
    <h2 class="meta">theor: θ crossed with @</h2>
    ${THEOR_IDEAS.map(([spec, label, why]) => `<div class="lab-idea"><p><b>${esc(label)}</b> ${esc(why)}</p>${candidates(spec, INK, label)}${variantRow(spec, INK, label)}</div>`).join("")}
  </section>

  <section>
    <h2 class="meta">projects: the sign, then edits of it</h2>
    ${names
      .map((name) => {
        const t = THINGS[name] as Thing;
        const spec = markTarget(name);
        const label = t.sign ?? t.letter;
        return `<div class="lab-thing" style="--c:${t.color}">
      <h3><span class="chip"></span>${esc(name)} <small>${esc(t.does)}${t.guess ? " · sign guessed from the name" : ""}${t.sign ? "" : " · no sign yet, so its letter"}</small></h3>
      ${variantRow(spec, t.color, label)}
    </div>`;
      })
      .join("")}
  </section>

  <section>
    <h2 class="meta">the test: can you tell them apart?</h2>
    <p class="lab-note">Each project's mark: your round 7 pick, or a hand-drawn proposal for posthaste and graph. Top row: no names, no colour. Bottom row: as app icons.</p>
    <div class="lab-test">${names.map((name) => pixelMark(44, name, INK)).join("")}</div>
    <div class="lab-test lab-icons">${names.map((name) => `<figure>${pixelMark(56, name, PAPER, `data-bg="${thing(name)?.color}"`)}<figcaption class="meta">${esc(name)}</figcaption></figure>`).join("")}</div>
  </section>
</main>`,
  );
}

// ---- the media: every visual register side by side ----------------------------------

function media(): string {
  const tiles: ReadonlyArray<readonly [string, string, string]> = [
    [
      "lichen",
      "Dithered noise, grown on the paper (rounds 4 and 5).",
      life("blob", 'data-form="figure" data-seed="media"'),
    ],
    [
      "vine",
      "Pixel growth that crosses the layout.",
      life("vine", 'data-plan="sprig" data-seed="media-vine"'),
    ],
    [
      "grass",
      "Character grass that bends from the pointer (B).",
      life("field", 'data-seed="media-grass"'),
    ],
    [
      "riso drawing",
      "Wandering lines and grainy discs (A).",
      life("scrap", 'data-seed="media-riso"'),
    ],
    [
      "engraving · new",
      "A 3D form drawn in engraved lines, turning slowly, on a colour field.",
      life("engrave", `data-field="${ORANGE}"`),
    ],
    [
      "specimen · new",
      "A real photograph, dithered to three inks, with instrument marks and a scanning band.",
      life(
        "specimen",
        'data-src="/sketch-assets/d/img/sporophytes.jpg" data-focus="0.5,0.4" data-tx="0.47" data-ty="0.3" data-label="sporophytes, ×12" data-scale="5 mm"',
      ),
    ],
    [
      "mosaic · new",
      "A field of glyphs with one large mark written in it; a wave keeps rewriting them.",
      life("mosaic", 'data-seed="media-mosaic"'),
    ],
    [
      "mosaic, ring",
      "The same, with a plain shape and different colours.",
      life(
        "mosaic",
        `data-seed="media-ring" data-shape="ring" data-field="${INK}" data-color="#c9f03a" data-faint="#2f2f2f"`,
      ),
    ],
  ];
  return shell(
    "d",
    "media",
    "Media",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>The media, side by side</h1>
    <p>Rounds 4 and 5 mostly recoloured noise. Like Antikythera, D now draws on several different media: different techniques, not only different colours. Numbered so you can refer to them.</p>
  </header>
  <div class="media-grid">${tiles.map(([name, note, canvas], i) => `<figure class="media-tile">${canvas}<figcaption><span class="meta"><b>${i + 1}</b> ${esc(name)}</span><span>${esc(note)}</span></figcaption></figure>`).join("")}</div>
</main>`,
  );
}

// ---- round 8: a solid emblem, a badge set, and a test of standing out -------------

const LIME = "#c9f03a";

/** The emblem forms, as drawn by the "emblem" canvas kind in life.js. */
const FORMS: ReadonlyArray<readonly [string, string]> = [
  ["disc", "Cut out of a disc. A round avatar crop loses nothing."],
  [
    "seal",
    "A disc with one square corner, echoing the hook's own corner. A silhouette of its own.",
  ],
  ["block", "Cut out of a square, like an app icon."],
  ["bold", "The glyph alone at logo weight: half again as thick as the script."],
  ["thin", "The glyph alone at script weight, as in round 7. The control."],
];

function emblemArt(form: string, size: number, color: string, extra = "", cls = ""): string {
  return life(
    "emblem",
    `class="d-emblem ${cls}" style="width:${size}px;height:${size}px" data-form="${form}" data-color="${color}" ${extra}`,
  );
}

/** How a square avatar image looks after a platform crops it to a circle. */
function avatarCrop(form: string, size: number): string {
  return `<span class="av-crop" style="width:${size}px;height:${size}px">${emblemArt(form, size, COBALT)}</span>`;
}

function emblemPage(): string {
  const sizes = [96, 48, 32, 24, 16];
  return shell(
    "d",
    "emblem",
    "The theor emblem",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>The theor emblem: the hook, with mass</h1>
    <p>Your pick, θ@ hook v5, at two weights. The <b>script weight</b> is the thin stroke the glyphs have always had. Glyphs that run as text, labels and texture keep it. The <b>mark weight</b> makes the stroke half again as thick, for the glyph standing alone as a logo. The emblem is the mark weight cut out of a solid shape, so the brand has one filled silhouette, as Marathon has. Cobalt is the colour to own; lime is the second.</p>
  </header>

  <section>
    <h2 class="meta">five forms</h2>
    <div class="em-forms">${FORMS.map(
      ([form, note]) => `<figure>
      <div class="em-tile">${emblemArt(form, 132, COBALT)}</div>
      <div class="em-tile em-dark">${emblemArt(form, 132, LIME)}</div>
      <figcaption><span class="meta"><b>${form}</b></span><span>${esc(note)}</span></figcaption>
    </figure>`,
    ).join("")}</div>
  </section>

  <section>
    <h2 class="meta">at real sizes, and cropped to a circle</h2>
    <p class="lab-note">Left: 96, 48, 32, 24 and 16 px. Right: what a round avatar crop (GitHub, X, Bluesky, Slack) leaves, at 96 and 40 px.</p>
    ${FORMS.map(
      ([form]) =>
        `<div class="em-sizes"><span class="meta">${form}</span>${sizes.map((n) => emblemArt(form, n, COBALT)).join("")}<span class="em-gap"></span>${avatarCrop(form, 96)}${avatarCrop(form, 40)}</div>`,
    ).join("")}
  </section>

  <section>
    <h2 class="meta">in use</h2>
    <div class="em-profile">
      <div class="em-banner">
        ${emblemArt("disc", 700, COBALT, 'data-hole="#e2dccd"')}
        <p class="meta em-code">θ@-05 · theor.net</p>
        <p class="em-banner-name">Theo Ryzhenkov</p>
        <p class="meta em-banner-line">AI safety research · software · a digital garden</p>
        ${life("script", `class="em-script" data-seed="banner" data-size="14" data-color="${INK}"`)}
      </div>
      <span class="em-avatar">${avatarCrop("disc", 132)}</span>
      <p class="em-profile-name"><b>Theo Ryzhenkov</b> <span>@theor.net</span></p>
    </div>
    <div class="em-uses">
      <figure class="em-slide">
        <span class="em-slide-mark">${emblemArt("disc", 26, LIME)}<span class="meta">theor.net</span></span>
        <h3>Subthreshold refusal</h3>
        <p>What a steering vector does below the point where the model refuses.</p>
        <span class="meta em-slide-no">08 / 24</span>
      </figure>
      <figure class="em-key"><span class="em-key-cap">${emblemArt("bold", 58, INK)}</span><figcaption class="meta">keycap · physical</figcaption></figure>
      <figure class="em-key em-sticker">${emblemArt("seal", 120, COBALT, 'data-hole="#fbf8f0"')}<figcaption class="meta">sticker · seal</figcaption></figure>
    </div>
  </section>
</main>`,
  );
}

/** A project's square badge: colour, two-letter code, number, and its glyph cut in. */
function badge(name: string, index: number, size: number): string {
  const t = thing(name) as Thing;
  const glyph =
    t.pick === undefined
      ? ""
      : emblemArt("bold", Math.round(size * 0.42), PAPER, markData(name), "badge-glyph");
  return `<span class="badge" style="--c:${t.color};--s:${size}px"><b class="badge-code">${t.code}</b><span class="badge-no meta">${String(index + 1).padStart(2, "0")}</span>${glyph}</span>`;
}

/** A small square in the project's colour carrying either its glyph or its code. */
function tile(name: string, size: number, by: "glyph" | "code"): string {
  const t = thing(name) as Thing;
  const inner =
    by === "code" || t.pick === undefined
      ? `<b>${t.code}</b>`
      : emblemArt("bold", Math.round(size * 0.78), PAPER, markData(name));
  return `<span class="tile" style="--c:${t.color};--s:${size}px">${inner}</span>`;
}

function badgesPage(): string {
  const names = Object.keys(THINGS);
  const tabs = (by: "glyph" | "code"): string =>
    `<div class="tabs">${names
      .slice(0, 8)
      .map(
        (name, i) =>
          `<span class="tab${i === 2 ? " tab-on" : ""}">${tile(name, 16, by)}<span>${esc(name)}</span></span>`,
      )
      .join("")}</div>`;
  return shell(
    "d",
    "badges",
    "Projects as a set",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>Projects as a set, not as logos</h1>
    <p>Every project gets the same square badge. What tells them apart is the colour, a two-letter code and its glyph, cut in at mark weight. As with Marathon's factions, the colour and the code do most of the work, so a glyph only has to be a pleasant clue. Posthaste and graph wear hand-drawn proposals, since nothing in round 7 worked for them. The theor emblem stays round, so the parent never looks like one of the children.</p>
  </header>

  <section>
    <h2 class="meta">the set</h2>
    <div class="badge-set">${names.map((name, i) => `<figure>${badge(name, i, 132)}<figcaption class="meta">${esc(name)}</figcaption></figure>`).join("")}</div>
  </section>

  <section>
    <h2 class="meta">small: glyph or code?</h2>
    <p class="lab-note">Each project at 40, 24 and 16 px, first with its glyph, then with its code. Below: a row of browser tabs, both ways.</p>
    <div class="tile-grid">${names
      .map(
        (name) =>
          `<div class="tile-row"><span class="meta">${esc(name)}</span>${[40, 24, 16].map((n) => tile(name, n, "glyph")).join("")}<span class="em-gap"></span>${[40, 24, 16].map((n) => tile(name, n, "code")).join("")}</div>`,
      )
      .join("")}</div>
    ${tabs("glyph")}
    ${tabs("code")}
  </section>

  <section>
    <h2 class="meta">lockups</h2>
    <div class="lockups">${["posthaste", "schedule", "special"]
      .map(
        (name, i) =>
          `<div class="lockup">${badge(name, i, 64)}<span><b>${esc(name)}</b><span class="meta">${emblemArt("disc", 14, COBALT)} a theor.net thing</span></span></div>`,
      )
      .join("")}</div>
  </section>
</main>`,
  );
}

/** Neutral stand-ins for other people's avatars: gradients and initials. */
/** Stand-ins for a feed and a follower list; null marks theor's own place. */
const CROWD: ReadonlyArray<readonly [string | null, string, string]> = [
  [
    "Mara Lind",
    "@maralind",
    "Shipped the new eval harness today. Thread on what broke along the way.",
  ],
  ["Kofi Asante", "@kofi", "Reading group this week: interpretability papers from the summer."],
  [
    null,
    "@theor.net",
    "New post: AI-aware software design. Notes on building software that agents can read and change.",
  ],
  ["dataviz daily", "@dataviz", "Small multiples beat a single busy chart, again."],
  ["Ana Prado", "@anaprado", "If anyone has a good guide to Nix flakes on macOS, I'm all ears."],
  ["Ivo Brandt", "@ivo", "Gardening update: the tomatoes have opinions."],
];

const FOLLOWERS = [
  "Lea Vos",
  "Omar Haddad",
  "Jun Mori",
  "Sofia Ruiz",
  "Ben Okoro",
  "Elin Berg",
  null,
  "Tariq Aziz",
  "Nora Kim",
  "Pavel Novak",
  "Ruth Adler",
];

function placeholder(name: string, size: number, i: number): string {
  const hue = (i * 67 + name.length * 23) % 360;
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return `<span class="ph-av" style="--s:${size}px;--a:hsl(${hue} 52% 62%);--b:hsl(${(hue + 40) % 360} 58% 38%)">${initials}</span>`;
}

function feedPage(): string {
  const options = ["disc", "seal", "block", "thin"];
  const column = (form: string): string => {
    const me = (size: number): string =>
      form === "thin"
        ? `<span class="av-crop" style="width:${size}px;height:${size}px">${emblemArt("thin", Math.round(size * 0.66), COBALT)}</span>`
        : avatarCrop(form, size);
    const posts = CROWD.map(
      ([name, handle, text], i) => `<article class="post">
        ${name === null ? me(40) : placeholder(name, 40, i)}
        <div><p class="post-who"><b>${name === null ? "Theo Ryzhenkov" : esc(name)}</b> <span>${esc(handle)} · ${i + 2}h</span></p><p>${esc(text)}</p></div>
      </article>`,
    ).join("");
    const tabs = ["Inbox", "Docs", "theor.net", "Issues", "Calendar", "Search", "Maps"]
      .map((label, i) => {
        const icon =
          label === "theor.net"
            ? emblemArt(form, 16, COBALT)
            : `<span class="ph-fav" style="--a:hsl(${i * 53} 60% 48%)">${label[0]}</span>`;
        return `<span class="tab">${icon}<span>${label}</span></span>`;
      })
      .join("");
    const crowd = FOLLOWERS.map((name, i) =>
      name === null ? me(28) : placeholder(name, 28, i + 3),
    ).join("");
    return `<div class="feed-col">
      <h3 class="meta">${form}</h3>
      <div class="feed">${posts}</div>
      <div class="tabs tabs-tight">${tabs}</div>
      <div class="crowd">${crowd}</div>
    </div>`;
  };
  return shell(
    "d",
    "feed",
    "Does it stand out?",
    `<main class="d-lab d-feed">
  <header class="sheet-note">
    <h1>Does it stand out?</h1>
    <p>Each emblem option among other people's avatars, at the sizes it will really be seen: a dark social feed (40 px), a row of browser tabs (16 px) and a row of followers (28 px). The other avatars are neutral stand-ins. Look at each column for a second, then look away: which one could you find again?</p>
  </header>
  <div class="feed-cols">${options.map(column).join("")}</div>
</main>`,
  );
}

// ---- round 9: the seal, built to a rule, then textured ------------------------------

function sealArt(size: number, attrs = ""): string {
  return life("seal", `class="d-emblem" style="width:${size}px;height:${size}px" ${attrs}`);
}

const TREATMENTS: ReadonlyArray<readonly [string, string, string]> = [
  [
    "dither",
    "The disc as a lit sphere in two inks of ordered dither, with a lime glint. C's dither, at a finer grain.",
    "",
  ],
  [
    "engrave",
    "Engraved like a coin: lines that thicken into shadow and follow the dome, a rim, a hairline round the cut. The engraving medium; a nod to Antikythera's bronze.",
    "",
  ],
  [
    "riso",
    "Two riso layers, cobalt over lime, slightly out of register so the lime shows at one edge and inside the cut, with paper grain. A's print, in D's colours.",
    'data-seed="seal"',
  ],
  [
    "relief",
    "Struck into metal: a domed disc, the glyph sunk in with a shadow and a lit edge. The physical-UI idea, as an object.",
    "",
  ],
  [
    "eroded",
    "Overgrown: the disc's rim eaten away by noise, lichen in the gaps, the cut untouched. Technology with nature growing in.",
    'data-seed="seal"',
  ],
];

function sealPage(): string {
  const sizes = [128, 64, 32, 24, 16];
  return shell(
    "d",
    "seal",
    "The seal",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>The seal: built to a rule, then textured</h1>
    <p>The disc, redrawn from the glyph's geometry instead of its pixels, so it can be drawn at any fidelity and in any of D's media. It is centred and sized by three rules, set out below. The flat version is the master: it is the one used small. The textures are for large uses, where there is room for them.</p>
  </header>

  <section>
    <h2 class="meta">the rule</h2>
    <div class="seal-rule">
      <figure>${sealArt(340, 'data-treat="construct"')}</figure>
      <ol class="seal-rules">
        <li><b>Size.</b> The middle of the glyph's ink, dot included, is the middle of the disc, and the ink reaches <b>0.62</b> of the way to the edge, measured from the drawn shape, square corners and all. Android keeps marks inside a 66 of 108 safe circle (0.61); Google Wallet asks for a 15% margin in circle masks (0.70); 0.62 sits between them and is close to the golden section.</li>
        <li><b>Weight.</b> The stroke is <b>1/12</b> of the disc, so at 16 px it is still a pixel and a third wide. With the size rule this leaves counters a little wider than the stroke, and a solid band round the glyph of more than twice the stroke.</li>
        <li><b>Cut.</b> A knocked-out stroke is drawn <b>8% thicker</b>, because light on a dark ground reads thinner than it is.</li>
      </ol>
    </div>
    <p class="lab-note">The same rules with one number changed. Top: the size, at 0.54, 0.62 and 0.70. Bottom: the weight, at 1/14, 1/12 and 1/10.</p>
    <div class="seal-row">${[0.54, 0.62, 0.7].map((r) => `<figure>${sealArt(150, `data-ratio="${r}"`)}<figcaption class="meta">size ${r}${r === 0.62 ? " · rule" : ""}</figcaption></figure>`).join("")}<span class="em-gap"></span>${[14, 12, 10].map((k) => `<figure>${sealArt(150, `data-stroke="${k}"`)}<figcaption class="meta">weight 1/${k}${k === 12 ? " · rule" : ""}</figcaption></figure>`).join("")}</div>
  </section>

  <section>
    <h2 class="meta">the masters, at real sizes</h2>
    <p class="lab-note">The flat vector master, and the same snapped to a 40-cell pixel grid to sit with the pixel type. Both at 128, 64, 32, 24 and 16 px.</p>
    <div class="em-sizes"><span class="meta">vector</span>${sizes.map((n) => sealArt(n)).join("")}</div>
    <div class="em-sizes"><span class="meta">pixel</span>${sizes.map((n) => sealArt(n, 'data-treat="pixel"')).join("")}</div>
    <div class="em-sizes"><span class="meta">on ink</span>${sizes.map((n) => `<span class="seal-ink">${sealArt(n, `data-color="${LIME}"`)}</span>`).join("")}</div>
  </section>

  <section>
    <h2 class="meta">textures, for large uses</h2>
    <p class="lab-note">Each in one of D's media. Shown big, then as a 96 px avatar, where a texture has to survive or get out of the way.</p>
    <div class="seal-grid">${TREATMENTS.map(
      ([treat, note, extra], i) => `<figure>
      <div class="seal-tile">${sealArt(250, `data-treat="${treat}" ${extra}`)}</div>
      <div class="seal-small">${sealArt(96, `data-treat="${treat}" ${extra}`)}${sealArt(40, `data-treat="${treat}" ${extra}`)}</div>
      <figcaption><span class="meta"><b>${i + 1}</b> ${treat}</span><span>${esc(note)}</span></figcaption>
    </figure>`,
    ).join("")}</div>
  </section>
</main>`,
  );
}

// ---- round 11: one construction, the flat masters ---------------------------------

/** Every project with a seal, theor first. Per-project materials are postponed (round 10). */
const SEALED = ["theor", ...Object.keys(THINGS)] as const;

function sealOf(name: string, size: number, treat = "flat"): string {
  return sealArt(
    size,
    `data-pick="${esc(name)}" data-treat="${treat}" data-color="${thing(name.split(":")[0] ?? "")?.color ?? COBALT}" data-seed="${esc(name)}"`,
  );
}

function sealsPage(): string {
  const row = (size: number, caption: boolean): string =>
    `<div class="seals-flat">${SEALED.map((name) => `<figure>${sealOf(name, size)}${caption ? `<figcaption class="meta">${esc(name)}</figcaption>` : ""}</figure>`).join("")}</div>`;
  const proposals = (name: string): string =>
    [1, 2, 3]
      .map(
        (k) =>
          `<figure>${sealOf(`${name}:${k}`, 110)}<figcaption class="meta">${esc(name)} ${k}${k === 1 ? " · in use" : ""}</figcaption></figure>`,
      )
      .join("");
  return shell(
    "d",
    "seals",
    "The family of seals",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>The family of seals</h1>
    <p>Every mark is built the same way: a disc, the glyph centred with its ink reaching 0.62 of the radius, a stroke of 1/12. These flat masters are what the pages now use, in the header, the rail and the tags. theor keeps its riso print with the eroded rim; the other projects' materials are on hold. Schedule's clock is round: joints where a stroke passes straight through, like the hands meeting the rim, get no square, and arc ends stay cut flat. Its dot sits in the gap on the rim, so the ring is centred on the disc.</p>
  </header>

  <section>
    <div class="seal-row">
      <figure>${sealOf("theor", 220, "overgrown")}<figcaption class="meta">theor · riso, overgrown</figcaption></figure>
      <figure>${sealOf("theor", 220)}<figcaption class="meta">theor · master</figcaption></figure>
    </div>
  </section>

  <section>
    <h2 class="meta">the masters</h2>
    <p class="lab-note">At 100, 56 and 24 px.</p>
    ${row(100, true)}
    ${row(56, false)}
    ${row(24, false)}
  </section>

  <section>
    <h2 class="meta">proposals for posthaste and graph</h2>
    <p class="lab-note">Still open: three each, drawn by hand to the pattern of call and special. The first of each is in use until you pick.</p>
    <div class="seal-row">${proposals("posthaste")}<span class="em-gap"></span>${proposals("graph")}</div>
  </section>
</main>`,
  );
}

// ---- round 11: the identity applied --------------------------------------------

/** One artefact on the kit page: the thing at its real proportions, and what it is. */
function artefact(cls: string, body: string, name: string, note: string): string {
  return `<figure class="kit-item ${cls}"><div class="kit-art">${body}</div><figcaption><span class="meta"><b>${esc(name)}</b></span><span>${esc(note)}</span></figcaption></figure>`;
}

function kitPage(): string {
  const name = "Theo Ryzhenkov";
  const line = "AI safety research · software · a digital garden";
  const avatars = artefact(
    "kit-avatars",
    `<span class="kit-av kit-av-paper">${mark(150)}</span>
     <span class="kit-av kit-av-round kit-av-paper">${mark(150)}</span>
     <span class="kit-av kit-av-round kit-av-ink">${mark(150, "theor", LIME)}</span>
     <span class="kit-av kit-av-app">${mark(104, "theor", PAPER)}</span>
     <span class="kit-av kit-av-round kit-av-paper kit-av-s">${mark(48)}</span>
     <span class="kit-av kit-av-round kit-av-paper kit-av-xs">${mark(28)}</span>`,
    "Avatars",
    "The disc fills the square, so any round crop (GitHub, X, Bluesky, Slack) shows it whole. Then the lime-on-ink version, an app icon, and 48 and 28 px crops.",
  );
  const tabs = artefact(
    "kit-tabs",
    `<div class="kit-tabbar"><span class="kit-tab kit-tab-on">${mark(16)}theor.net</span><span class="kit-tab">${mark(16, "posthaste")}posthaste</span><span class="kit-tab">${mark(16, "schedule")}schedule</span><span class="kit-tab">${mark(16, "special")}SPECial</span></div>`,
    "Favicons",
    "16 px, one colour per project: the case the 0.62 rule and the 1/12 stroke are for.",
  );
  const banner = artefact(
    "kit-banner-item",
    `<div class="kit-banner">
      ${life("blob", 'class="kit-fill kit-side-50" data-form="mass" data-seed="kit-banner"')}
      <span class="kit-banner-seal">${mark(64)}</span>
      <p class="kit-banner-name">${esc(name)}</p>
      <p class="meta kit-banner-line">${esc(line)}</p>
      ${life("script", `class="kit-banner-script" data-seed="banner" data-size="16" data-color="${INK}"`)}
    </div>`,
    "Social banner, 3:1",
    "Lichen mass bleeding in from the right, the seal, the name in pixel type, a line of script. The name sits in the left half, clear of where the avatar overlaps.",
  );
  const card = artefact(
    "kit-og-item",
    `<div class="kit-og">
      ${life("blob", 'class="kit-fill kit-side-50" data-form="mass" data-seed="kit-og"')}
      <span class="kit-og-brand">${mark(28)}<span class="meta">theor.net</span></span>
      <h3>${esc(ARTICLE.title)}</h3>
      <p class="meta">blog · updated 2026-06-25</p>
    </div>`,
    "Link preview, 1200×630",
    "What a shared article looks like in a feed. The title is the article's; the mass is grown from the article's own seed.",
  );
  const slideTitle = artefact(
    "kit-slide-item",
    `<div class="kit-slide kit-slide-dark">
      ${life("blob", `class="kit-fill kit-side-50" data-form="mass" data-seed="kit-slide" data-color="${LIME}"`)}
      <span class="kit-slide-mark">${mark(30, "theor", LIME)}<span class="meta">theor.net</span></span>
      <h3>Subthreshold refusal</h3>
      <p>What a steering vector does below the point where the model refuses.</p>
      <p class="meta kit-slide-by">${esc(name)} · 2026</p>
    </div>`,
    "Slide: title",
    "Ink ground, lime seal and mass. The dark slide is for talks in a room.",
  );
  const slideBody = artefact(
    "kit-slide-item",
    `<div class="kit-slide">
      <span class="kit-slide-mark">${mark(22)}<span class="meta">subthreshold refusal</span></span>
      <h4>The refusal direction is there before the refusal</h4>
      <ul><li>Steer below the threshold and nothing visible changes.</li><li>The probe still moves.</li><li>So the model knows before it says.</li></ul>
      ${life("blob", 'class="kit-slide-fig" data-form="figure" data-seed="kit-fig"')}
      <span class="meta kit-slide-no">07</span>
    </div>`,
    "Slide: content",
    "Paper ground, pixel-type headline, one figure. The seal and a short title at the top; the number bottom right.",
  );
  const cv = artefact(
    "kit-cv-item",
    `<div class="kit-cv">
      <header><div><h3>${esc(name)}</h3><p class="meta">AI safety research engineer</p></div>${mark(54)}</header>
      ${life("script", `class="kit-cv-script" data-seed="cv" data-size="12" data-color="${COBALT}"`)}
      <p class="meta kit-cv-contact">theor.net · github.com/theor · Tbilisi</p>
      <h4 class="meta">now</h4>
      <p>${WHO[0] ?? ""}</p>
      <h4 class="meta">selected</h4>
      <p>${WHO[3] ?? ""}</p>
      <span class="kit-cv-lines"></span>
    </div>`,
    "CV, A4",
    "Pixel-type name, the seal top right, a single line of script as the rule. Body text stays in the plain sans so it prints and parses cleanly.",
  );
  const cardFront = `<div class="kit-bc kit-bc-front"><span>${mark(64, "theor", LIME)}</span><p class="meta">theor.net</p></div>`;
  const cardBack = `<div class="kit-bc kit-bc-back">${life("blob", `class="kit-fill kit-corner" data-form="mass" data-seed="kit-bc" data-color="${PAPER}"`)}<p class="kit-bc-name">${esc(name)}</p><p class="meta">AI safety research · software</p><p class="meta">theor.net</p></div>`;
  const business = artefact(
    "kit-bc-item",
    `${cardBack}${cardFront}`,
    "Business card, 85×55",
    "Cobalt face with the name; ink back with the lime seal alone.",
  );
  const signature = artefact(
    "kit-sig-item",
    `<div class="kit-sig">${mark(44)}<div><p><b>${esc(name)}</b></p><p class="meta">AI safety research · software</p><p class="meta"><a href="#">theor.net</a> · <a href="#">posthaste</a> · <a href="#">schedule</a></p></div></div>`,
    "Email signature",
    "The seal at 44 px beside three lines. One image, no tracking.",
  );
  return shell(
    "d",
    "kit",
    "The identity applied",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>The identity, applied</h1>
    <p>Everything is built from the same few things: the seal as the mark, pixel type for names and labels, cobalt as the colour to own and lime as the second, and the grown mass as the one piece of imagery. Each artefact is at its real proportions, scaled down. This is a sheet to check that you like all of it; nothing here is final until you say so.</p>
  </header>
  <section class="kit-grid">
    ${avatars}${tabs}${banner}${card}${slideTitle}${slideBody}${cv}${business}${signature}
  </section>
</main>`,
  );
}

// ---- round 14: the theor script, an abugida for Lojban ----------------------------

/** Lojban in the theor script (v5), on one line; `size` is the height of the band. */
function lojban(text: string, size: number, color = INK, set = DEFAULT_SET): string {
  const box = measure(text, size, set);
  return life(
    "script",
    `class="lj-text" style="width:${Math.ceil(box.w) + 1}px;height:${Math.ceil(box.h) + 1}px" data-text="${esc(text)}" data-size="${size}" data-color="${color}" data-fill="no" data-alphabet="v5" data-set="${set}"`,
  );
}

const SCRIPT_FAMILIES: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["stops", ["t", "d", "k", "g", "p", "b"]],
  ["sibilants", ["s", "z", "c", "j"]],
  ["f, v and x", ["f", "v", "x"]],
  ["l, n, m, r and '", ["l", "n", "m", "r", "'"]],
];
const SCRIPT_VOWELS = ["", "a", "e", "i", "o", "u", "y"] as const;

/** The pages' Lojban (TEXTS, by place), with what it says. The key: this page only. */
const SCRIPT_GLOSSES: ReadonlyArray<readonly [keyof typeof TEXTS, string]> = [
  ["banner", "Hello, everyone. I'm Theo. The garden grows."],
  ["cv", "I build. I find out."],
  ["rule", "The garden grows."],
  ["home", "This is a garden."],
];

/** One hand-drawn set: its idea, the pages' sentences, its letters, and every syllable. */
function scriptSet(set: string, open = false): string {
  const abc = ALPHABETS[set];
  if (!abc) throw new Error(`script: no set "${set}"`);
  const cell = (text: string): string => `<td>${text ? lojban(text, 30, INK, set) : ""}</td>`;
  const rows = SCRIPT_FAMILIES.map(
    ([family, letters]) =>
      `<tbody><tr class="lj-family"><th colspan="8"><span class="meta"><b>${esc(family)}</b></span></th></tr>${letters
        .map(
          (c) =>
            `<tr><th class="meta">${esc(c)}</th>${SCRIPT_VOWELS.map((v) => cell(c + v)).join("")}</tr>`,
        )
        .join("")}</tbody>`,
  ).join("");
  const alone = `<tbody><tr class="lj-family"><th colspan="8"><span class="meta"><b>no consonant</b></span></th></tr><tr><th class="meta">○</th><td></td>${SCRIPT_VOWELS.slice(
    1,
  )
    .map((v) => cell(v))
    .join("")}</tr></tbody>`;
  const letter = (text: string, label: string) =>
    `<figure>${lojban(text, 36, INK, set)}<figcaption class="meta">${esc(label)}</figcaption></figure>`;
  const letters = SCRIPT_FAMILIES.flatMap(([, ls]) => ls)
    .filter((c) => !VOICED_LETTERS.has(c))
    .map((c) => letter(c, c))
    .join("");
  const vowels = SCRIPT_VOWELS.slice(1)
    .map((v) => letter(v, v))
    .join("");
  const sentences = SCRIPT_GLOSSES.slice(0, 2)
    .map(([where, gloss]) => {
      const text = TEXTS[where] ?? "";
      return `<figure>${life("script", `class="lj-sample" data-text="${esc(text)}" data-size="30" data-color="${COBALT}" data-fill="no" data-alphabet="v5" data-set="${set}"`)}<figcaption><span class="meta"><b>${esc(where)}</b> · ${esc(text)}</span><span>${esc(gloss)}</span></figcaption></figure>`;
    })
    .join("");
  return `<section class="lj-set" id="set-${set}">
    <h2>${esc(abc.name)}</h2>
    <p class="lab-note">${esc(abc.idea)}</p>
    <div class="lj-samples">${sentences}</div>
    <div class="lj-strip"><span class="meta">consonants</span>${letters}</div>
    <div class="lj-strip"><span class="meta">vowels</span>${vowels}</div>
    <details class="lj-all"${open ? " open" : ""}><summary class="meta">every syllable</summary>
      <table class="lj-table">
        <thead><tr><th></th>${SCRIPT_VOWELS.map((v) => `<th class="meta">${v ? `+${v}` : "bare"}</th>`).join("")}</tr></thead>
        ${rows}${alone}
      </table>
    </details>
  </section>`;
}

const VOICED_LETTERS = new Set(["b", "d", "g", "v", "z", "j"]);

function scriptPage(): string {
  return shell(
    "d",
    "script",
    "The theor script",
    `<main class="d-lab">
  <header class="sheet-note">
    <h1>The theor script: Frames</h1>
    <p>Same system in all four: every word hangs from one line, the consonant above and the vowel below; letters touch only the line, take the width they need, and join with tangents or right angles. A dot means voicing (b is p with a dot, and likewise d/t, g/k, v/f, z/s, j/c), and the voiced letters are left out of the strips below. You picked Frames (round 18): open square boxes, as in the call and special marks. It is what the site now writes in. The other three sets are kept below for comparison; f and i are theor's hook in all of them, so the mark reads <i>vi</i>, "here".</p>
  </header>

  <section class="lj-mi">
    ${sealOf("theor", 120)}
    <p class="lj-eq"><span>=</span>${lojban("vi", 60)}<span>=</span><span class="lj-parts"><b>f</b>, the hook above the line; the dot makes it <b>v</b><br><b>i</b>, the hook below</span><span>=</span><b class="lj-word">vi</b><span class="lj-gloss">“here”</span></p>
  </section>

  ${scriptSet(DEFAULT_SET, true)}

  <h2 class="meta lj-others">the other sets, for comparison</h2>
  ${SET_NAMES.filter((set) => set !== DEFAULT_SET)
    .map((set) => scriptSet(set))
    .join("\n  ")}
</main>`,
  );
}

export function renderD(page: Page): string | null {
  switch (page) {
    case "home":
      return home();
    case "article":
      return article();
    case "family":
      return family();
    case "marks":
      return marks();
    case "media":
      return media();
    case "emblem":
      return emblemPage();
    case "badges":
      return badgesPage();
    case "feed":
      return feedPage();
    case "seal":
      return sealPage();
    case "seals":
      return sealsPage();
    case "kit":
      return kitPage();
    case "script":
      return scriptPage();
    default:
      return null;
  }
}
