---
scope: L1
summary: "theor.net visual guardrails, token/mark imports, editorial vs utility rules, and Elyx integration."
depends:
  - playbook/docs/L0-brand
---

# theor.net Brand Implementation Rules

Concrete visual guardrails and package imports for implementing any `theor.net` site or app using `@theornet/brand`. Never hand-code tokens or hand-draw marks when canonical exports exist.

## 1. Visual Guardrails {#guardrails}

- **Palette:** Warm paper ground (`#eee9dc` / `#fbf8f0`), dark ink (`#141414`), muted stone (`#6b675d`), cobalt signal (`#2438f5`), lime primary pressable key (`#c9f03a`), moss (`#2f6b2a`), deep forest (`#0f2416`), plus the target project's registered accent color.
- **Typography:** **Departure Mono** uppercase (`-webkit-font-smoothing: none`) for display headings, nav, buttons, tags, and metadata. **Instrument Sans** for body copy and UI prose. Use bundled OFL fonts from `assets/fonts/` or `@fontsource/departure-mono`, `@fontsource/instrument-sans`, `@fontsource/redaction`.
- **Contrast of forms:** Frameless organic imagery vs. sharp `0px`-radius tactile controls (`2px solid #141414` border + hard `3px`/`4px` offset `#141414` shadow). Never use soft blurred SaaS drop shadows or pill-rounded buttons.
- **Editorial vs. utility:**
  - *Personal website (`home.theor.net`):* open paper stage, paper strips behind display headlines over imagery, organic dithered media / vine accents, Frames script section rules.
  - *Utility apps (`schedule`, `posthaste`, `special`, `call`, etc.):* quiet paper/paper-light workspace, project seal + accent color, tactile `.key` / `.d-tag` controls, shared `.d-rail` footer.

## 2. Canonical Package Exports {#exports}

- **Tokens:** Import from `tokens/tokens.json`, `tokens/tokens.css`, or `tokens/tailwind.css` (Tailwind v4 `@theme`).
- **Marks & seals:** Pull from `assets/svg/seals/`, `assets/svg/seals-knockout/`, `assets/svg/marks/`, or `renderSealSvg()` / `renderMarkSvg()` from `@theornet/brand`.
- **Frames Lojban script:** Use `renderScriptSvg()` / `writeScript()` from `@theornet/brand` and always pass real Lojban.

## 3. Using Elyx with `@theornet/brand` {#elyx}

Add `@theornet/brand` to `elyx.json` in downstream repos:

```json
{
  "dependencies": {
    "brand": "git+ssh://git@github.com/theoryzhenkov/repo.brand.prj_theornet.git#^0.1.0"
  }
}
```

Import `@brand/tokens/colors.elyx`, `@brand/tokens/lengths.elyx`, `@brand/components/{key,tag,callout,head,rail,window}.elyx`, and `@brand/seals/<project>.svg`. Keep procedural engines (marks math, Frames script, dither/vine canvas) in code rather than hand-drawing them in Elyx layers.
