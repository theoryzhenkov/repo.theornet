---
scope: L1
summary: "Extendable annotated index of positive design references and rejected controls for theor.net, plus paths to local visual archives."
depends:
  - playbook/docs/L0-theornet@98000d7889d7
  - playbook/docs/L1-design-principles@94a1c5f03c88
---

# theor.net Design Reference Index

Visual calibration library for `L1-design-principles.md`. On local machines, open the 3 compiled visual moodboards under `/Users/theor/local/area.theornet/prj.theornet/brand-research/moodboards/` (`01-mood-and-graphic-realism.png`, `02-simulation-generative-and-dither.png`, `03-rejected-controls.png`), raw captures under `brand-research/media/`, and our own rendered sheets in `repo.theornet/brand/references/`.

**How to add a new website or reference:** append one bullet under Positive References or Rejected Controls using `- [Name](url) (_area_) — Borrow: ... | Leave: ...`, then run `nix develop -c special check` and push `main` to sync Playbook. To update the local moodboards, add a tile in `brand-research/moodboards/manifest.json` and run `nix develop -c bun run ../brand-research/moodboards/build.ts` from `repo.theornet`.

## Positive References (Borrow From) {#positive}

- [inconvergent](https://inconvergent.net/generative/) (_generative / organic_) — Borrow: chaotic growth algorithms, sand creatures, conlangs, glyphs | Leave: strict black-and-white monochrome
- [play.core (ertdfgcvb)](https://play.ertdfgcvb.xyz) (_interactive backrooms_) — Borrow: live code execution, interactive ASCII/shader toys, secret meta-layers | Leave: emojis and full-site terminal novelty
- [Marathon (site)](https://www.marathonthegame.com) (_graphic realism_) — Borrow: bold solid symbols, scale contrast, crisp hover effects, simulation-leak cues | Leave: all-high-tech rectangular HUD everywhere
- [Antikythera](https://antikythera.org) (_mixed media / hard SF_) — Borrow: speculative hard-SF seriousness, confident mixing of diverse media | Leave: heavy pretentiousness on casual tools
- [Departure Mono](https://departuremono.com) (_typography_) — Borrow: crisp warm pixel monospace for labels, chrome, and metadata | Leave: setting long body prose in pixel type
- [Redaction](https://www.redaction.us) (_typography_) — Borrow: bitmap-degraded serif where digital grain shows through reading type | Leave: heavy overuse across UI controls
- [Byrne's Euclid](https://www.c82.net/euclid/) (_colour / math ritual_) — Borrow: bold, disciplined primary colour carrying mathematical ceremony | Leave: 19th-century book pastiche
- [Low-Tech Magazine Solar](https://solar.lowtechmagazine.com) (_mood / warmth_) — Borrow: warm restrained palette, form derived honestly from constraints, dithering | Leave: barebones layout where richer structure helps
- [gwern.net](https://gwern.net) (_long-form reading_) — Borrow: readability, information density, sidenotes, thorough metadata | Leave: plain academic look without visual edge
- [Asterisk Magazine](https://asteriskmag.com) (_surface balance_) — Borrow: balance between minimal reading surface and intentional design | Leave: exact house styling
- [Teenage Engineering](https://teenage.engineering) (_tactile UI_) — Borrow: playful precision, hardware-like pressable controls | Leave: e-commerce showcase patterns
- [Animal Well](https://www.animalwell.net) (_texture / mystery_) — Borrow: pixel grain, glowing colour, secretive mood | Leave: raw game UI transferred literally to apps
- [Return of the Obra Dinn](https://obradinn.com) (_texture / dither_) — Borrow: crisp ordered dithering paired with simulation-leak moments | Leave: pure 1-bit monochrome
- [Queen's Domain](https://store.steampowered.com/app/1799840/Queens_Domain/) (_texture / dither_) — Borrow: coloured low-res dithering with atmosphere | Leave: literal dark-dungeon framing
- [Lenia](https://chakazul.github.io/lenia.html) (_artificial life_) — Borrow: continuous cellular automata and lifelike simulated creatures | Leave: raw science-demo chrome
- [Urbit Sigils](https://urbit.org/blog/creating-sigils) (_identity systems_) — Borrow: deterministic rule-generated marks per identity | Leave: exact sigil aesthetics
- [Risotto Studio](https://risottostudio.com) (_print / texture_) — Borrow: flat inks, warm paper grain, tactile print misregistration | Leave: busy poster maximalism on utility apps
- [Ink & Switch](https://www.inkandswitch.com) (_research warmth_) — Borrow: warm, careful essay typesetting with visible human care | Leave: plainness when a bolder signal fits
- [Tyler Hobbs](https://www.tylerxhobbs.com/) (_generative colour_) — Borrow: warm confident colour palettes on algorithmic organic flow fields | Leave: purely painterly output without tech tension
- [Tim Rodenbröker](https://timrodenbroeker.de) (_creative coding_) — Borrow: algorithmic systems made visible in typography and layout | Leave: poster-only legibility tradeoffs

## Rejected Controls (Avoid) {#rejected}

- [XXIIVV](https://wiki.xxiivv.com/site/home.html) — Too bare, cold, and dark monochrome; esoteric mood needs warmth and tech
- [Robin Sloan](https://www.robinsloan.com) — Stock Substack-like oversized buttons and fields; nothing inventive or strange
- [Summer of Protocols](https://protocol-institute.org/summerofprotocols/) — Too standard; looks like every other rationalist personal site with no edge
- [Long Now Foundation](https://longnow.org) — Neon photorealism undermines math-and-logic mystique
- [Hundred Rabbits](https://100r.ca) — Hand-drawn illustration style does not fit theor.net
- [Girih / Arabesque](https://en.wikipedia.org/wiki/Islamic_geometric_patterns) — Polite symmetric lattice; misses organic chaos intruding on erratic geometry
- [Emma Kunz](https://shop.emma-kunz.com/D/werkkatalog.htm) — Neat geometric symmetry instead of chaotic, evolutionary growth
- [Cosmic Diagrams](https://en.wikipedia.org/wiki/Mysterium_Cosmographicum) — Unscientific mysticism and old-school manuscript aesthetics
