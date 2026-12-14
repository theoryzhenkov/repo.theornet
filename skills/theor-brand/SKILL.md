---

name: theor-brand
description: Apply the theor.net visual identity ("Overgrown signal") when building, redesigning, or styling Theo's personal website (theor.net) or any theor.net project/app (schedule, posthaste, special, call, cue, graph, blank). Use before making visual, typography, color, layout, mark/seal, or Elyx design decisions on any theor.net repo.
---

# theor.net Brand Language (`theor-brand`)

Canonical reference repository:

- **Local:** `/Users/theor/local/theornet/prj.theornet/repo.brand.prj_theornet`
- **GitHub:** `theoryzhenkov/repo.brand.prj_theornet` (package `@theornet/brand`)

## Required Startup Routine

Before designing or writing UI code for any theor.net site or app:

1. **Read the canonical spec:** open `/Users/theor/local/theornet/prj.theornet/repo.brand.prj_theornet/BRAND.md`.
2. **Inspect the visual references** (at least 2 relevant sheets in `/Users/theor/local/theornet/prj.theornet/repo.brand.prj_theornet/docs/references/`):
   - Personal website / editorial layout → `d-home.png`, `d-article.png`, `d-script.png`
   - Utility apps / product chrome / rail → `d-family.png`, `d-kit.png`
3. **Never hand-code tokens or hand-draw marks:**
   - Pull tokens from `tokens/tokens.json`, `tokens/tokens.css`, or `tokens/tailwind.css` (Tailwind v4 `@theme`).
   - Pull marks & seals from `assets/svg/seals/`, `assets/svg/seals-knockout/`, `assets/svg/marks/`, or `renderSealSvg()` / `renderMarkSvg()` from `@theornet/brand`.
   - Pull Frames Lojban script from `renderScriptSvg()` / `writeScript()` in `@theornet/brand` — always pass real Lojban.
   - Use bundled OFL fonts from `assets/fonts/` (or `@fontsource/departure-mono`, `@fontsource/instrument-sans`, `@fontsource/redaction`).

## Quick Visual Guardrails

- **Palette:** Warm paper ground (`#eee9dc` / `#fbf8f0`), dark ink (`#141414`), muted stone (`#6b675d`), cobalt signal (`#2438f5`), lime primary pressable key (`#c9f03a`), moss (`#2f6b2a`), deep forest (`#0f2416`), plus the target project's registered accent color.
- **Typography:** **Departure Mono** uppercase (`-webkit-font-smoothing: none`) for display headings, nav, buttons, tags, and metadata. **Instrument Sans** for body copy and UI prose.
- **Contrast of forms:** Frameless organic imagery vs. sharp `0px`-radius tactile controls (`2px solid #141414` border + hard `3px`/`4px` offset `#141414` shadow). Never use soft blurred SaaS drop shadows or pill-rounded buttons.
- **Editorial vs. Utility:**
  - _Personal website (`home.theor.net`):_ open paper stage, paper strips behind display headlines over imagery, organic dithered media / vine accents, Frames script section rules.
  - _Utility apps (`schedule`, `posthaste`, `special`, `call`, etc.):_ quiet paper/paper-light workspace, project seal + accent color, tactile `.key` / `.d-tag` controls, shared `.d-rail` footer.

## Using Elyx With This Brand

If designing screens in Elyx for a downstream repo, add `@theornet/brand` to `elyx.json`:

```json
{
  "dependencies": {
    "brand": "git+ssh://git@github.com/theoryzhenkov/repo.brand.prj_theornet.git#^0.1.0"
  }
}
```

Import `@brand/tokens/colors.elyx`, `@brand/tokens/lengths.elyx`, `@brand/components/{key,tag,callout,head,rail,window}.elyx`, and `@brand/seals/<project>.svg`. Keep procedural engines (marks math, Frames script, dither/vine canvas) in code rather than hand-drawing them in Elyx layers.
