import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  COLORS,
  FAMILY_IDS,
  markByName,
  measureScript,
  PICKS,
  PROJECT_IDS,
  PROJECTS,
  PROPOSED,
  renderMarkSvg,
  renderScriptSvg,
  renderSealSvg,
  SEAL,
  sealFit,
  syllables,
  TEXTS,
  TOKENS,
} from "../brand/index";

const ROOT = resolve(import.meta.dir, "..");

describe("@theornet/brand core", () => {
  test("every registered project has a pinned mark, color, and 2-letter code", () => {
    expect(PROJECT_IDS.length).toBeGreaterThanOrEqual(9);
    for (const id of PROJECT_IDS) {
      const p = PROJECTS[id];
      expect(p.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(p.code).toMatch(/^[A-Z]{2}$/);
      expect(PICKS[id]).toBeDefined();
      expect(markByName(id)).toEqual(PICKS[id]);
    }
    expect(FAMILY_IDS).not.toContain("theor");
  });

  test("proposed alternates remain reachable by name", () => {
    for (const key of Object.keys(PROPOSED)) {
      expect(markByName(key)).toBeDefined();
    }
  });

  test("sealFit converges to positive finite radius and valid SVG output for every mark", () => {
    for (const id of PROJECT_IDS) {
      const fit = sealFit(PICKS[id], SEAL.ratio, SEAL.stroke);
      expect(Number.isFinite(fit.radius)).toBe(true);
      expect(fit.radius).toBeGreaterThan(0);

      const markSvg = renderMarkSvg(id);
      expect(markSvg).toContain("<svg");
      expect(markSvg).toContain("currentColor");

      const sealPaper = renderSealSvg(id, { cut: COLORS.paper });
      expect(sealPaper).toContain("<circle");
      expect(sealPaper).toContain(PROJECTS[id].color);

      const sealMask = renderSealSvg(id, { cut: "knockout" });
      expect(sealMask).toContain("<mask");
    }
  });

  test("Frames script renders valid vector SVGs for all canonical phrases", () => {
    for (const phrase of Object.values(TEXTS)) {
      expect(syllables(phrase).length).toBeGreaterThan(0);
      const box = measureScript(phrase, 24);
      expect(box.w).toBeGreaterThan(0);
      expect(box.h).toBeGreaterThan(0);
      const svg = renderScriptSvg(phrase, { size: 24 });
      expect(svg).toContain("<svg");
      expect(svg).toContain("<path");
    }
    // theor's mark "vi" includes a voicing dot circle
    expect(renderScriptSvg("vi", { size: 32 })).toContain("<circle");
  });

  test("generated tokens, SVGs, fonts, and Elyx files exist on disk", () => {
    const requiredFiles = [
      "BRAND.md",
      "elyx.json",
      "tokens/tokens.json",
      "tokens/tokens.css",
      "tokens/tailwind.css",
      "design/tokens/colors.elyx",
      "design/tokens/lengths.elyx",
      "design/components/key.elyx",
      "design/components/tag.elyx",
      "design/components/callout.elyx",
      "design/components/head.elyx",
      "design/components/rail.elyx",
      "design/components/window.elyx",
      "playbook/skills/theor-brand/SKILL.md",
      "assets/fonts/departure-mono-latin-400-normal.woff2",
      "assets/fonts/instrument-sans-latin-400-normal.woff2",
      "assets/fonts/redaction-latin-400-normal.woff2",
      ...PROJECT_IDS.map((id) => `assets/svg/marks/${id}.svg`),
      ...PROJECT_IDS.map((id) => `assets/svg/seals/${id}.svg`),
      ...PROJECT_IDS.map((id) => `assets/svg/seals-knockout/${id}.svg`),
      ...Object.keys(TEXTS).map((key) => `assets/svg/script/${key}.svg`),
    ];
    for (const rel of requiredFiles) {
      expect(existsSync(resolve(ROOT, rel))).toBe(true);
    }
    expect(TOKENS.colors.paper).toBe("#eee9dc");
  });
});
