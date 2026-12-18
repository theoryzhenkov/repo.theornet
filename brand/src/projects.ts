import { PROJECT_COLORS } from "./tokens";

export type ProjectId = keyof typeof PROJECT_COLORS;

export interface ProjectEntry {
  readonly id: ProjectId;
  readonly name: string;
  readonly host: string;
  readonly does: string;
  readonly color: string;
  readonly code: string;
  readonly letter: string;
  readonly sign: string;
  readonly markStatus: "picked" | "proposed";
}

/**
 * Canonical registry of theor.net identity and projects.
 * Each project shares the same 3x3 lattice mark grammar and seal geometry,
 * differentiated by its pinned glyph and accent color.
 */
export const PROJECTS: Readonly<Record<ProjectId, ProjectEntry>> = {
  theor: {
    id: "theor",
    name: "theor",
    host: "theor.net",
    does: "the umbrella identity (reads 'vi' — here)",
    color: PROJECT_COLORS.theor,
    code: "TH",
    letter: "T",
    sign: "hook",
    markStatus: "picked",
  },
  home: {
    id: "home",
    name: "home",
    host: "theor.net",
    does: "personal website",
    color: PROJECT_COLORS.home,
    code: "HM",
    letter: "H",
    sign: "house",
    markStatus: "picked",
  },
  posthaste: {
    id: "posthaste",
    name: "posthaste",
    host: "posthaste.theor.net",
    does: "email workstation",
    color: PROJECT_COLORS.posthaste,
    code: "PH",
    letter: "P",
    sign: "mail",
    markStatus: "proposed",
  },
  schedule: {
    id: "schedule",
    name: "schedule",
    host: "schedule.theor.net",
    does: "book a time to talk",
    color: PROJECT_COLORS.schedule,
    code: "SC",
    letter: "S",
    sign: "clock",
    markStatus: "picked",
  },
  special: {
    id: "special",
    name: "special",
    host: "special.theor.net",
    does: "specification standard",
    color: PROJECT_COLORS.special,
    code: "SP",
    letter: "S",
    sign: "page",
    markStatus: "picked",
  },
  call: {
    id: "call",
    name: "call",
    host: "call.theor.net",
    does: "video calls",
    color: PROJECT_COLORS.call,
    code: "CL",
    letter: "C",
    sign: "bubble",
    markStatus: "picked",
  },
  cue: {
    id: "cue",
    name: "cue",
    host: "cue.theor.net",
    does: "generative art",
    color: PROJECT_COLORS.cue,
    code: "CU",
    letter: "C",
    sign: "sparkle",
    markStatus: "picked",
  },
  graph: {
    id: "graph",
    name: "graph",
    host: "graph.theor.net",
    does: "map of the site's pages",
    color: PROJECT_COLORS.graph,
    code: "GR",
    letter: "G",
    sign: "nodes",
    markStatus: "proposed",
  },
  blank: {
    id: "blank",
    name: "blank",
    host: "blank.theor.net",
    does: "calmer browsing",
    color: PROJECT_COLORS.blank,
    code: "BL",
    letter: "B",
    sign: "frame",
    markStatus: "picked",
  },
  relay: {
    id: "relay",
    name: "relay",
    host: "theor.net/relay",
    does: "multi-agent coordination",
    color: PROJECT_COLORS.relay,
    code: "RL",
    letter: "R",
    sign: "orbit",
    markStatus: "picked",
  },
};

export const PROJECT_IDS = Object.keys(PROJECTS) as ProjectId[];
export const FAMILY_IDS: readonly ProjectId[] = [
  "home",
  "posthaste",
  "schedule",
  "special",
  "call",
  "cue",
  "graph",
  "blank",
  "relay",
];
