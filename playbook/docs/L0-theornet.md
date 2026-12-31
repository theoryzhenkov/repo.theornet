---
scope: L0
summary: "theor.net ecosystem map, project registry, and entry point to shared high-level design patterns and the @theornet/brand asset kit."
---

# theor.net Ecosystem & Design Entry Point

`theoryzhenkov/repo.theornet` is the umbrella repository for **theor.net**. It holds the shared high-level design patterns (`playbook/docs/L1-design-principles.md`, `L1-design-craft.md`, `L1-references.md`), canonical identity primitives and the opt-in **"Overgrown Signal"** pattern kit (`@theornet/brand`) under [`brand/`](/Users/theor/local/area.theornet/prj.theornet/repo.theornet/brand), and the root [`elyx.json`](/Users/theor/local/area.theornet/prj.theornet/repo.theornet/elyx.json) library export.

Per-project UI and layout decisions do not live here — each project owns its concrete visual decisions in its own repository (and exports them via its own Playbook manifest when reusable). This bundle defines the shared vibe, taste, craft standards, and identity primitives so theor.net projects feel related without letting house style interfere with any project's purpose.

- **Local checkout:** `/Users/theor/local/area.theornet/prj.theornet/repo.theornet`
- **GitHub:** `theoryzhenkov/repo.theornet` (package `@theornet/brand`)
- **Brand root:** `repo.theornet/brand/` (`BRAND.md`, `src/`, `tokens/`, `assets/`, `design/`, `references/`, `scripts/`, `lab/`)

## Ecosystem & Project Registry {#projects}

Every theor.net project carries a pinned 3x3 lattice mark and registered accent colour from `@theornet/brand`, while choosing the visual form that best fits its own medium and job. Small tools and project pages live under `theor.net/<project>` (starting with `theor.net/relay`); large standalone apps use `<project>.theor.net`:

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
| `relay`     | `theor.net/relay`     | `repo.relay`             | Multi-agent coordination                                    | `#c41e68` | `RL` |

## Startup Routine {#startup}

Before designing or styling a theor.net website, app, or artefact:

1. Read [`L1-design-principles.md`](L1-design-principles.md) and [`L1-references.md`](L1-references.md) to align on the shared vibe, anti-patterns, and visual references (plus local moodboards under `brand-research/moodboards/`).
2. Read [`L1-design-craft.md`](L1-design-craft.md) for principle-driven design judgment, common AI failure modes, and the visual render-and-inspect loop.
3. Check the target project's own docs or Playbook bundle for frozen visual specimens and project-specific UI decisions. If the project does not yet have its own frozen visual identity (or you are running a major redesign / moodboard exploration), follow [`L1-design-loop.md`](L1-design-loop.md) first instead of one-shotting prototypes from prose.
4. Read [`L1-brand.md`](L1-brand.md) (and `brand/BRAND.md`) when pulling shared primitives (canonical 3x3 seals, Frames script, fonts, Elyx) or selectively adopting patterns from the opt-in "Overgrown Signal" kit. Treat `brand/references/d-*.png` as one web-direction specimen, not a mandatory template for every product.
