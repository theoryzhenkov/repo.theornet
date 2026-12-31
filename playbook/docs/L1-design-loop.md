---
scope: L1
summary: "Structured human-in-the-loop design exploration loop for new products and redesigns: domain reference voting boards before prototyping, divergent specimens, and freezing winners into project Playbook docs."
depends:
  - playbook/docs/L0-theornet@98000d7889d7
  - playbook/docs/L1-design-principles@94a1c5f03c88
  - playbook/docs/L1-design-craft@3a7b6e984b03
---

# theor.net Design Exploration Loop

Never one-shot a new product's visual identity or major redesign from abstract prose principles alone. Models execute accurately once human-approved visual specimens exist, and collapse back toward generic Tailwind or Bootstrap defaults when asked to invent original taste in a new medium from text alone.

Use this loop whenever you are establishing a new visual identity, redesigning an app, or creating moodboards/prototypes for a project that does not yet have frozen specimen sheets in its own repository or Playbook bundle. If the project already has frozen visual specimens and decisions, skip this loop and implement directly using `L1-design-craft.md`.

## Phase 0: Check Scope and Medium {#phase-0}

Before collecting references or writing UI code, establish four facts about the target surface:

- What medium and session shape is it (for example, a 30-second public web page vs. a 4-hour daily-driver desktop workstation vs. a mobile companion)?
- What ergonomic constraints cannot be compromised (keyboard speed, dense scannable lists, real light and dark comfort, long-form reading)?
- Does the project already have frozen visual specimens in its own repo? If not, start at Phase 1 — do not jump straight to coding prototypes.
- Keep third-party screenshots strictly local (e.g. in a project's untracked `design-research/` folder or agent scratch directory); never commit copyrighted third-party screenshots to a public Git repo.

## Phase 1: Domain Reference Voting Board (1–2 Rounds) {#phase-1}

Calibrate taste on real, high-craft existing work in **that specific medium** before designing anything of your own.

1. Gather 12–16 real screenshots of strong existing designs in the target domain. For a desktop tool or email client, pull real desktop software, mail clients, hardware UIs, audio/synth instruments, IDEs, and editorial apps — not just marketing websites.
2. Include 2–3 deliberate **negative controls** (a generic SaaS template, an overly dense enterprise tool, a sterile cold dark UI) so the user's rejections sharpen the exact boundary.
3. For every reference, write a one-line `why` (what makes it notable) and a sharp `probe` question ("What specific trait here fits or clashes?").
4. Present the batch in a live **`interactiveviews` file-backed HTML voting board** (`{"type":"html","path":"...","watch":true}`) so the user can pop it into Paseo's side panel, zoom images, score each card (`-1` Reject / `0` Meh / `+1` Like / `+2` Yes, this), toggle aspect chips (`density`, `chrome`, `type`, `colour`, `tactility`, `mood`), write 1-line comments, and submit all feedback in one structured action (`design_round_votes`).

A ready-to-use single-file board compiler is bundled in `repo.theornet`:

```bash
bun run /Users/theor/local/area.theornet/prj.theornet/repo.theornet/brand/scripts/render-vote-board.ts round-01.json round-01-board.html
```

Input JSON format (`round-01.json`):

```json
{
  "id": "round-01",
  "title": "Round 1: Posthaste Desktop Territory",
  "intro": "Wide pass across desktop workstations, mail clients, and hardware instruments. A one-line comment on strong reactions matters more than scoring every card.",
  "aspects": ["density", "chrome", "type", "colour", "tactility", "mood"],
  "refs": [
    {
      "id": "things-3",
      "title": "Things 3",
      "category": "desktop app",
      "url": "https://culturedcode.com/things/",
      "imagePath": "./media/things-3.png",
      "why": "Calm daily-driver hierarchy with crisp borders and zero visual clutter.",
      "probe": "Right calm baseline, or too polite and soft?"
    }
  ]
}
```

The script embeds local images as data URIs so the generated `.html` works cleanly inside Paseo's sandboxed `HtmlFrame` (with zero network dependencies) and falls back to JSON copy if opened in a standalone browser.

## Phase 2: Sharp Cross-Pollination Round (Optional) {#phase-2}

Read the user's votes and comments closely — comments carry ten times more signal than numeric scores. Summarize your read in 4–6 direct sentences naming what stays in, what is killed, and what visual tension remains unresolved.

If taste has not sharply converged yet, run one focused 6–10 card follow-up round isolating the winning tensions (for example, pairing the calm density of one reference with the hardware switches of another and the colour restraint of a third). Skip Phase 2 if Phase 1 already produced a clear, specific direction.

## Phase 3: Three Truly Divergent Visual Specimens {#phase-3}

Only after reference calibration, design 3 visual directions grounded explicitly in the voted references:

- Make the 3 directions **structurally distinct** — different spatial architectures, light/dark moods, typography hierarchies, and interaction grammars. Never produce 3 CSS-token swaps of one shared layout.
- Build each direction on realistic domain data (real emails, real schedules, real documents — never lorem ipsum or empty placeholders).
- Render and visually inspect every specimen in a headless browser before presenting it (`L1-design-craft.md`), fixing obvious hierarchy, contrast, or layout flaws first.
- Present the specimens in a side-by-side gallery or live switchable HTML board (`interactiveviews`) and iterate on the winning direction (or requested hybrid) for 1–2 short rounds until the user approves the visual identity.

## Phase 4: Freeze Into the Project's Own Playbook {#phase-4}

Once the user approves a visual direction:

1. Capture clean rendered reference sheets of the winning design (desktop, mobile if applicable, key active/empty/dark states) inside the project's repository.
2. Document the project's concrete visual decisions (palette, typography roles, spatial layout, interactive states, and explicit non-goals) in its own `playbook/docs/L0-<project>-design.md` and `playbook/manifest.toml`.
3. Append any standout newly discovered websites or products worth keeping across the whole family to `repo.theornet/playbook/docs/L1-references.md`.

From this point forward, feature work and implementation agents read the frozen project specimens and execute cleanly without drifting back to generic defaults.
