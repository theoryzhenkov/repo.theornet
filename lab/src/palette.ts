// Dominant-colour extraction from raw RGBA pixels.

import type { PaletteEntry } from "./model";

interface Bin {
  count: number;
  r: number;
  g: number;
  b: number;
}

const BITS = 4;
const SHIFT = 8 - BITS;

function distance(a: Bin, b: Bin): number {
  const ca = a.count;
  const cb = b.count;
  return Math.hypot(a.r / ca - b.r / cb, a.g / ca - b.g / cb, a.b / ca - b.b / cb);
}

function toHex(bin: Bin): string {
  const channel = (sum: number) =>
    Math.round(sum / bin.count)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(bin.r)}${channel(bin.g)}${channel(bin.b)}`;
}

/**
 * Buckets pixels into a coarse RGB grid, then greedily merges buckets whose
 * mean colours are within `mergeDistance` of a larger cluster. Returns up to
 * `max` clusters that cover at least `minShare` of the opaque pixels.
 */
export function extractPalette(
  rgba: ArrayLike<number>,
  { max = 6, minShare = 0.01, mergeDistance = 30 } = {},
): PaletteEntry[] {
  const bins = new Map<number, Bin>();
  let total = 0;

  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const r = rgba[i] ?? 0;
    const g = rgba[i + 1] ?? 0;
    const b = rgba[i + 2] ?? 0;
    const a = rgba[i + 3] ?? 0;
    if (a < 128) continue;
    const key = ((r >> SHIFT) << (2 * BITS)) | ((g >> SHIFT) << BITS) | (b >> SHIFT);
    const bin = bins.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bin.count += 1;
    bin.r += r;
    bin.g += g;
    bin.b += b;
    bins.set(key, bin);
    total += 1;
  }

  if (total === 0) return [];

  const clusters: Bin[] = [];
  for (const bin of [...bins.values()].sort((x, y) => y.count - x.count)) {
    const near = clusters.find((c) => distance(c, bin) < mergeDistance);
    if (near) {
      near.count += bin.count;
      near.r += bin.r;
      near.g += bin.g;
      near.b += bin.b;
    } else {
      clusters.push({ ...bin });
    }
  }

  return clusters
    .sort((x, y) => y.count - x.count)
    .map((c) => ({ hex: toHex(c), share: c.count / total }))
    .filter((entry) => entry.share >= minShare)
    .slice(0, max);
}
