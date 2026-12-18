// Real copy from theor.net (fetched 2026-12-15), so every direction is judged
// on the same, actual content. Inline HTML is trusted: it is authored here.

export const PERSON = {
  name: "Theo Ryzhenkov",
  handle: "@theor",
  site: "theor.net",
  tagline: "Building and researching to empower good agents of all kinds.",
  greeting: "Hello! I’m Theo Ryzhenkov. This is my digital garden. Welcome!",
} as const;

export const NAV = ["index", "projects", "blog", "notes", "knowledge", "links"] as const;

export const WHO: readonly string[] = [
  "have been a founding member of the technical team at <a href='#'>Palisade</a>",
  "built <a href='#'>Posthaste</a>, Cue, <a href='#'>Blank</a>, this website",
  "practiced theatre and dance professionally",
  "created a large TTRPG community in Tbilisi and helped organise a thematic festival",
  "published at NeurIPS with <a href='#'>“Noise Injection Reveals Hidden Capabilities of Sandbagging Language Models”</a>",
];

export interface Entry {
  title: string;
  description: string;
  meta: string[];
}

export const WRITING: readonly Entry[] = [
  {
    title: "AI-aware Software Design",
    description:
      "What changes for software once every user has a mediocre, tireless coder in their pocket.",
    meta: ["blog", "updated 2026-06-25"],
  },
  {
    title: "Agents & Classic Rock",
    description: "Short note on my music taste in the era of coding agents.",
    meta: ["blog", "rough", "updated 2026-06-20"],
  },
  {
    title: "Infinite Diffusion Explainer",
    description: "",
    meta: ["blog"],
  },
];

export const PROJECTS: readonly Entry[] = [
  {
    title: "Posthaste",
    description: "A modern, fast & powerful OSS email workstation.",
    meta: ["2026-05-09"],
  },
  {
    title: "SPECial",
    description: "A specification standard for the AI era.",
    meta: ["2026-05-09"],
  },
  { title: "Blank", description: "A browser extension for calmer browsing.", meta: ["2026-05-09"] },
];

export const NOTE = {
  quote:
    "“Of course, it would be irresponsible to go straight from these rat results to trials in humans, by which I mean you can buy it for $26.99 on Amazon.”",
  body: "Sometimes reading Scott is like reading the best pieces from The Hitchhiker’s Guide to the Galaxy.",
  meta: ["#theor_note"],
} as const;

export const ELSEWHERE: ReadonlyArray<readonly [string, string]> = [
  ["GitHub", "theoryzhenkov"],
  ["Fediverse", "@theor@theor.net"],
  ["Bluesky", "theor.net"],
  ["Book a call", "schedule.theor.net"],
];

export const ARTICLE = {
  title: "AI-aware Software Design",
  dek: "What mail, and software in general, should look like once every user has a pocket “computer guy”.",
  meta: [
    ["kind", "blog note"],
    ["updated", "2026-06-25"],
    ["part of", "Blog"],
    ["reading", "6 min"],
  ],
  toc: [
    "1. Users have a mediocre, tireless coder",
    "1.1. Make your application text-editable",
    "1.2. Provide a localhost-exposed API",
    "1.3. Make your software modular",
  ],
} as const;

/** Body blocks of the article, in order. `figure` marks where the direction's living figure goes. */
export type Block =
  | { t: "p"; html: string }
  | { t: "h2" | "h3"; text: string }
  | { t: "callout"; label: string; tone: "info" | "danger" | "example"; html: string }
  | { t: "sidenote"; html: string }
  | { t: "figure" }
  | { t: "rule" };

export const BODY: readonly Block[] = [
  {
    t: "p",
    html: "<em>Preface:</em> I’ve been building <a href='#'>Posthaste</a> since March. It’s a modern, smart, fast mail workstation blah-blah-blah: check it out. It is my first big application since LLM dawn. Along the way I’ve rethought what mail should look like in an era of AI agents. Yes, this blog post will coincidentally advertise Posthaste further.",
  },
  {
    t: "p",
    html: "LLMs equip everyone with a pocket “computer guy”. It would be naive to think this doesn’t change things for software developers. I haven’t seen anyone make a convincing argument for what exactly this means; I haven’t seen, embarrassingly, many apps adopting a new paradigm either. Hopefully this blog post helps the situation a bit.",
  },
  { t: "figure" },
  { t: "h2", text: "1. Users have a mediocre, tireless coder" },
  { t: "h3", text: "1.1. Make your application text-editable" },
  {
    t: "p",
    html: "Put everything in a <code>.toml</code>, <code>.json</code>, <code>.md</code> or other plain text format. This will make it easier for users to debug and reconfigure your app, and you can expose arbitrary technical knobs without sacrificing usability. It doesn’t really matter if your schema will wind up complex, but make sure to provide documentation.",
  },
  {
    t: "sidenote",
    html: "Though not designed with LLMs in mind, <code>git</code>, <code>notmuch</code>, Maildir and Tailscale are good implementations of this pattern. It is not a coincidence that these are mostly developer tools.",
  },
  {
    t: "p",
    html: "Put files in a predictable place to save your users some tokens. Don’t confuse the agents, and don’t create situations susceptible to hallucination. Put links to where each section of your config, registry and state is documented.",
  },
  {
    t: "callout",
    label: "Info",
    tone: "info",
    html: "Posthaste puts the account registry in a <code>.toml</code> file, instead of using a more convenient SQLite. It points agents to documentation at <a href='#'>theoryzhenkov.github.io/posthaste</a>.",
  },
  { t: "h3", text: "1.2. Provide a localhost-exposed API" },
  {
    t: "p",
    html: "How cool would it be to auto-add a “zero inbox” event to your calendar when your inbound mail overflows a limit? Or display important mail on your TV? Or trigger an agent to do something on your VM when a mail with a specific tag arrives?",
  },
  {
    t: "p",
    html: "If I have my whole API stream on localhost, you can subscribe to listen to arbitrary events, fetch data by trigger, and so forth. You wouldn’t bother, but now it is mostly your agent that has to debug and read my API. Cool!",
  },
  {
    t: "callout",
    label: "Danger",
    tone: "danger",
    html: "Just don’t forget to require authentication, and enable same origin by default, otherwise any website from your browser will be able to interact with your app with privileged rights.",
  },
  { t: "rule" },
  { t: "h3", text: "1.3. Make your software modular" },
  {
    t: "p",
    html: "Modularity always sounded nice. Now, since more users can exploit it, and it is cheaper for you, it is also worth it. Posthaste splits in three: a backend (talks to providers, holds canonical data), a runtime (holds client state), and a client (renders). They only ever talk over an abstract transport, which can be HTTP, WebSocket, loopback, whatever.",
  },
  {
    t: "p",
    html: "This is how LSPs already work. The design goal is precisely the same: the language server is transport-agnostic — it adheres to the protocol and does not know about the transport layer; a separate launcher component is what’s aware of the communication channel.",
  },
];

/** Names in the glyph family shown on the identity sheet. */
export const FAMILY = ["theor", "home", "schedule", "graph", "cue", "posthaste", "call"] as const;
