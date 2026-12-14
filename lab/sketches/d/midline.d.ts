// Types for midline.js, for the tests.
import type { Seg, Syllable } from "./lojban.js";

export interface MidGlyph {
  strokes: Seg[][];
  dot: [number, number] | null;
}
export interface Placed {
  glyph: MidGlyph;
  x: number;
}
export const VOICED: Record<string, string>;
export interface MidAlphabet {
  name: string;
  idea: string;
  letters: Record<string, { strokes: Seg[][]; dot: [number, number] | null }>;
  vowels: Record<string, Seg[][]>;
}
export const ALPHABETS: Record<string, MidAlphabet>;
export const SET_NAMES: string[];
export const DEFAULT_SET: string;
export const DOT_ROOM: number;
export function controls(s: Seg): [[number, number], [number, number]];
export function pointOn(s: Seg, t: number): [number, number];
export const DOT_RADIUS: number;
export const WEIGHT: number;
export const GAP: number;
export const OVERRUN: number;
export const DEPTH: number;
export const SPACE: number;
export const LEAD: number;
export function measure(text: string, size: number, set?: string): { w: number; h: number };
export function syllableGlyph(consonant: string, vowel: string, set?: string): MidGlyph;
export function extent(g: MidGlyph): [number, number];
export function layout(
  word: Syllable[],
  set?: string,
): {
  placed: Placed[];
  start: number;
  end: number;
  width: number;
};
export function write(
  ctx: CanvasRenderingContext2D,
  text: string,
  w: number,
  h: number,
  opts?: { color?: string; size?: number; fill?: boolean; set?: string },
): void;
