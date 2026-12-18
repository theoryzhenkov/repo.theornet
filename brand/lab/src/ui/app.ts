import {
  ASPECT_LABELS,
  ASPECTS,
  type Aspect,
  hasFeedback,
  type RefVote,
  type RoundVotes,
  SCORE_LABELS,
  SCORES,
  type Score,
} from "../model";
import type { RoundPayload } from "../server";

type Ref = RoundPayload["refs"][number];

const $ = <T extends HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
};

type Child = Node | string | null | undefined | false;

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, string | boolean | ((e: Event) => void)> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "function") el.addEventListener(key.replace(/^on/, ""), value);
    else if (value === true) el.setAttribute(key, "");
    else if (value !== false) el.setAttribute(key, value);
  }
  for (const child of children) if (child) el.append(child);
  return el;
}

/** Paragraphs separated by blank lines, **bold** and `code`. Text is escaped via DOM nodes. */
function richText(text: string): HTMLElement[] {
  return text.split(/\n{2,}/).map((para) => {
    const p = h("p");
    for (const part of para.split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
      if (part.startsWith("**")) p.append(h("strong", {}, part.slice(2, -2)));
      else if (part.startsWith("`")) p.append(h("code", {}, part.slice(1, -1)));
      else p.append(part);
    }
    return p;
  });
}

// ---- state -----------------------------------------------------------------

let round: RoundPayload | null = null;
let votes: RoundVotes | null = null;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function voteFor(refId: string): RefVote {
  if (!votes) throw new Error("votes not loaded");
  votes.refs[refId] ??= {
    score: null,
    aspects: {},
    comment: "",
    updatedAt: new Date().toISOString(),
  };
  return votes.refs[refId];
}

function isVoted(refId: string): boolean {
  return hasFeedback(votes?.refs[refId]);
}

function touch(refId: string): void {
  voteFor(refId).updatedAt = new Date().toISOString();
  scheduleSave();
  updateProgress();
}

// Saving: edits mark the votes dirty; a debounced flush sends one PUT at a time.
// Each PUT carries the votes object it snapshotted, so a round switch can't
// send one round's votes to another round's URL.
let dirty = false;
let inFlight: Promise<void> | null = null;

function scheduleSave(): void {
  dirty = true;
  $("#save-status").textContent = "Unsaved…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => void flush(), 400);
}

function putVotes(snapshot: RoundVotes, keepalive = false): Promise<Response> {
  return fetch(`/api/rounds/${snapshot.roundId}/votes`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(snapshot),
    keepalive,
  }).catch((error: unknown) => new Response(String(error), { status: 599 }));
}

async function flush(): Promise<void> {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  while (inFlight) await inFlight;
  if (!dirty || !votes) return;
  dirty = false;
  const snapshot = votes;
  const status = $("#save-status");
  inFlight = (async () => {
    const response = await putVotes(snapshot);
    if (response.ok) {
      if (!dirty) status.textContent = `Saved ${new Date().toLocaleTimeString()}`;
      status.classList.remove("error");
    } else {
      if (snapshot === votes) dirty = true;
      status.textContent = `Save failed: ${await response.text()}`;
      status.classList.add("error");
    }
  })();
  try {
    await inFlight;
  } finally {
    inFlight = null;
  }
}

function updateProgress(): void {
  if (!round) return;
  const done = round.refs.filter((r) => isVoted(r.id)).length;
  $("#progress").textContent = `${done} / ${round.refs.length} voted`;
  for (const card of document.querySelectorAll<HTMLElement>(".card")) {
    card.classList.toggle("voted", isVoted(card.dataset.ref ?? ""));
  }
}

/** Applied only when the toggle changes or a round loads, so cards don't vanish mid-vote. */
function applyHideVoted(): void {
  const hide = $<HTMLInputElement>("#hide-voted").checked;
  for (const card of document.querySelectorAll<HTMLElement>(".card")) {
    card.hidden = hide && isVoted(card.dataset.ref ?? "");
  }
}

// ---- lightbox ----------------------------------------------------------------

function openLightbox(src: string): void {
  const box = $("#lightbox");
  const img = box.querySelector("img");
  if (!img) return;
  img.src = src;
  box.hidden = false;
  box.querySelector(".lightbox-scroll")?.scrollTo(0, 0);
}

function closeLightbox(): void {
  $("#lightbox").hidden = true;
}

// ---- cards -----------------------------------------------------------------

function mediaUrl(ref: Ref, file: string): string {
  return `/media/${round?.id}/${ref.id}/${file}`;
}

