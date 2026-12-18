// File-backed storage for rounds, capture metadata and votes.
//
// Layout under the data directory (kept outside the repo, since it holds
// screenshots of other people's work):
//   rounds/<roundId>.json          round definition, authored by hand
//   media/<roundId>/<refId>/...    screenshots, downloaded images, meta.json
//   votes/<roundId>.json           Theo's votes, written by the dashboard

import { mkdir, readdir, rename } from "node:fs/promises";
import { join, resolve } from "node:path";
import {
  type CaptureMeta,
  emptyVotes,
  parseRound,
  parseVotes,
  type RoundDefinition,
  type RoundVotes,
} from "./model";

export const DEFAULT_DATA_DIR = resolve(import.meta.dir, "../../../../brand-research");

export class Store {
  constructor(readonly dataDir: string = process.env.BRAND_DATA ?? DEFAULT_DATA_DIR) {}

  roundPath(roundId: string): string {
    return join(this.dataDir, "rounds", `${roundId}.json`);
  }

  mediaDir(roundId: string, refId?: string): string {
    const dir = join(this.dataDir, "media", roundId);
    return refId === undefined ? dir : join(dir, refId);
  }

  votesPath(roundId: string): string {
    return join(this.dataDir, "votes", `${roundId}.json`);
  }

  async listRounds(): Promise<string[]> {
    const files = await readdir(join(this.dataDir, "rounds")).catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return [];
        throw error;
      },
    );
    return files
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.slice(0, -".json".length))
      .sort();
  }

  async loadRound(roundId: string): Promise<RoundDefinition> {
    const round = parseRound(await Bun.file(this.roundPath(roundId)).json());
    if (round.id !== roundId) throw new Error(`${this.roundPath(roundId)} declares id ${round.id}`);
    return round;
  }

  async loadMeta(roundId: string, refId: string): Promise<CaptureMeta | null> {
    const file = Bun.file(join(this.mediaDir(roundId, refId), "meta.json"));
    if (!(await file.exists())) return null;
    return (await file.json()) as CaptureMeta;
  }

  async saveMeta(roundId: string, meta: CaptureMeta): Promise<void> {
    await writeAtomic(join(this.mediaDir(roundId, meta.refId), "meta.json"), meta);
  }

  async loadVotes(round: RoundDefinition): Promise<RoundVotes> {
    const file = Bun.file(this.votesPath(round.id));
    if (!(await file.exists())) return emptyVotes(round.id);
    return parseVotes(await file.json(), round);
  }

  private writes = new Map<string, Promise<void>>();

  /** Writes are queued per round so concurrent saves land in arrival order. */
  saveVotes(votes: RoundVotes): Promise<void> {
    const previous = this.writes.get(votes.roundId) ?? Promise.resolve();
    const next = previous
      .catch(() => undefined)
      .then(() => writeAtomic(this.votesPath(votes.roundId), votes));
    this.writes.set(votes.roundId, next);
    return next;
  }
}

async function writeAtomic(path: string, data: unknown): Promise<void> {
  await mkdir(join(path, ".."), { recursive: true });
  const tmp = `${path}.${crypto.randomUUID()}.tmp`;
  await Bun.write(tmp, `${JSON.stringify(data, null, 2)}\n`);
  await rename(tmp, path);
}
