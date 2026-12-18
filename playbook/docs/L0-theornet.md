---

scope: L0
summary: "theor.net ecosystem map, project registry, and entry point to theor.net design principles, design craft, and the @theornet/brand baseline kit."
---

# theor.net Ecosystem & Design Entry Point

`theoryzhenkov/repo.theornet` is the umbrella repository for **theor.net**. It holds the design philosophy (`playbook/docs/L1-design-principles.md`), design craft and visual critique guidance (`playbook/docs/L1-design-craft.md`), the canonical baseline visual kit (**"Overgrown signal"**, `@theornet/brand`) under [`brand/`](/Users/theor/local/theornet/prj.theornet/repo.theornet/brand), the root [`elyx.json`](/Users/theor/local/theornet/prj.theornet/repo.theornet/elyx.json) library export, and Playbook docs for all theor.net sites and apps.

- **Local checkout:** `/Users/theor/local/theornet/prj.theornet/repo.theornet`
- **GitHub:** `theoryzhenkov/repo.theornet` (package `@theornet/brand`)
- **Brand root:** `repo.theornet/brand/` (`BRAND.md`, `src/`, `tokens/`, `assets/`, `design/`, `references/`, `scripts/`, `lab/`)

## Ecosystem & Project Registry {#projects}

Every theor.net surface shares the first-principles design values in `L1-design-principles.md`, the 3x3 lattice mark grammar, and a shared family anchor (`.d-rail` or common banner/footnote). `home.theor.net` combines these aesthetics as a coherent collage; each product picks a focused expression suited to its job, differentiated by its pinned mark and accent colour:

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

1. Read [`L1-design-principles.md`](L1-design-principles.md) and [`L1-references.md`](L1-references.md) first for the design philosophy, anti-patterns, and extendable reference library.
2. Read [`L1-design-craft.md`](L1-design-craft.md) for principle-driven design judgment, how common AI UI habits contradict our principles, and the visual screenshot-critique loop.
3. Read [`L1-brand.md`](L1-brand.md) for the concrete `@theornet/brand` baseline kit ("Overgrown signal"), canonical tokens, 3x3 lattice marks/seals, Frames Lojban script API, and Elyx integration.
4. Read `/Users/theor/local/theornet/prj.theornet/repo.theornet/brand/BRAND.md` and inspect at least two rendered reference sheets in `/Users/theor/local/theornet/prj.theornet/repo.theornet/brand/references/`:
   - Editorial / personal site (`home`): `d-home.png`, `d-article.png`, `d-script.png`
   - Utility apps / chrome / rail (`schedule`, `posthaste`, `special`, etc.): `d-family.png`, `d-kit.png`
