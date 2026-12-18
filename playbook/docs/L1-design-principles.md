---

scope: L1
summary: "First-principles design philosophy for theor.net plus an extendable annotated reference index of positive inspirations and rejected controls."
depends:

- playbook/docs/L0-theornet@f56be673875e

---

# theor.net Design Principles

Every theor.net website, tool, and artefact should feel like it was built by one curious, opinionated person who cares about craft, rigour, and a bit of strangeness. The baseline visual kit in `L1-brand.md` ("Overgrown signal") is one concrete expression of these principles, not a rigid CSS template every future product must copy verbatim.

## 1. Calm Surface, Simulation Leaking Through {#mood}

Start with warmth, generous empty space, restrained copy, and clear hierarchy. Long-form writing and working tools owe the reader legibility first: Gwern's density and metadata discipline, Asterisk's balance between minimal and designed, and Low-Tech Magazine Solar's warmth and restraint from real constraints. Avoid wall-to-wall cyber-clutter, boxed layouts packed with unnecessary text, and austere cold monochrome.

Let the computational layer show through that calm surface in small, deliberate ways. Think of a running simulation leaking across an otherwise balanced page: ordered dithering (Obra Dinn, Queen's Domain), pixel grain and glowing accent colour (Animal Well), crisp micro-interactions on hover (the Marathon site), or live algorithmic state that shifts over time.

## 2. Technology Embedded in Nature {#nature-and-chaos}

Combine structured software geometry with chaotic, evolutionary, living forms. Good territory here includes growth algorithms, sand creatures, cellular automata, Lenia, pixel vines, and neurographic organic strokes (inconvergent's work is a primary reference).

Keep the tension between the two layers. Organic growth should intrude on or coexist dissonantly with erratic geometry rather than settling into polite decoration. Reject neat geometric symmetry (Girih arabesques, Emma Kunz, Haeckel plates) and cartoonish hand-drawn illustration.

## 3. Mystery Through Math, Logic, and Ciphers {#mystery-and-ciphers}

The esoteric pull of theor.net comes from Neal Stephenson's _Anathem_: mathematics, logic, formal languages, tradition, and ritual grounded in real systems. Never lean into unscientific mysticism, occult tropes, or old-school medieval manuscript aesthetics.

When you add mystery or encoded texture, back it with an actual system and a real key:

- Frames script: an original Lojban abugida on a shared midline (inspired by Tunic, Noita, and Devanagari). Every phrase rendered in Frames must be real, valid Lojban; `theor`'s own mark literally reads `vi` ("here").
- 3x3 lattice marks: every project mark obeys one deterministic geometric rule on the same 3x3 grid (`ratio = 0.62`, `stroke = 1/12`, `knockout = 1.08`), so the family reads as a coherent set of signs rather than disconnected logos.

## 4. Hard SF Graphic Realism, Tactile Physicality, and Diverse Media {#graphic-realism}

Borrow selectively from four complementary traditions:

- Graphic realism (Marathon trailers and site): bold solid symbols, owned accent colours, dramatic jumps in scale, and small codes or micro-icons used as graphic texture. Keep the precision and contrast without turning every page into an all-high-tech rectangular HUD.
- Tactile physical UI (Teenage Engineering): controls that feel like real pressable hardware objects with clear mechanical states, playful engineering, and crisp feedback.
- Intentional colour (Byrne's Euclid): bold, disciplined colour accents on warm grounds instead of sterile greyscale or washed-out gradients.
- Mixed media (Antikythera, Risotto): pair contrasting media confidently on the same canvas (dithered imagery, riso-like texture, specimen plates with scale bars, pixel monospace, clean sans body copy).

## 5. Interactive Depth and Secret Backrooms {#backrooms}

Reward curious visitors who click, hover, scroll, or inspect. Live algorithmic art, regrowable or playable simulations, subtle 2.5D layering or parallax, and hidden meta-layers or "backrooms" beneath the main site (`ertdfgcvb` / `play.core`, game-like wonder without cartoon art) give theor.net projects a distinct pulse.

Keep the primary path calm, fast, and usable. Any continuous animation or generative canvas needs a clear way to pause or stay out of the way of reading and core workflows.

## 6. Coherent Collage at the Hub, Focused Expression per Product {#family-architecture}

`home.theor.net` is the hub: a coherent collage that weaves all of these aesthetics together (editorial writing, dithered organic media, Frames script, live generative pieces, tactile controls).

Each individual product, utility app, documentation site, or social profile should pick one unified aesthetic facet suited to its job and professional audience. Strange ASCII art or heavy organic vines rarely belong in an email client or scheduling tool; clean graphic realism, a sharp accent colour, tactile controls, and a subtle simulation leak or hidden colophon fit much better.

Across every surface, hold four invariants steady:

1. Identity grammar: use the project's canonical 3x3 lattice seal and registered accent colour from `@theornet/brand`.
2. Family anchor: include a shared banner, rail (`.d-rail`), or footnote tying the surface back to `theor.net` and its sibling projects.
3. Craft and character: every surface should show at least one authentic thread from these principles calibrated to its context.
4. Legibility first: utility and reading clarity always outrank ornament.

## 7. Anti-Patterns {#anti-patterns}

Reject these patterns across every theor.net project:

- Generic "vibecoded" SaaS templates: soft blurred drop shadows, glassmorphism, stock purple-blue gradients, pill-rounded buttons, and generic Inter-everywhere layouts.
- Bland rationalist blogs with no visual edge (stock Substack buttons, safe academic templates).
- Cold, austere monochrome darkness (XXIIVV) or neon photorealism (Long Now).
- Cartoonish hand-drawn illustration (Hundred Rabbits, Outer Wilds' art style) or neat symmetrical ornament (Girih, Emma Kunz).
- Unscientific mysticism, medieval manuscript pastiche, or fake gibberish rendered to look like a cipher.

## 8. Visual & Web References {#references}

Concrete positive inspirations and rejected controls live in the extendable index at [`L1-references.md`](L1-references.md) (with live URLs and borrow/leave notes), alongside local captured screenshots under `/Users/theor/local/theornet/prj.theornet/brand-research/media/` and original rendered sheets in `repo.theornet/brand/references/`. Append newly discovered websites to `L1-references.md` so this core principles doc stays focused.
