---

scope: L0
summary: "theor.net ecosystem map, project registry, and entry point to the 'Overgrown signal' brand system in repo.theornet/brand/."
---

# theor.net Ecosystem & Brand Entry Point

`theoryzhenkov/repo.theornet` is the umbrella repository for **theor.net** — holding the canonical visual identity (**"Overgrown signal"**, `@theornet/brand`) under [`brand/`](/Users/theor/local/theornet/prj.theornet/repo.theornet/brand), the root [`elyx.json`](/Users/theor/local/theornet/prj.theornet/repo.theornet/elyx.json) design library export, and Playbook documentation for all theor.net sites and apps.

- **Local checkout:** `/Users/theor/local/theornet/prj.theornet/repo.theornet`
- **GitHub:** `theoryzhenkov/repo.theornet` (package `@theornet/brand`)
- **Brand root:** `repo.theornet/brand/` (`BRAND.md`, `src/`, `tokens/`, `assets/`, `design/`, `references/`, `scripts/`, `lab/`)

## Ecosystem & Project Registry {#projects}

Every theor.net surface shares one visual language, one 3×3 lattice mark grammar, and the shared cross-project footer rail (`.d-rail`), differentiated by each project's pinned mark and accent color:

| Project     | Host                  | Repo (local / GitHub)    | Purpose                                                     | Accent    | Code |
| ----------- | --------------------- | ------------------------ | ----------------------------------------------------------- | --------- | ---- |
| `theor`     | `theor.net`           | `repo.theornet`          | Umbrella identity & brand system (mark reads `vi` — "here") | `#2438f5` | `TH` |
| `home`      | `theor.net`           | `repo.home.prj_theornet` | Personal website & digital garden (Astro + Tailwind v4)     | `#8a5a12` | `HM` |
| `posthaste` | `posthaste.theor.net` | `posthaste`              | Local-first email workstation                               | `#2438f5` | `PH` |
| `schedule`  | `schedule.theor.net`  | `repo.schedule`          | Book a time to talk                                         | `#1d6a35` | `SC` |
| `special`   | `special.theor.net`   | `special`                | SPECial specification standard                              | `#df3524` | `SP` |
| `call`      | `call.theor.net`      | —                        | Video calls                                                 | `#7440d8` | `CL` |
| `cue`       | `cue.theor.net`       | `repo.cue`               | Generative art                                              | `#f2621d` | `CU` |
| `graph`     | `graph.theor.net`     | —                        | Map of the site's pages                                     | `#0d7d78` | `GR` |
| `blank`     | `blank.theor.net`     | `blank`                  | Calmer browsing extension                                   | `#8c877b` | `BL` |

## Required Startup Routine {#startup}

Before designing, building, or styling any theor.net website, utility app, or Elyx screen:

1. Read [`L1-brand.md`](L1-brand.md) for visual guardrails, canonical `@theornet/brand` imports, editorial vs. utility rules, and Elyx integration.
2. Read the full canonical specification at `/Users/theor/local/theornet/prj.theornet/repo.theornet/brand/BRAND.md`.
3. Inspect at least two relevant rendered reference sheets in `/Users/theor/local/theornet/prj.theornet/repo.theornet/brand/references/`:
   - Editorial / personal site (`home`): `d-home.png`, `d-article.png`, `d-script.png`
   - Utility apps / chrome / rail (`schedule`, `posthaste`, `special`, etc.): `d-family.png`, `d-kit.png`
