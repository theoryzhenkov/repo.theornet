---
scope: L1
summary: "Design craft for theor.net agents: how common AI UI habits contradict theor.net principles, concrete alternatives across surfaces, and a visual inspection loop grounded in judgment rather than quotas."
depends:
  - playbook/docs/L0-theornet@e960319f414a
  - playbook/docs/L1-design-principles@9dd261d4a485
---

# theor.net Design Craft

Good design comes from understanding why a choice works for a specific surface, not from obeying rigid numeric quotas. Hard rules like "maximum three boxes" or "always keep 40% empty space" are easy to game and actively break legitimate dense tools such as spreadsheets, email clients, data tables, or developer workbenches. Use judgment anchored in `L1-design-principles.md`: earn every element, match density to the job, and inspect the rendered pixels with your own eyes.

## 1. Match Structure to the Job {#judgment}

A personal homepage, a long-form essay, a scheduling tool, and a dense spreadsheet solve different problems and should not share one layout template. What makes them all feel like theor.net is intentionality: clear hierarchy, honest materiality, disciplined colour, and subtle signs of life or craft rather than generic defaults.

If the project does not yet have its own established visual specimens (for instance, designing a new desktop app or running a full redesign), run [`L1-design-loop.md`](L1-design-loop.md) first to calibrate taste on real domain references with the user before building prototypes.

Before writing layout code, spend thirty seconds articulating a brief intent for the surface:

- What job does a human actually come here to do?
- What single thing deserves immediate visual weight, and what should recede?
- Which one or two threads from `L1-design-principles.md` fit naturally here (for instance, graphic-realism precision and tactile controls for a scheduling app, or dithered organic media and Frames script for an editorial hub)?
- Where does density help the user (tables, schedules, dense metadata), and where does breathing room help them think?

## 2. How Common AI Patterns Contradict Our Principles {#ai-failure-modes}

Coding agents usually produce lifeless or impractical interfaces even when handed exact brand tokens because they default to familiar Tailwind habits or copy one reference sheet verbatim. Watch for these recurring contradictions between default AI output and theor.net's principles.

### Costume branding (cloning a website kit onto an app) vs. translating principles to the medium

When handed a shared brand repo that includes a web specimen kit ("Overgrown Signal"), agents often treat it as a mandatory costume — stamping beige `#eee9dc` paper, chunky `2px`/`4px` hard-shadow lime buttons, uppercase pixel monospace email subjects, decorative Lojban runes inside user content, and a permanent `.d-rail` website footer bar onto a daily-driver desktop app. That contradicts **Calm Surface**, **Shared Vibe, Independent Products**, and **Purpose First**.

Shared principles should produce siblings made by the same craftsperson, not different tools wearing the same website skin. On a daily-driver app (email, code, notes, scheduling workbench), optimize for multi-hour visual comfort, real light and dark modes, crisp legible typography for user data, and ergonomic low-fatigue controls. Let the project establish its own distinct identity while carrying the theor.net vibe through honest materiality, sharp hierarchy, restrained colour, canonical seals, and subtle moments of craft where they never get in the user's way.

### Decorative containers vs. earned boundaries

Default AI layouts wrap every heading, paragraph, stat, and link list in its own rounded bordered card ("carditis"), then nest cards inside cards. On editorial pages, essays, and open homepages, those extra boxes contradict **Calm Surface** by fragmenting the ground into visual noise.

Boundaries are completely appropriate when function calls for them: a spreadsheet grid, a split-pane email client, a modal dialog, a pressable tactile control, or a distinct specimen callout all earn their borders. On open content surfaces, let typography, alignment, hairlines, and open ground carry grouping instead of boxing everything.

### Stock SaaS templates vs. letting the real artefact lead

When asked for a landing page or project overview, agents instinctively generate a centered hero headline, a vague two-line marketing subtitle, two pill CTA buttons, and a three-column row of equal cards with Lucide icons in pastel circles. That directly contradicts **Anti-Patterns** and reads immediately as "vibecoded" boilerplate.

Let the actual work or tool lead. On a product page, show the live interactive specimen, a real working slice of the tool, or a sharp graphic-realism composition with dramatic scale contrast. On a directory or project list, use clean asymmetric typographic rows, pinned 3x3 lattice seals, and concise metadata codes instead of decorative icon cards.

### Timid, uniform hierarchy vs. deliberate contrast

