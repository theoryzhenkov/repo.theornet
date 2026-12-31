---
scope: L1
summary: "Universal first-principles design patterns for theor.net: mood, simulation leaks, organic generative chaos, math-grounded ciphers, graphic realism, interactive depth, and shared vibe without interfering with product purpose."
depends:
  - playbook/docs/L0-theornet@98000d7889d7
---

# theor.net Design Principles

Every theor.net website, tool, and artefact should feel like it was built by one curious, opinionated person who cares about craft, rigour, and a bit of strangeness. These are high-level design patterns — like engineering principles — meant to give projects a shared vibe where it serves them, never to override a product's purpose, ergonomics, or own identity. Per-project design decisions live in each project's own repo.

## 1. Calm Surface, Simulation Leaking Through {#mood}

Start with warmth, breathing room appropriate to the task, restrained copy, and clear hierarchy. Long-form writing and daily-driver tools owe the user comfort and legibility first: Gwern's density and metadata discipline, Asterisk's balance between minimal and designed, and Low-Tech Magazine Solar's warmth and honesty from constraints. Avoid wall-to-wall cyber-clutter, boxed layouts packed with unnecessary text, and cold austere monochrome.

Where the surface invites texture or surprise, let a computational layer show through in small, deliberate ways: ordered dithering (Obra Dinn, Queen's Domain), pixel grain and glowing accent colour (Animal Well), crisp micro-interactions on hover (the Marathon site), or subtle live state shifts.

## 2. Technology Embedded in Nature {#nature-and-chaos}

Combine structured software geometry with chaotic, evolutionary, living forms. Good territory here includes growth algorithms, sand creatures, cellular automata, Lenia, pixel vines, and neurographic organic strokes (inconvergent's work is a primary reference).

Keep productive tension between the two layers rather than turning organic forms into polite wallpaper. Reject neat geometric symmetry (Girih arabesques, Emma Kunz, Haeckel plates) and cartoonish hand-drawn illustration.

## 3. Mystery Through Math, Logic, and Ciphers {#mystery-and-ciphers}

The esoteric pull of theor.net comes from Neal Stephenson's _Anathem_: mathematics, logic, formal languages, tradition, and ritual grounded in real systems. Never lean into unscientific mysticism, occult tropes, or old-school medieval manuscript aesthetics.

When you use encoded or constructed notation, back it with an actual system and a real key:

- 3x3 lattice marks: every project mark obeys one deterministic geometric rule on the same 3x3 grid (`ratio = 0.62`, `stroke = 1/12`, `knockout = 1.08`), so the family reads as a coherent set of signs rather than disconnected logos.
- Frames script (optional motif): an original Lojban abugida on a shared midline (inspired by Tunic, Noita, and Devanagari; `theor`'s own mark literally reads `vi`, "here"). Every phrase rendered in Frames must be real, valid Lojban. Use Frames only where decorative mystery fits (editorial dividers, banners, colophons, About dialogs, Easter eggs) — never inside functional UI chrome or alongside user content where runes distract or confuse.

## 4. Hard SF Graphic Realism, Tactile Physicality, and Diverse Media {#graphic-realism}

Borrow selectively from four complementary traditions:

- Graphic realism (Marathon trailers and site): bold solid symbols, owned accent colours, clear scale contrast, and small codes or micro-icons used as graphic texture. Keep the precision and contrast without turning every surface into a heavy rectangular HUD.
- Tactile physical UI (Teenage Engineering): controls that feel crisp, honest, and mechanical in their response, calibrated to the medium (bold pressable keys on a web page; quiet, snappy, low-fatigue controls in a daily-driver desktop tool).
- Intentional colour (Byrne's Euclid): disciplined colour accents with real semantic weight instead of sterile greyscale or washed-out gradients.
- Mixed media (Antikythera, Risotto): pair contrasting media confidently when the surface welcomes it (dithered imagery, print grain, specimen plates, monospace metadata, clean sans reading copy).

## 5. Interactive Depth and Secret Backrooms {#backrooms}

Reward curious visitors who click, hover, scroll, or inspect. Live algorithmic art, regrowable or playable simulations, subtle layering, and hidden meta-layers or "backrooms" (`ertdfgcvb` / `play.core`, game-like wonder without cartoon art) give theor.net projects a distinct pulse.

Keep the primary path calm, fast, and usable. Any continuous animation or generative canvas needs a clear way to pause and must stay out of the way of reading and core workflows.

## 6. Shared Vibe, Independent Products {#family-architecture}

The theor.net family shares a creative worldview and identity grammar, not a single skin. An expressive personal site can act as a coherent collage blending many of these aesthetics together; a focused tool or daily-driver desktop app should forge its own distinct, ergonomic identity suited to hours of real use.

Hold only four high-level threads across the family:

1. Canonical identity primitive: use the project's pinned 3x3 lattice seal and registered accent colour from `@theornet/brand`.
2. Purpose and ergonomics first: adopt shared visual motifs only where they genuinely serve the product's job. Never copy another project's palette, font hierarchy, or chrome when it hurts daily usability or erases the product's own character.
3. Quiet family attribution: tie the surface back to `theor.net` in a way that fits its medium (for example, a shared footer rail on websites, or a quiet link in About / Settings / colophon in desktop or utility software — never a website bar permanently eating app workspace).
4. Honest craft: every surface should feel deliberately designed rather than generated from a stock template, with subtle character placed where it delights without getting in the way.

## 7. Anti-Patterns {#anti-patterns}

Reject these patterns across every theor.net project:

- Generic "vibecoded" SaaS templates: soft blurred drop shadows, glassmorphism, stock purple-blue gradients, decorative pill clouds, and undifferentiated boilerplate layouts.
- Costume branding: cloning one theor.net website's exact colours, chunky hero buttons, pixel headings, runes, or footer bar onto an unrelated tool where they fight the tool's purpose.
- Bland stock blogs or corporate templates with no visual edge.
- Cold, austere monochrome darkness (XXIIVV) or neon photorealism (Long Now).
- Cartoonish hand-drawn illustration (Hundred Rabbits, Outer Wilds' art style) or neat symmetrical ornament (Girih, Emma Kunz).
- Unscientific mysticism, medieval manuscript pastiche, or fake gibberish rendered to look like a cipher.

## 8. Visual & Web References {#references}

Concrete positive inspirations and rejected controls live in the extendable index at [`L1-references.md`](L1-references.md) (with live URLs and borrow/leave notes), alongside local captured screenshots under `/Users/theor/local/area.theornet/prj.theornet/brand-research/moodboards/`. Append newly discovered websites to `L1-references.md` so this principles doc stays focused.
