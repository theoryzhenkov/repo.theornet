// Shared data model for reference rounds, captured metadata and votes.

export const ASPECTS = ["type", "colour", "layout", "mood", "imagery", "detail"] as const;
export type Aspect = (typeof ASPECTS)[number];

export const ASPECT_LABELS: Record<Aspect, string> = {
  type: "Typography",
  colour: "Colour",
  layout: "Layout",
  mood: "Mood",
  imagery: "Imagery",
  detail: "Details",
};

export const SCORES = [-2, -1, 0, 1, 2] as const;
export type Score = (typeof SCORES)[number];

export const SCORE_LABELS: Record<`${Score}`, string> = {
  "-2": "No way",
  "-1": "Not for me",
  "0": "Neutral",
  "1": "Into it",
  "2": "Yes, this",
};

export type AspectVerdict = 1 | -1;

interface ReferenceBase {
  id: string;
  title: string;
  /** Short label such as "personal site", "painting", "game". */
  category: string;
  /** Why this reference is in the batch. */
  why: string;
  /** The question the reference is meant to answer about Theo's taste. */
  probe: string;
}

export interface SiteReference extends ReferenceBase {
  kind: "site";
  url: string;
}

export interface ImageSource {
  url: string;
  caption: string;
}

export interface ImageReference extends ReferenceBase {
  kind: "images";
  /** Page describing the work, shown as the card link. */
  source: string;
  images: ImageSource[];
}

export type Reference = SiteReference | ImageReference;

export interface RoundDefinition {
  id: string;
  title: string;
  /** Plain text with blank-line paragraphs and **bold**. */
  intro: string;
  refs: Reference[];
}

export interface PaletteEntry {
  hex: string;
  /** Fraction of sampled pixels, 0..1. */
  share: number;
}

export interface CaptureMeta {
  refId: string;
  capturedAt: string;
  /** Paths relative to the round's media directory. */
  shots: {
    desktop?: string;
    desktopFull?: string;
    mobile?: string;
    images?: string[];
  };
  palette: PaletteEntry[];
  fonts: string[];
  error?: string;
}

export interface RefVote {
  score: Score | null;
  aspects: Partial<Record<Aspect, AspectVerdict>>;
  comment: string;
  updatedAt: string;
}

export interface RoundVotes {
  roundId: string;
  comment: string;
  refs: Record<string, RefVote>;
  /** Votes for refs no longer in the round definition, kept so edits to a round never lose feedback. */
  orphans?: Record<string, RefVote>;
}

/** True when a vote carries any signal: a score, an aspect verdict or a comment. */
export function hasFeedback(vote: RefVote | undefined): boolean {
  return (
    !!vote &&
    (vote.score !== null || Object.keys(vote.aspects).length > 0 || vote.comment.trim() !== "")
  );
}

export class ValidationError extends Error {
  override name = "ValidationError";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(obj: Record<string, unknown>, key: string, where: string): string {
  const value = obj[key];
  if (typeof value !== "string") throw new ValidationError(`${where}.${key} must be a string`);
  return value;
}

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function id(obj: Record<string, unknown>, key: string, where: string): string {
  const value = str(obj, key, where);
  if (!ID_PATTERN.test(value))
    throw new ValidationError(`${where}.${key} must match ${ID_PATTERN}`);
  return value;
}

export function parseRound(raw: unknown): RoundDefinition {
  if (!isRecord(raw)) throw new ValidationError("round must be an object");
  const refsRaw = raw.refs;
  if (!Array.isArray(refsRaw)) throw new ValidationError("round.refs must be an array");

  const refs = refsRaw.map((r, i): Reference => {
    const where = `refs[${i}]`;
    if (!isRecord(r)) throw new ValidationError(`${where} must be an object`);
    const base = {
      id: id(r, "id", where),
      title: str(r, "title", where),
      category: str(r, "category", where),
      why: str(r, "why", where),
      probe: str(r, "probe", where),
    };
    if (r.kind === "site") return { ...base, kind: "site", url: str(r, "url", where) };
    if (r.kind === "images") {
      if (!Array.isArray(r.images) || r.images.length === 0) {
        throw new ValidationError(`${where}.images must be a non-empty array`);
      }
      const images = r.images.map((img, j) => {
        if (!isRecord(img)) throw new ValidationError(`${where}.images[${j}] must be an object`);
        return {
          url: str(img, "url", `${where}.images[${j}]`),
          caption: str(img, "caption", `${where}.images[${j}]`),
        };
      });
      return { ...base, kind: "images", source: str(r, "source", where), images };
    }
    throw new ValidationError(`${where}.kind must be "site" or "images"`);
  });

  const ids = new Set<string>();
  for (const ref of refs) {
    if (ids.has(ref.id)) throw new ValidationError(`duplicate ref id ${ref.id}`);
    ids.add(ref.id);
  }

  return {
    id: id(raw, "id", "round"),
    title: str(raw, "title", "round"),
    intro: str(raw, "intro", "round"),
    refs,
  };
}

function parseRefVote(raw: unknown, where: string): RefVote {
  if (!isRecord(raw)) throw new ValidationError(`${where} must be an object`);

  const score = raw.score;
  if (score !== null && !SCORES.includes(score as Score)) {
    throw new ValidationError(`${where}.score must be null or one of ${SCORES.join(", ")}`);
  }

  const aspectsRaw = raw.aspects ?? {};
  if (!isRecord(aspectsRaw)) throw new ValidationError(`${where}.aspects must be an object`);
  const aspects: Partial<Record<Aspect, AspectVerdict>> = {};
  for (const [key, verdict] of Object.entries(aspectsRaw)) {
    if (!ASPECTS.includes(key as Aspect))
      throw new ValidationError(`${where}.aspects has unknown aspect ${key}`);
    if (verdict !== 1 && verdict !== -1)
      throw new ValidationError(`${where}.aspects.${key} must be 1 or -1`);
    aspects[key as Aspect] = verdict;
  }

  return {
    score: score as Score | null,
    aspects,
    comment: str(raw, "comment", where),
    updatedAt: str(raw, "updatedAt", where),
  };
}

/** Validates a votes payload against the round it belongs to. */
export function parseVotes(raw: unknown, round: RoundDefinition): RoundVotes {
  if (!isRecord(raw)) throw new ValidationError("votes must be an object");
  if (raw.roundId !== round.id) throw new ValidationError(`votes.roundId must be ${round.id}`);
  const refsRaw = raw.refs;
  if (!isRecord(refsRaw)) throw new ValidationError("votes.refs must be an object");

  const orphansRaw = raw.orphans ?? {};
  if (!isRecord(orphansRaw)) throw new ValidationError("votes.orphans must be an object");

  const known = new Set(round.refs.map((r) => r.id));
  const refs: Record<string, RefVote> = {};
  const orphans: Record<string, RefVote> = {};
  for (const [refId, vote] of Object.entries(orphansRaw)) {
    const parsed = parseRefVote(vote, `votes.orphans.${refId}`);
    if (known.has(refId)) refs[refId] = parsed;
    else orphans[refId] = parsed;
  }
  for (const [refId, vote] of Object.entries(refsRaw)) {
    const parsed = parseRefVote(vote, `votes.refs.${refId}`);
    if (known.has(refId)) refs[refId] = parsed;
    else orphans[refId] = parsed;
  }

  const votes: RoundVotes = { roundId: round.id, comment: str(raw, "comment", "votes"), refs };
  if (Object.keys(orphans).length > 0) votes.orphans = orphans;
  return votes;
}

export function emptyVotes(roundId: string): RoundVotes {
  return { roundId, comment: "", refs: {} };
}
