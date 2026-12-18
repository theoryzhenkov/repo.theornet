// Types for lojban.js, for the tests.
export interface Seg {
  a: [number, number];
  b: [number, number];
  arc: boolean;
  flip: boolean;
}
export interface Glyph {
  segs: Seg[];
  dot: [number, number] | null;
}
export interface Syllable {
  consonant: string;
  vowel: string;
}
export const VOWELS: string[];
export const TEXTS: Record<string, string>;
export function syllables(text: string): Syllable[][];