function siteMedia(ref: Ref): HTMLElement {
  const shots = ref.meta?.shots ?? {};
  const views: Array<[string, string | undefined, string | undefined]> = [
    ["Desktop", shots.desktop, shots.desktopFull ?? shots.desktop],
    ["Mobile", shots.mobile, shots.mobile],
    ["Full page", shots.desktopFull, shots.desktopFull],
  ];
  const available = views.filter(([, preview]) => preview);
  const frame = h("div", { class: "frame" });
  const tabs = h("div", { class: "tabs" });

  const show = (index: number) => {
    const view = available[index];
    if (!view) return;
    const [label, preview, full] = view;
    frame.className = `frame ${label === "Mobile" ? "frame-mobile" : ""} ${label === "Full page" ? "frame-full" : ""}`;
    frame.replaceChildren(
      h("img", {
        src: mediaUrl(ref, preview ?? ""),
        alt: `${ref.title}, ${label.toLowerCase()}`,
        loading: "lazy",
        onclick: () => openLightbox(mediaUrl(ref, full ?? preview ?? "")),
      }),
    );
    tabs.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("active", i === index);
    });
  };

  available.forEach(([label], index) => {
    tabs.append(h("button", { type: "button", onclick: () => show(index) }, label));
  });
  if (available.length === 0)
    frame.append(h("div", { class: "frame-empty" }, ref.meta?.error ?? "Not captured yet"));
  show(0);
  return h("div", { class: "media" }, frame, available.length > 1 && tabs);
}

function imageMedia(ref: Ref): HTMLElement {
  if (ref.kind !== "images") throw new Error("not an image reference");
  const files = ref.meta?.shots.images ?? [];
  const frame = h("div", { class: "frame frame-art" });
  const caption = h("div", { class: "caption muted" });
  const thumbs = h("div", { class: "thumbs" });

  const show = (index: number) => {
    const file = files[index];
    if (!file) return;
    frame.replaceChildren(
      h("img", {
        src: mediaUrl(ref, file),
        alt: ref.images[index]?.caption ?? ref.title,
        onclick: () => openLightbox(mediaUrl(ref, file)),
      }),
    );
    caption.textContent = ref.images[index]?.caption ?? "";
    thumbs.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("active", i === index);
    });
  };

  files.forEach((file, index) => {
    thumbs.append(
      h(
        "button",
        { type: "button", onclick: () => show(index) },
        h("img", { src: mediaUrl(ref, file), alt: "" }),
      ),
    );
  });
  if (files.length === 0)
    frame.append(h("div", { class: "frame-empty" }, ref.meta?.error ?? "Not captured yet"));
  show(0);
  return h("div", { class: "media" }, frame, caption, files.length > 1 && thumbs);
}

function traits(ref: Ref): HTMLElement {
  const palette = ref.meta?.palette ?? [];
  const fonts = ref.meta?.fonts ?? [];
  return h(
    "div",
    { class: "traits" },
    palette.length > 0 &&
      h(
        "div",
        { class: "palette" },
        ...palette.map((c) =>
          h("span", {
            class: "swatch",
            style: `background:${c.hex};flex-grow:${Math.max(c.share, 0.04)}`,
            title: `${c.hex} · ${Math.round(c.share * 100)}%`,
          }),
        ),
      ),
    fonts.length > 0 && h("div", { class: "fonts muted" }, `Fonts: ${fonts.join(" · ")}`),
  );
}

function voteControls(ref: Ref): HTMLElement {
  const vote = votes?.refs[ref.id];

  const scoreRow = h("div", { class: "scores", role: "radiogroup", "aria-label": "Overall" });
  const paintScores = () => {
    scoreRow.querySelectorAll<HTMLButtonElement>("button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.score) === votes?.refs[ref.id]?.score);
    });
  };
  for (const score of SCORES) {
    const button = h(
      "button",
      {
        type: "button",
        class: `score score-${score}`,
        onclick: () => {
          const v = voteFor(ref.id);
          v.score = v.score === score ? null : (score as Score);
          paintScores();
          touch(ref.id);
        },
      },
      SCORE_LABELS[`${score}`],
    );
    button.dataset.score = String(score);
    scoreRow.append(button);
  }
  paintScores();

  const aspectRow = h("div", { class: "aspects" });
  const paintAspect = (button: HTMLButtonElement, aspect: Aspect) => {
    const verdict = votes?.refs[ref.id]?.aspects[aspect];
    button.classList.toggle("like", verdict === 1);
    button.classList.toggle("dislike", verdict === -1);
    const mark = verdict === 1 ? "+ " : verdict === -1 ? "− " : "";
    button.textContent = `${mark}${ASPECT_LABELS[aspect]}`;
  };
  for (const aspect of ASPECTS) {
    const button: HTMLButtonElement = h("button", {
      type: "button",
      class: "aspect",
      title: "Click: like · again: dislike · again: clear",
      onclick: () => {
        const v = voteFor(ref.id);
        const current = v.aspects[aspect];
        if (current === undefined) v.aspects[aspect] = 1;
        else if (current === 1) v.aspects[aspect] = -1;
        else delete v.aspects[aspect];
        paintAspect(button, aspect);
        touch(ref.id);
      },
    });
    paintAspect(button, aspect);
    aspectRow.append(button);
  }

  const comment = h("textarea", { rows: "2", placeholder: "What specifically? (optional)" });
  comment.value = vote?.comment ?? "";
  comment.addEventListener("input", () => {
    voteFor(ref.id).comment = comment.value;
    touch(ref.id);
  });

  return h("div", { class: "vote" }, scoreRow, aspectRow, comment);
}

