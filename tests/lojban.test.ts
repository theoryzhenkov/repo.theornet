import { expect, test } from "bun:test";
import { syllables, TEXTS } from "../brand/lab/sketches/d/lojban.js";

test("the page texts are Lojban the parser accepts", () => {
  for (const text of Object.values(TEXTS)) expect(syllables(text).length).toBeGreaterThan(0);
});

test("a typo is an error, not a silent drop", () => {
  expect(() => syllables("mi zbasu q")).toThrow();
});

test("commas split syllables and pauses split words", () => {
  expect(syllables(".te,os.")).toEqual([
    [
      { consonant: "t", vowel: "e" },
      { consonant: "", vowel: "o" },
      { consonant: "s", vowel: "" },
    ],
  ]);
});
