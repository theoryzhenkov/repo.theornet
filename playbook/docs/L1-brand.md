---
scope: L1
summary: "Shared @theornet/brand primitives (3x3 lattice seals, Frames Lojban script, bundled fonts, Elyx exports) and the opt-in 'Overgrown Signal' pattern kit."
depends:
  - playbook/docs/L0-theornet@98000d7889d7
  - playbook/docs/L1-design-principles@94a1c5f03c88
---

# theor.net Shared Brand Primitives & Opt-In Kit

Canonical package exports (`@theornet/brand` from `theoryzhenkov/repo.theornet`, under `brand/`) for shared identity primitives and the opt-in **"Overgrown Signal"** visual kit. Read `L1-design-principles.md` first: never hand-draw canonical seals or fake Lojban, but treat the Overgrown Signal colours, fonts, and CSS controls below as an **opt-in shared kit**, not a mandatory skin. Per-project UI decisions belong in each project's own repo.

## 1. Shared Identity Primitives (Use Across Projects) {#primitives}

Install in Bun/TS repos via `bun add github:theoryzhenkov/repo.theornet#v0.3.0` (or read directly from `/Users/theor/local/area.theornet/prj.theornet/repo.theornet/brand/`):

- **3x3 lattice marks & seals:** Pre-rendered SVGs in `brand/assets/svg/seals/` (paper-cut, universal), `brand/assets/svg/seals-knockout/` (true `<mask>` punch-through for web), and `brand/assets/svg/marks/` (`currentColor`), or programmatic `renderSealSvg()` / `renderMarkSvg()` from `@theornet/brand`. Seal proportions are fixed at `ratio = 0.62`, `stroke = 1/12`, `knockout = 1.08`. Never approximate a seal by hand.
- **Project registry (`PROJECTS`):** Canonical project codes, hosts, and registered accent colours exported from `@theornet/brand/projects`.
- **Frames Lojban script (optional motif):** `renderScriptSvg()` / `writeScript()` from `@theornet/brand` (plus static phrases in `brand/assets/svg/script/`). Always pass real, valid Lojban (`theor`'s mark reads `vi`, "here"). Use selectively where decorative mystery belongs (editorial accents, banners, About/colophon) — omit it from working app chrome and user content.
- **Bundled OFL fonts:** `Departure Mono`, `Instrument Sans`, and `Redaction` in `brand/assets/fonts/` (also on npm as `@fontsource/*`). Projects are free to choose other typefaces when they better serve the product's reading or density needs.

## 2. Opt-In Pattern Kit: "Overgrown Signal" {#kit}

An available visual kit built during our initial web explorations (tokens in `@theornet/brand/tokens.css`, `@theornet/brand/tailwind.css`, and `@theornet/brand/tokens`). Adopt it wholly, borrow individual pieces, or design an independent palette and control grammar suited to your project's purpose:

- **Palette tokens:** Warm paper ground (`#eee9dc` / `#fbf8f0`), dark ink (`#141414`), muted stone (`#6b675d`), cobalt signal (`#2438f5`), lime primary pressable key (`#c9f03a`), moss (`#2f6b2a`), deep forest (`#0f2416`), plus project accents.
- **Typography pattern:** Departure Mono uppercase (`-webkit-font-smoothing: none`) for display chrome, nav, tags, and metadata paired with Instrument Sans for body prose. Avoid setting dense user data (like email subjects, lists, or spreadsheets) in uppercase pixel monospace.
- **Tactile web control pattern:** Frameless organic or dithered media paired with sharp `0px`-radius pressable objects (`2px solid #141414` border + `3px`/`4px` hard offset shadow that depresses on press), plus inline `--paper` backing strips (`box-decoration-break: clone`) for headlines over imagery. Note: heavy offset-shadow buttons work well for sparse web CTAs, not crowded desktop toolbars.
- **Web family rail (`.d-rail`):** Optional shared footer strip linking theor.net websites together. On desktop or utility apps, keep family attribution in About / Settings instead of permanently occupying workspace chrome.
- **Specimen sheets:** `brand/references/d-{home,article,family,kit,script}.png` show early **web-direction explorations** of this kit. Treat them as concrete specimens of one aesthetic expression, not universal templates for desktop apps or other products.

## 3. Using Elyx with `@theornet/brand` {#elyx}

`elyx.json` stays at the root of `repo.theornet` (exporting `brand/design/` and `brand/assets/`) so downstream repos can declare a Git dependency directly:

```json
{
  "dependencies": {
    "brand": "git+ssh://git@github.com/theoryzhenkov/repo.theornet.git#^0.3.0"
  }
}
```

Run `elyx deps fetch` and import `@brand/seals/<project>.svg`, `@brand/marks/<project>.svg`, or opt-in Overgrown Signal tokens/components (`@brand/tokens/colors.elyx`, `@brand/tokens/lengths.elyx`, `@brand/components/{key,tag,callout,head,rail,window}.elyx`). Keep procedural engines (marks geometry, Frames script, dither/generative canvases) in code rather than hand-drawing them in Elyx layers.
