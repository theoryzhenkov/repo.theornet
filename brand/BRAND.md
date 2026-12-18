# theor.net Brand Language — Overgrown Signal

> **For agents:** Read [`../playbook/docs/L1-design-principles.md`](../playbook/docs/L1-design-principles.md) first for the universal theor.net design philosophy, then use this document as the concrete specification for the **Overgrown Signal** baseline visual kit (`@theornet/brand`). View the rendered sheets in [`references/`](references/) (`d-home.png`, `d-article.png`, `d-family.png`, `d-kit.png`, `d-script.png`) so you calibrate visually, not from hex codes alone.

## 0. First Principles (Summary)

The visual kit below is one concrete expression of theor.net's underlying design principles (full guide in `playbook/docs/L1-design-principles.md`):

- **Calm surface, simulation leaking through:** Warmth, empty space, restrained copy, and high readability first (Gwern, Asterisk, Low-Tech Solar), with computational texture leaking through via ordered dithering, pixel grain, crisp hover micro-interactions, or live algorithmic state (Marathon, Obra Dinn, Queen's Domain, Animal Well).
- **Technology embedded in nature:** Structured geometry in productive dissonance with chaotic, evolutionary, living forms (inconvergent, Lenia, growth algorithms, pixel vines). Reject neat geometric symmetry (Girih, Emma Kunz, Haeckel) and cartoonish illustration.
- **Mystery through math, logic, and ciphers:** Grounded in _Anathem_-style rigour, formal notation, and real hidden keys (the Frames Lojban abugida and deterministic 3x3 lattice marks) — never unscientific mysticism or medieval manuscript tropes.
- **Graphic realism, tactile physicality, and mixed media:** Bold symbols, owned colours, dramatic scale contrast, and pressable hardware controls (Marathon, Teenage Engineering, Byrne's Euclid, Antikythera).
- **Interactive depth and secret backrooms:** Live algorithmic art, 2.5D layering/parallax, and hidden meta-layers (`ertdfgcvb` / `play.core`), always keeping a calm, legible primary path.
- **Hub collage vs. focused product:** `home.theor.net` blends these aesthetics as a coherent collage; each product picks one unified facet suited to its job and audience while preserving the invariants (3x3 lattice seal + owned project colour, shared family anchor/rail, and real craft over generic SaaS gloss).

---

## 1. Baseline Kit Aesthetic ("Overgrown Signal")

The baseline kit pairs **warm archival paper** with **crisp digital signal** (cobalt, pixel monospace, sharp-cornered tactile objects) and **unframed organic growth** (Bayer-dithered lichen/moss, pixel vines, subtle parallax).

Four rules define the baseline kit:

1. **Unframed imagery, sharp-framed controls.** Organic artwork, photographs, dithered masses, and script sit directly on the paper with _no_ boxes or rounded cards around them. By contrast, interactive controls (`.key`, `.d-tag`, toggles, app windows) look like physical pressable objects: sharp `0px` corners, `2px solid #141414` borders, and hard `3px`/`4px` solid ink offset shadows.
2. **Paper strips behind display text over art.** When a headline crosses imagery, wrap inline spans in `--paper` (`#eee9dc`) padding (`box-decoration-break: clone`) rather than putting a heavy card behind the whole hero.
3. **One dominant signal per surface.** The page ground is always warm paper (`#eee9dc` / `#fbf8f0`) and ink (`#141414`). Use **cobalt** (`#2438f5`) for links, active navigation rules, selections, and `theor`'s own mark; **lime** (`#c9f03a`) for primary tactile pressable actions (`.key`); and each project's own accent color for its seal and active rail ring.
4. **Shared anchor across everything.** Every theor.net website and product carries the **shared rail** (`.d-rail`) linking the family together: unlit project seals at `50%` opacity, the current project at `100%` opacity with a circular ring.

---

## 2. Color Tokens

Canonical source: [`tokens/tokens.json`](tokens/tokens.json) (compiled into [`tokens/tokens.css`](tokens/tokens.css), [`tokens/tailwind.css`](tokens/tailwind.css), and [`design/tokens/colors.elyx`](design/tokens/colors.elyx)).

| Token           | Hex       | Role                                                                      |
| --------------- | --------- | ------------------------------------------------------------------------- |
| `--paper`       | `#eee9dc` | Primary page ground & headline backing strips                             |
| `--paper-light` | `#fbf8f0` | Raised control surfaces (`.d-tag`, `.key-quiet`, product window interior) |
| `--riso-ground` | `#f3eee3` | Subtle paper variant for secondary rails/artefacts                        |
| `--rule`        | `#d8d1c0` | Quiet hairline dividers                                                   |
| `--ink`         | `#141414` | Primary text, 2px borders, hard offset shadows                            |
| `--muted`       | `#6b675d` | Meta labels, captions, secondary copy                                     |
| `--cobalt`      | `#2438f5` | Primary signal: links, active nav underline, text selection, `theor` seal |
| `--lime`        | `#c9f03a` | Primary pressable control fill (`.key`, active toggle track)              |
| `--moss`        | `#2f6b2a` | Organic vine / growth accent                                              |
| `--deep`        | `#0f2416` | Dark forest surface for dark rails/utility chrome                         |
| `--deep-muted`  | `#c9ea5c` | Muted meta text on `--deep`                                               |
| `--amber`       | `#f0a01e` | Vine buds / warm highlight accent                                         |
| `--orange`      | `#f2621d` | `cue` accent / warm signal rail                                           |

---

## 3. Typography

Bundled OFL `.woff2` files live in [`assets/fonts/`](assets/fonts/) (also available via `@fontsource/*`).

| Role                                             | Family                              | Style & Usage                                                                                                                                                                                 |
| ------------------------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Display, UI chrome, nav, buttons, tags, meta** | **Departure Mono** (`--font-pixel`) | `400` regular, **UPPERCASE**, `-webkit-font-smoothing: none`. Hero H1 `clamp(34px, 4.4vw, 66px)`, brand `22px`, `.key` `13px`, `.meta`/tags `11–12px`.                                        |
| **Body copy & app UI text**                      | **Instrument Sans** (`--font-sans`) | `400` regular. Default `18px / 1.6` for web reading (`15–16px` in dense utility apps). Lede `23px / 1.42`. Never use bold heavy display headers in Instrument Sans — let Departure Mono lead. |
| **Editorial display / quotes (optional)**        | **Redaction** (`--font-serif`)      | Selective literary contrast for pull quotes, captions, or editorial accents.                                                                                                                  |
| **Long-form reading (optional)**                 | **Literata** (`--font-reading`)     | Long essays if a serif body is desired.                                                                                                                                                       |

---

## 4. Project Registry & Pinned Marks

All marks are drawn on the same **3×3 lattice** using straight bars, circular quarter arcs, and at most one dot. Every project's glyph is pinned by value in [`src/marks.ts`](src/marks.ts) and exported as static SVGs in [`assets/svg/marks/`](assets/svg/marks/) and [`assets/svg/seals/`](assets/svg/seals/).

| Project     | Host                  | Purpose                                 | Accent    | Code | Mark status              |
| ----------- | --------------------- | --------------------------------------- | --------- | ---- | ------------------------ |
| `theor`     | `theor.net`           | Umbrella identity (reads `vi` — "here") | `#2438f5` | `TH` | Picked (`θ@` hook)       |
| `home`      | `theor.net`           | Personal website                        | `#8a5a12` | `HM` | Picked (house)           |
| `posthaste` | `posthaste.theor.net` | Email workstation                       | `#2438f5` | `PH` | Proposed (`posthaste:1`) |
| `schedule`  | `schedule.theor.net`  | Book a time to talk                     | `#1d6a35` | `SC` | Picked (clock)           |
| `special`   | `special.theor.net`   | Specification standard                  | `#df3524` | `SP` | Picked (open page)       |
| `call`      | `call.theor.net`      | Video calls                             | `#7440d8` | `CL` | Picked (bubble + dot)    |
| `cue`       | `cue.theor.net`       | Generative art                          | `#f2621d` | `CU` | Picked (sparkle)         |
| `graph`     | `graph.theor.net`     | Map of the site's pages                 | `#0d7d78` | `GR` | Proposed (`graph:1`)     |
| `blank`     | `blank.theor.net`     | Calmer browsing                         | `#8c877b` | `BL` | Picked (closed frame)    |

### Seal Geometry Rules (Do Not Eyeball)

Every seal obeys three exact proportions defined in [`src/marks.ts`](src/marks.ts) (`SEAL`):

- **`ratio = 0.62`**: The glyph's ink bounding box (dot included) is centered on the disc, and its outermost drawn edge reaches `62%` of the disc's radius.
- **`stroke = 1/12`**: Base stroke width is `1/12` of disc diameter so seals stay legible down to `16px` favicons.
- **`knockout = 1.08`**: Knocked-out strokes are drawn `8%` thicker because light cuts on a dark disc read optically thinner.
- Straight free ends and angled corners receive square caps; arc free ends stay cut perpendicular to the curve.

---

## 5. The Theor Script ("Frames")

An original **Lojban abugida** on a shared horizontal midline (canonical set: **`frames`**, implemented in [`src/script.ts`](src/script.ts)):

- Consonants sit **above** the midline; vowels sit **below**; the midline breaks at word spaces.
- Voicing is marked by a single dot (`b/p`, `d/t`, `g/k`, `v/f`, `z/s`, `j/c`).
- **`theor`'s mark is a readable word: `vi`** ("here" in Lojban: `f` + voicing dot above, `i` below).
- Always write real, valid Lojban (the parser throws on non-Lojban letters). Canonical phrases in `TEXTS`:
  - `home`: `"ti purdi"` ("this is a garden")
  - `rule`: `"lo purdi cu banro"` ("the garden grows")
  - `cv`: `"mi zbasu .i mi facki"` ("I build. I find out.")
  - `banner`: `"coi ro do .i mi'e .te,os. .i lo purdi cu banro"`
- **Where to use it:** subtle decorative texture over organic masses, editorial section rules, social banners, and quiet colophons — _never_ in place of essential UI labels or navigation text.

---

## 6. Tactile UI Grammar

- **Pressable key (`.key`)**: `background: var(--lime)` (`--paper-light` for `.key-quiet`), `border: 2px solid var(--ink)`, `border-radius: 0`, `box-shadow: 4px 4px 0 var(--ink)`, Departure Mono `13px` uppercase. On hover: `translate(2px, 2px)` + `2px 2px 0`; on active: `translate(4px, 4px)` + `0 0 0`.
- **Stuck-on tag (`.d-tag`)**: `background: var(--paper-light)`, `border: 2px solid var(--ink)`, `box-shadow: 3px 3px 0 var(--ink)`, `padding: 4px 8px 3px`, seal + Departure Mono uppercase label.
- **Links**: Inherit ink color with `2px` cobalt underline (`text-underline-offset: 3px`); text turns cobalt on hover.
- **Navigation (`.d-head`)**: Seal + `THEOR` pixel wordmark on the left, uppercase links on the right with a `2px` cobalt bottom border on active/hover.
- **Shared rail (`.d-rail`)**: `2px solid var(--ink)` top border, `theor` seal + `THEOR.NET` link, family seal strip (`opacity: 0.5` when inactive; full opacity + `1.5px` ring in project color when active), optional right-aligned meta note. Dark variant: `.rail-deep` (`#0f2416` background, `#c9ea5c` meta).

---

## 7. Site vs. Utility App Adaptation

Not every surface should look like the home page hero. Match the intensity to the job:

| Dimension         | Editorial / Personal Site (`home.theor.net`)                                                              | Utility Apps (`schedule`, `posthaste`, `special`, `call`)                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Ground**        | Warm `--paper` (`#eee9dc`) with open breathing room                                                       | Quiet `--paper` + `--paper-light` (`#fbf8f0`) panels                                                      |
| **Organic media** | Featured: Bayer-dithered masses, growing pixel vine, subtle scroll/pointer parallax, unframed photography | Restrained or absent: keep focus on content and workflows; optional small specimen detail on empty states |
| **Frames script** | Hero texture, article section rules, colophon                                                             | Optional subtle footer/colophon mark only                                                                 |
| **Accent color**  | Cobalt + lime `.key` + moss/amber organic details                                                         | Project's own accent color (for seal, active states, focus) + lime `.key` reserved for primary CTA        |
| **Shared chrome** | `.d-head` + `.d-rail`                                                                                     | Compact app header with project seal + `.d-rail` footer                                                   |

---

## 8. Anti-Patterns (Never Do This)

- **No generic SaaS gloss:** no soft blurred drop shadows (`box-shadow: 0 10px 30px rgba(...)`), no glassmorphism, no purple-blue gradients, no pill-shaped rounded buttons (`border-radius: 999px` is strictly reserved for circular seals and rail rings).
- **No boxed imagery:** never wrap organic art or specimen media in grey rounded cards with borders.
- **No Inter / generic sans headings:** headings, nav, buttons, and metadata belong in **Departure Mono** uppercase; body copy belongs in **Instrument Sans**.
- **No hand-traced marks:** never approximate a project's mark or seal by hand in SVG or CSS — always use `assets/svg/` or `@theornet/brand` (`renderMarkSvg`, `renderSealSvg`).
- **No fake gibberish in Frames script:** only pass valid Lojban strings through `renderScriptSvg` / `writeScript`.

---

## 9. How to Consume This Repo

### In Code (Astro, Tailwind v4, Bun, TypeScript, Vanilla Web)

```bash
bun add github:theoryzhenkov/repo.theornet#v0.2.0
```

- **Plain CSS:** `@import "@theornet/brand/tokens.css";`
- **Tailwind v4 (e.g. `repo.home.prj_theornet`):** `@import "@theornet/brand/tailwind.css";`
- **TypeScript / JS:**

  ```ts
  import { PROJECTS, TOKENS, renderSealSvg, renderMarkSvg, renderScriptSvg } from "@theornet/brand";
  ```
- **Static assets:** `brand/assets/svg/seals/*.svg` (paper-cut, universal), `brand/assets/svg/seals-knockout/*.svg` (true mask knockout for web), `brand/assets/svg/marks/*.svg` (`currentColor`), `brand/assets/fonts/*.woff2`.

### In Elyx (Design Prototyping & Visual Specs)

Add this repo as a Git dependency in a downstream project's `elyx.json`:

```json
{
  "dependencies": {
    "brand": "git+ssh://git@github.com/theoryzhenkov/repo.theornet.git#^0.2.0"
  }
}
```
Then run `elyx deps fetch` and import tokens, components, and seals via `@brand/tokens/colors.elyx`, `@brand/components/key.elyx`, `@brand/components/rail.elyx`, `@brand/seals/schedule.svg`, etc.
