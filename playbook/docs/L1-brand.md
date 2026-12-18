---

scope: L1
summary: "Concrete @theornet/brand baseline kit ('Overgrown signal'): tokens, typography, tactile controls, 3x3 lattice seals, Frames Lojban script, and Elyx exports."
depends:

- playbook/docs/L0-theornet@f56be673875e
- playbook/docs/L1-design-principles@db793ceae958

---

# theor.net Baseline Kit & Brand Exports

Concrete assets, tokens, and package exports for implementing theor.net surfaces with `@theornet/brand` (`theoryzhenkov/repo.theornet`, consolidated under `brand/`). Read `L1-design-principles.md` first: the "Overgrown signal" palette and CSS grammar below are the **baseline visual kit** (primarily tuned for `home.theor.net` and default utility chrome). Individual products may adapt palette weight, media, and density to fit their job while keeping the shared invariants (canonical seals/marks, real Lojban in Frames, family rail/anchor, and no generic SaaS gloss).

## 1. Baseline Visual Kit ("Overgrown Signal") {#kit}

- **Palette:** Warm paper ground (`#eee9dc` / `#fbf8f0`), dark ink (`#141414`), muted stone (`#6b675d`), cobalt signal (`#2438f5`), lime primary pressable key (`#c9f03a`), moss (`#2f6b2a`), deep forest (`#0f2416`), plus the target project's registered accent colour.
- **Typography:** Departure Mono uppercase (`-webkit-font-smoothing: none`) for display headings, nav, buttons, tags, and metadata. Instrument Sans for body copy and UI prose (`18px / 1.6` editorial, `15-16px` utility apps). Redaction and Literata are bundled for optional literary contrast. Load bundled OFL fonts from `brand/assets/fonts/` or `@fontsource/departure-mono`, `@fontsource/instrument-sans`, `@fontsource/redaction`.
- **Contrast of forms:** Frameless organic or dithered imagery directly on the ground, paired with sharp `0px`-radius tactile controls (`2px solid #141414` border + hard `3px`/`4px` offset `#141414` shadow that depresses on press). Reserve `border-radius: 999px` strictly for circular seals and rail rings.
- **Paper strips over imagery:** When display headlines cross artwork on editorial pages, wrap inline spans in `--paper` (`#eee9dc`) backing strips (`box-decoration-break: clone`) instead of putting a card behind the hero.
- **Surface calibration:**
  - _Hub collage (`home.theor.net`):_ open paper stage, paper strips behind display headlines, Bayer-dithered organic media, live generative/vine accents, Frames script rules, `.d-head` + `.d-rail`.
  - _Focused products (`schedule`, `posthaste`, `special`, `call`, etc.):_ quiet workspace anchored by the project's seal and accent colour, tactile `.key` / `.d-tag` controls, shared `.d-rail` or family footnote, and selective simulation/graphic-realism detail without cluttering workflows.

## 2. Canonical Package & File Exports {#exports}

Never hand-draw marks or hand-code token values when canonical exports exist. Install in downstream Bun/TS repos via `bun add github:theoryzhenkov/repo.theornet#v0.2.0` (or read directly from `/Users/theor/local/theornet/prj.theornet/repo.theornet/brand/`):

- **Tokens:** `@theornet/brand/tokens.css` (`brand/tokens/tokens.css`), `@theornet/brand/tailwind.css` (`brand/tokens/tailwind.css`, Tailwind v4 `@theme`), or `@theornet/brand/tokens` (`brand/tokens/tokens.json`).
- **Marks & seals:** Pre-rendered SVGs in `brand/assets/svg/seals/` (paper-cut, universal), `brand/assets/svg/seals-knockout/` (true `<mask>` punch-through for web), and `brand/assets/svg/marks/` (`currentColor`), or programmatic `renderSealSvg()` / `renderMarkSvg()` from `@theornet/brand`. Seal proportions are fixed at `ratio = 0.62`, `stroke = 1/12`, `knockout = 1.08`.
- **Frames Lojban script:** Use `renderScriptSvg()` / `writeScript()` from `@theornet/brand` (or static phrases in `brand/assets/svg/script/`). Always pass real, valid Lojban; `theor`'s mark reads `vi` ("here").
- **Visual references:** `brand/references/d-{home,article,family,kit,script}.png`.

## 3. Using Elyx with `@theornet/brand` {#elyx}

`elyx.json` stays at the root of `repo.theornet` (exporting `brand/design/` and `brand/assets/`) so downstream repos can declare a Git dependency directly:

```json
{
  "dependencies": {
    "brand": "git+ssh://git@github.com/theoryzhenkov/repo.theornet.git#^0.2.0"
  }
}
```

Run `elyx deps fetch` and import `@brand/tokens/colors.elyx`, `@brand/tokens/lengths.elyx`, `@brand/components/{key,tag,callout,head,rail,window}.elyx`, and `@brand/seals/<project>.svg`. Keep procedural engines (marks geometry, Frames script, dither/vine/generative canvases) in code rather than hand-drawing them in Elyx layers.