function card(ref: Ref, index: number): HTMLElement {
  const link = ref.kind === "site" ? ref.url : ref.source;
  const el = h(
    "article",
    { class: "card" },
    ref.kind === "site" ? siteMedia(ref) : imageMedia(ref),
    h(
      "div",
      { class: "body" },
      h(
        "div",
        { class: "title-row" },
        h("span", { class: "index muted" }, String(index + 1).padStart(2, "0")),
        h(
          "h3",
          {},
          h("a", { href: link, target: "_blank", rel: "noopener noreferrer" }, ref.title, " ↗"),
        ),
        h("span", { class: "category" }, ref.category),
      ),
      h("p", { class: "why" }, ref.why),
      h("p", { class: "probe" }, h("strong", {}, "Testing: "), ref.probe),
      traits(ref),
      voteControls(ref),
    ),
  );
  el.dataset.ref = ref.id;
  return el;
}

// ---- loading ---------------------------------------------------------------

let loadSeq = 0;

async function loadRound(roundId: string): Promise<void> {
  const seq = ++loadSeq;
  await flush();
  const [roundRes, votesRes] = await Promise.all([
    fetch(`/api/rounds/${roundId}`),
    fetch(`/api/rounds/${roundId}/votes`),
  ]);
  if (!roundRes.ok || !votesRes.ok) {
    const failed = roundRes.ok ? votesRes : roundRes;
    $("#cards").replaceChildren(
      h("p", { class: "error" }, `Could not load ${roundId}: ${await failed.text()}`),
    );
    return;
  }
  const nextRound = (await roundRes.json()) as RoundPayload;
  const nextVotes = (await votesRes.json()) as RoundVotes;
  if (seq !== loadSeq) return; // a newer load started meanwhile
  round = nextRound;
  votes = nextVotes;

  document.title = `${round.title} · Brand lab`;
  $("#intro").replaceChildren(h("h1", {}, round.title), ...richText(round.intro));
  $("#cards").replaceChildren(...round.refs.map(card));
  const roundComment = $<HTMLTextAreaElement>("#round-comment");
  roundComment.value = votes.comment;
  $("#save-status").textContent = "";
  updateProgress();
  applyHideVoted();
}

async function init(): Promise<void> {
  const rounds = (await (await fetch("/api/rounds")).json()) as string[];
  const select = $<HTMLSelectElement>("#round-select");
  select.replaceChildren(...rounds.map((id) => h("option", { value: id }, id)));
  const fromHash = location.hash.slice(1);
  const initial = rounds.includes(fromHash) ? fromHash : rounds.at(-1);
  if (!initial) {
    $("#cards").replaceChildren(h("p", {}, "No rounds yet."));
    return;
  }
  select.value = initial;
  select.addEventListener("change", () => {
    location.hash = select.value;
    void loadRound(select.value);
  });

  $<HTMLTextAreaElement>("#round-comment").addEventListener("input", (e) => {
    if (!votes) return;
    votes.comment = (e.target as HTMLTextAreaElement).value;
    scheduleSave();
  });
  $("#hide-voted").addEventListener("change", applyHideVoted);
  $("#lightbox").addEventListener("click", (e) => {
    if ((e.target as HTMLElement).tagName !== "IMG") closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
  // An async flush would be cancelled on unload; a keepalive request survives it.
  window.addEventListener("beforeunload", () => {
    if (dirty && votes) void putVotes(votes, true);
  });

  await loadRound(initial);
}

void init();