AI-generated CSS tends to flatten everything into safe, nearby steps: a 24px title over an 18px subtitle over 16px body text, uniform padding around every block, and muted grey accents scattered evenly across the page. That contradicts **Graphic Realism** and leaves the eye with nowhere to land.

Create unmistakable contrast between display, reading prose, and metadata. Let primary titles command real scale, keep long-form prose comfortable and readable without distraction, and pull secondary codes, timestamps, and tags into crisp small monospace. Let the ground and ink do most of the visual work so that when a project accent colour or primary lime action appears, it actually signals something meaningful instead of competing with ten tinted badges.

### Pasted-on decoration vs. embedded simulation and character

Agents often interpret "generative art" or "sci-fi" by slapping a full-screen Matrix rain canvas behind a generic Bootstrap form, sprinkling glowing neon gradients onto random buttons, or pasting fake alien gibberish as decoration. That contradicts **Simulation Leaking Through**, **Technology Embedded in Nature**, and **Mystery Through Math**.

Treat the simulation and organic layers as part of the material, not stickers glued on top. Let ordered dithering, pixel grain, or algorithmic growth live inside real imagery, bleed across a margin, respond crisply to hover or pointer position, or inhabit an unexpected empty state, 404 page, colophon, or interactive backroom. Any Frames script must be real, valid Lojban; any generative visual should feel organic and evolutionary rather than a screensaver cliché.

### Floaty SaaS motion vs. tactile physical responsiveness

Default frontend templates lean on sluggish 400-600ms ease-in-out fades, bouncing cards on scroll, and hovering scale transforms. Those feel synthetic and contradict **Tactile Physicality**.

Controls should respond like real physical instruments: crisp, fast state transitions, clear mechanical press displacement (like `.key` depressing into its hard offset shadow), and sharp hover feedback (underline shifts, dither/colour snaps, small coordinate or status ticks). Always respect `prefers-reduced-motion` and provide an obvious pause toggle on any continuous generative canvas.

### Marketing filler copy vs. honest utility

Agents habitually pad interfaces with throat-clearing prose ("Welcome to Schedule, your streamlined hub for effortless coordination...") and redundant descriptions under every heading and form label. That contradicts **Calm Surface** and wastes the reader's attention.

Cut copy aggressively. Use direct, concrete labels, real sample data instead of lorem ipsum, and concise specimen metadata. If an interface control or table column is clear from its label and state, delete the helper paragraph beneath it.

### Neglected edge states vs. places where character shines

Agents spend all their effort on the happy-path desktop screen and leave empty states, loading states, error screens, 404s, and mobile viewports as unstyled afterthoughts. On theor.net, edge states are some of the best places for personality: a small specimen plate, a crisp interactive toy, a quiet Lojban line in Frames, or a clean mechanical status readout turns dead ends into memorable moments while keeping main workflows calm.

## 3. Seeing Your Own Work (Visual Feedback Loop) {#visual-loop}

Never ship a visual design solely because TypeScript compiles and tests pass. Code hides broken hierarchy, cramped spacing, awkward line wraps, clipped shadows, and lifeless composition that are obvious the instant you look at the rendered page.

Whenever you build or significantly restyle a theor.net UI:

1. Calibrate first: read `L1-design-principles.md`, inspect at least two relevant visual references (`repo.theornet/brand/references/d-*.png` or local `brand-research/` references), and note your short surface intent before coding.
2. Render in a real browser: run the dev server and capture screenshots across desktop (`1440x900`), mobile (`390x844`), and key live states (hover, active/pressed, empty state, dark/alternate surface if present) using Playwright or a headless browser.
3. Inspect the PNGs directly: open the captured screenshots (e.g., via `read_file`) and critique what is actually on screen rather than what you intended to write.
4. Judge against principles, not quotas:
   - First-glance hierarchy: where does your eye go in the first second? Is that the thing that matters most?
   - Identity test: if you swapped out the logo, would this still read as a theor.net artefact, or would it pass for a generic Tailwind template?
   - Boundary honesty: is every border, card, divider, and background tint earning its keep for this surface's job?
   - Craft and aliveness: are font rendering, spacing rhythm, alignment, contrast, and interactive states crisp? Does the page have an honest pulse without distracting from reading or work?
   - Copy restraint: can you cut half the filler text without losing clarity?
5. Fix what the eye catches and re-capture at least once before calling the design done.
