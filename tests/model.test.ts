import { describe, expect, it } from "bun:test";
import { parseRound, parseVotes, ValidationError } from "../brand/lab/src/model";
import { extractPalette } from "../brand/lab/src/palette";
import { summarise } from "../brand/lab/src/report";

const round = parseRound({
  id: "round-01",
  title: "Round 1",
  intro: "Hello",
  refs: [
    {
      id: "a",
      kind: "site",
      title: "A",
      category: "site",
      url: "https://a.example",
      why: "w",
      probe: "p",
    },
    {
      id: "b",
      kind: "images",
      title: "B",
      category: "painting",
      source: "https://b.example",
      images: [{ url: "https://b.example/1.jpg", caption: "one" }],
      why: "w",
      probe: "p",
    },
  ],
});

describe("parseRound", () => {
  it("rejects duplicate ids", () => {
    const raw = { id: "r", title: "t", intro: "", refs: [round.refs[0], round.refs[0]] };
    expect(() => parseRound(raw)).toThrow(ValidationError);
  });

  it("rejects image refs without images", () => {
    const raw = { id: "r", title: "t", intro: "", refs: [{ ...round.refs[1], images: [] }] };
    expect(() => parseRound(raw)).toThrow("non-empty");
  });
});

describe("parseVotes", () => {
  const vote = {
    score: 2,
    aspects: { type: 1, colour: -1 },
    comment: "nice",
    updatedAt: "2026-12-14T00:00:00Z",
  };

  it("accepts a valid payload", () => {
    const votes = parseVotes({ roundId: "round-01", comment: "", refs: { a: vote } }, round);
    expect(votes.refs.a?.aspects).toEqual({ type: 1, colour: -1 });
  });

  it("keeps votes for refs outside the round as orphans", () => {
    const votes = parseVotes(
      { roundId: "round-01", comment: "", refs: { a: vote, zzz: vote } },
      round,
    );
    expect(Object.keys(votes.refs)).toEqual(["a"]);
    expect(votes.orphans?.zzz?.comment).toBe("nice");
  });

  it("restores an orphan whose ref is back in the round", () => {
    const votes = parseVotes(
      { roundId: "round-01", comment: "", refs: {}, orphans: { a: vote } },
      round,
    );
    expect(votes.refs.a?.score).toBe(2);
    expect(votes.orphans).toBeUndefined();
  });

  it("rejects out-of-range scores and unknown aspects", () => {
    expect(() =>
      parseVotes({ roundId: "round-01", comment: "", refs: { a: { ...vote, score: 3 } } }, round),
    ).toThrow("score");
    expect(() =>
      parseVotes(
        { roundId: "round-01", comment: "", refs: { a: { ...vote, aspects: { smell: 1 } } } },
        round,
      ),
    ).toThrow("unknown aspect");
  });

  it("rejects a payload for another round", () => {
    expect(() => parseVotes({ roundId: "round-02", comment: "", refs: {} }, round)).toThrow(
      "roundId",
    );
  });
});

describe("extractPalette", () => {
  it("returns dominant colours by share and merges near-identical ones", () => {
    const pixels: number[] = [];
    for (let i = 0; i < 70; i++) pixels.push(250, 250, 250, 255);
    for (let i = 0; i < 10; i++) pixels.push(245, 247, 251, 255); // near-white, merges
    for (let i = 0; i < 20; i++) pixels.push(20, 60, 30, 255);
    for (let i = 0; i < 50; i++) pixels.push(255, 0, 0, 0); // transparent, ignored

    const palette = extractPalette(pixels);
    expect(palette).toHaveLength(2);
    expect(palette[0]?.share).toBeCloseTo(0.8);
    expect(palette[1]?.hex).toBe("#143c1e");
  });

  it("returns nothing for fully transparent input", () => {
    expect(extractPalette([0, 0, 0, 0])).toEqual([]);
  });
});

describe("summarise", () => {
  it("orders by score and tallies aspects", () => {
    const text = summarise(round, {
      roundId: "round-01",
      comment: "more green",
      refs: {
        a: { score: -1, aspects: { type: -1 }, comment: "", updatedAt: "" },
        b: { score: 2, aspects: { colour: 1, type: 1 }, comment: "this palette", updatedAt: "" },
      },
    });
    expect(text.indexOf("- b:")).toBeLessThan(text.indexOf("- a:"));
    expect(text).toContain("Typography: +1 (b) / -1 (a)");
    expect(text).toContain('"this palette"');
    expect(text).toContain("more green");
  });
});
