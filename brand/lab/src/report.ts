// Prints a compact plain-text summary of a round's votes, for reviewing between rounds.
//
// Usage: bun run src/report.ts <roundId>

import {
  ASPECT_LABELS,
  ASPECTS,
  hasFeedback,
  type RoundDefinition,
  type RoundVotes,
  SCORE_LABELS,
} from "./model";
import { Store } from "./store";

export function summarise(round: RoundDefinition, votes: RoundVotes): string {
  const lines: string[] = [`# ${round.title}`];

  const rated = round.refs.filter((r) => hasFeedback(votes.refs[r.id]));
  lines.push(`${rated.length} of ${round.refs.length} references have feedback.`, "");

  const ordered = [...round.refs].sort(
    (a, b) => (votes.refs[b.id]?.score ?? -99) - (votes.refs[a.id]?.score ?? -99),
  );
  for (const ref of ordered) {
    const vote = votes.refs[ref.id];
    if (!vote || !hasFeedback(vote)) {
      lines.push(`- ${ref.id}: (no feedback)`);
      continue;
    }
    const score =
      vote.score === null
        ? "unscored"
        : `${vote.score > 0 ? "+" : ""}${vote.score} ${SCORE_LABELS[`${vote.score}`]}`;
    const aspects = ASPECTS.filter((a) => vote.aspects[a] !== undefined)
      .map((a) => `${vote.aspects[a] === 1 ? "+" : "-"}${a}`)
      .join(" ");
    lines.push(`- ${ref.id}: ${score}${aspects ? ` [${aspects}]` : ""}`);
    if (vote.comment.trim()) lines.push(`    "${vote.comment.trim()}"`);
  }

  lines.push("", "## Aspect tallies (likes / dislikes, with the refs)");
  for (const aspect of ASPECTS) {
    const liked = round.refs
      .filter((r) => votes.refs[r.id]?.aspects[aspect] === 1)
      .map((r) => r.id);
    const disliked = round.refs
      .filter((r) => votes.refs[r.id]?.aspects[aspect] === -1)
      .map((r) => r.id);
    if (liked.length + disliked.length === 0) continue;
    lines.push(
      `- ${ASPECT_LABELS[aspect]}: +${liked.length} (${liked.join(", ")}) / -${disliked.length} (${disliked.join(", ")})`,
    );
  }

  if (votes.comment.trim()) lines.push("", "## Round comment", votes.comment.trim());
  const orphans = Object.keys(votes.orphans ?? {});
  if (orphans.length > 0)
    lines.push("", `(Orphaned votes for removed refs: ${orphans.join(", ")})`);
  return lines.join("\n");
}

if (import.meta.main) {
  const roundId = Bun.argv[2];
  if (!roundId) {
    console.error("usage: bun run src/report.ts <roundId>");
    process.exit(2);
  }
  const store = new Store();
  const round = await store.loadRound(roundId);
  console.log(summarise(round, await store.loadVotes(round)));
}
