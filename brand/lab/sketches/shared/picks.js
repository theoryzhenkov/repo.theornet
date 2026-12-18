// The marks Theo picked, pinned by value. They were chosen in the round 7 mark
// lab as numbered variants; storing the glyphs themselves means later changes
// to the search or the variant ranking cannot swap a chosen mark for another.
// Each segment is [ax, ay, bx, by, shape] on the 3 x 3 lattice.

const glyph = (segs, dot) => ({
  segs: segs.map(([ax, ay, bx, by, shape]) => ({
    a: [ax, ay],
    b: [bx, by],
    arc: shape !== "line",
    flip: shape === "arcFlip",
  })),
  dot,
});

/** theor: θ@ hook v5. Projects: their round 7 picks; posthaste and graph take a proposal below. */
export const PICKS = {
  theor: glyph(
    [
      [1, 0, 0, 1, "arcFlip"],
      [0, 1, 2, 1, "line"],
      [2, 1, 1, 2, "arc"],
    ],
    // On the rim, in the hook's open top-right quarter, so the circle the arcs
    // lie on is what sits on the disc, not the dot. Off the lattice.
    [1 + Math.SQRT1_2, 1 - Math.SQRT1_2],
  ),
  schedule: glyph(
    [
      [1, 0, 0, 1, "arcFlip"],
      [1, 2, 2, 1, "arcFlip"],
      [2, 1, 1, 0, "arc"],
      [1, 0, 1, 1, "line"],
      [1, 1, 2, 1, "line"],
    ],
    // In the gap on the rim, where the missing quarter is, so the ring is
    // centred on the disc and the dot is not an outlier. Off the lattice.
    [1 - Math.SQRT1_2, 1 + Math.SQRT1_2],
  ),
  special: glyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 2, 2, 1, "line"],
      [1, 0, 0, 0, "line"],
    ],
    null,
  ),
  call: glyph(
    [
      [2, 0, 0, 0, "line"],
      [0, 0, 0, 2, "line"],
      [0, 2, 1, 1, "arcFlip"],
      [2, 1, 2, 0, "line"],
    ],
    [2, 2],
  ),
  cue: glyph(
    [
      [1, 0, 2, 1, "arc"],
      [2, 1, 1, 2, "arcFlip"],
      [1, 2, 0, 1, "arc"],
    ],
    null,
  ),
  home: glyph(
    [
      [0, 2, 2, 2, "line"],
      [2, 1, 1, 0, "line"],
      [1, 0, 0, 1, "line"],
    ],
    null,
  ),
  blank: glyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 2, 2, 0, "line"],
      [2, 0, 0, 0, "line"],
    ],
    null,
  ),
};

/**
 * Proposals for the two projects where nothing in round 7 worked, drawn by
 * hand to the pattern Theo spotted in call and special: an open frame of
 * straight bars, plus one arc or one dot. No diagonals: a diagonal leaving a
 * bar meets it at 45° and the two merge into a wedge at small sizes. An arc
 * leaves a bar at a right angle, as call's does. Not picked yet.
 */
export const PROPOSED = {
  // An envelope open on the right, its flap curling in from the top corner.
  "posthaste:1": glyph(
    [
      [2, 0, 0, 0, "line"],
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 0, 1, 1, "arc"],
    ],
    null,
  ),
  // A slot and a letter: the frame open on the right, a dot leaving it.
  "posthaste:2": glyph(
    [
      [2, 0, 0, 0, "line"],
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
    ],
    [2, 1],
  ),
  // An open-topped envelope, its flap curling down from the left.
  "posthaste:3": glyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [2, 2, 2, 0, "line"],
      [0, 0, 1, 1, "arcFlip"],
    ],
    null,
  ),
  // A chart: axes, a curve rising off the baseline, a point.
  "graph:1": glyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 2, 2, 2, "line"],
      [1, 2, 2, 1, "arc"],
    ],
    [2, 0],
  ),
  // Two pages joined by a link: an open frame, an arc out, a node.
  "graph:2": glyph(
    [
      [0, 0, 2, 0, "line"],
      [2, 0, 2, 2, "line"],
      [0, 0, 1, 1, "arc"],
    ],
    [0, 2],
  ),
  // A site tree: a trunk with two indented branches and a leaf.
  "graph:3": glyph(
    [
      [0, 0, 0, 2, "line"],
      [0, 1, 1, 1, "line"],
      [0, 2, 1, 2, "line"],
    ],
    [2, 1],
  ),
};

PICKS.posthaste = PROPOSED["posthaste:1"];
PICKS.graph = PROPOSED["graph:1"];

/** Any mark by name: a pick ("call") or a proposal ("graph:2"). */
export const markByName = (name) => PICKS[name] ?? PROPOSED[name];
