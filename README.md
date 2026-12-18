---

scope: root
summary: "theor.net umbrella repo: 'Overgrown signal' brand system under brand/, root Elyx library, and Playbook docs."
---

# repo.theornet (`@theornet/brand`)

Umbrella repository for **theor.net** — holding the canonical visual identity (**Direction D — Overgrown signal**) consolidated under [`brand/`](brand/), the root [`elyx.json`](elyx.json) design library export, and Playbook agent documentation under [`playbook/`](playbook/).

Start with **[brand/BRAND.md](brand/BRAND.md)** for the complete design specification, project registry, and usage rules.

## What's Inside

| Path                          | Purpose                                                                                                                                       |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand/BRAND.md`              | Canonical written brand specification, anti-patterns, and site vs. app adaptation guide                                                       |
| `brand/tokens/`               | Single-source `tokens.json` + generated `tokens.css` and Tailwind v4 `tailwind.css`                                                           |
| `brand/src/`                  | Strict TypeScript library (`@theornet/brand`): tokens, project registry, 3×3 lattice marks & seals (SVG), Frames Lojban script (SVG + Canvas) |
| `brand/assets/`               | Generated static SVGs (`marks/`, `seals/`, `seals-knockout/`, `script/`) and bundled OFL fonts (`fonts/`)                                     |
| `brand/design/` + `elyx.json` | Exportable Elyx design system (root `elyx.json` exports tokens + core UI components: `key`, `tag`, `callout`, `head`, `rail`, `window`)       |
| `brand/references/`           | Rendered Direction D reference sheets (`d-home`, `d-article`, `d-family`, `d-kit`, `d-script`)                                                |
| `brand/scripts/`              | Brand artifact generator (`build-brand.ts`)                                                                                                   |
| `brand/lab/`                  | Brand exploration dashboard, sketch renderer, and capture pipeline (reads external rounds from `../brand-research/`)                          |
| `playbook/`                   | Playbook producer bundle (`id = "theornet"`): `manifest.toml` and SPECial v0.2 docs (`L0-theornet.md`, `L1-brand.md`)                         |

## Quick Commands

Requires `nix` and `direnv` (or `nix develop`).

```sh
just build          # regenerate CSS/Tailwind/Elyx tokens and static SVGs
just check          # Biome lint + tsc typecheck + Bun tests
just elyx-check     # validate Elyx design system (elyx diagnostics)
just playbook-check # validate Playbook bundle (playbook validate playbook)

# Brand exploration lab (for future polish rounds)
just serve          # local dashboard at http://127.0.0.1:4477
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
