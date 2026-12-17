---

scope: root
summary: "theor.net visual identity ('Overgrown signal'): tokens, marks & seals, Frames script, Elyx design system, and brand lab"
modified: 2026-12-17
reviewed: 2026-12-17
dependents: []
---

# repo.brand.prj_theornet (`@theornet/brand`)

Canonical visual identity and design system for **theor.net** and its family of projects (**Direction D — Overgrown signal**).

Start with **[BRAND.md](BRAND.md)** for the complete design specification, usage rules, project registry, and visual references.

## What's Inside

| Path                           | Purpose                                                                                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `BRAND.md`                     | Canonical written brand specification, anti-patterns, and site vs. app adaptation guide                                                       |
| `tokens/`                      | Single-source `tokens.json` + generated `tokens.css` and Tailwind v4 `tailwind.css`                                                           |
| `brand/`                       | Strict TypeScript library (`@theornet/brand`): tokens, project registry, 3×3 lattice marks & seals (SVG), Frames Lojban script (SVG + Canvas) |
| `assets/`                      | Generated static SVGs (`marks/`, `seals/`, `seals-knockout/`, `script/`) and bundled OFL fonts (`fonts/`)                                     |
| `design/` + `elyx.json`        | Exportable Elyx design system (tokens + core UI components: `key`, `tag`, `callout`, `head`, `rail`, `window`)                                |
| `docs/references/`             | Rendered Direction D reference sheets (`d-home`, `d-article`, `d-family`, `d-kit`, `d-script`)                                                |
| `playbook/skills/theor-brand/` | Reusable agent skill for applying this identity across downstream repos                                                                       |
| `lab/`                         | Brand exploration dashboard, sketch renderer, and capture pipeline (reads external rounds from `../brand-research/`)                          |

## Quick Commands

Requires `nix` and `direnv` (or `nix develop`).

```sh
just build        # regenerate CSS/Tailwind/Elyx tokens and static SVGs
just check        # Biome lint + tsc typecheck + Bun tests
just elyx-check   # validate Elyx design system (elyx diagnostics)

# Brand exploration lab (for future polish rounds)
just serve        # local dashboard at http://127.0.0.1:4477
just capture round-19
just report round-19
```

## Setup

After cloning:

```sh
just bootstrap   # create .env and approve .envrc
nix develop      # or let direnv activate it
just setup       # generate age key, init jj
```
