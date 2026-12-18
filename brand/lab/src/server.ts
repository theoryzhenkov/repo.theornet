// Local dashboard for reviewing and voting on reference rounds.
//
// Usage: bun run src/server.ts   (PORT defaults to 4477)

import { normalize, relative, resolve } from "node:path";
import type { CaptureMeta, Reference } from "./model";
import { parseVotes, ValidationError } from "./model";
import { isDirection, isPage, renderSketch } from "./sketches/render";
import { Store } from "./store";
import dashboard from "./ui/index.html";

export interface RoundPayload {
  id: string;
  title: string;
  intro: string;
  refs: Array<Reference & { meta: CaptureMeta | null }>;
}

const REPO_ROOT = resolve(import.meta.dir, "../../..");
const SKETCH_ASSETS = resolve(REPO_ROOT, "brand/lab/sketches");
const FONT_PACKAGES = resolve(REPO_ROOT, "node_modules/@fontsource");

/** Percent-decodes a URL path, or returns null when the encoding is malformed. */
function safeDecode(encoded: string): string | null {
  try {
    return decodeURIComponent(encoded);
  } catch {
    return null;
  }
}

/** Serves a file from under `base`, refusing paths that escape it. */
async function serveUnder(base: string, subpath: string): Promise<Response> {
  if (subpath.includes("\0")) return new Response("bad path", { status: 400 });
  const path = normalize(`${base}/${subpath}`);
  if (relative(base, path).startsWith("..")) return new Response("forbidden", { status: 403 });
  const blob = Bun.file(path);
  if (!(await blob.exists())) return new Response("not found", { status: 404 });
  return new Response(blob, { headers: { "Cache-Control": "no-cache" } });
}

export function createServer(store: Store, port: number) {
  async function roundPayload(roundId: string): Promise<RoundPayload> {
    const round = await store.loadRound(roundId);
    const refs = await Promise.all(
      round.refs.map(async (ref) => ({ ...ref, meta: await store.loadMeta(roundId, ref.id) })),
    );
    return { id: round.id, title: round.title, intro: round.intro, refs };
  }

  async function knownRound(roundId: string): Promise<boolean> {
    return (await store.listRounds()).includes(roundId);
  }

  return Bun.serve({
    port,
    hostname: "127.0.0.1",
    development: true,
    routes: {
      "/": dashboard,
      "/api/rounds": async () => Response.json(await store.listRounds()),
      "/api/rounds/:id": async (req) => {
        if (!(await knownRound(req.params.id)))
          return new Response("unknown round", { status: 404 });
        return Response.json(await roundPayload(req.params.id));
      },
      "/api/rounds/:id/votes": {
        GET: async (req) => {
          if (!(await knownRound(req.params.id)))
            return new Response("unknown round", { status: 404 });
          return Response.json(await store.loadVotes(await store.loadRound(req.params.id)));
        },
        PUT: async (req) => {
          if (!(await knownRound(req.params.id)))
            return new Response("unknown round", { status: 404 });
          const round = await store.loadRound(req.params.id);
          try {
            const votes = parseVotes(await req.json(), round);
            await store.saveVotes(votes);
            return Response.json({ ok: true });
          } catch (error) {
            if (error instanceof ValidationError || error instanceof SyntaxError) {
              return new Response(error.message, { status: 400 });
            }
            throw error;
          }
        },
      },
      // Direction sketches: our own design proposals, rendered from shared content.
      "/sketch/:dir/:page": (req) => {
        const { dir, page } = req.params;
        if (!isDirection(dir) || !isPage(page)) return new Response("not found", { status: 404 });
        const html = renderSketch(dir, page);
        if (html === null) return new Response("not found", { status: 404 });
        return new Response(html, {
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
        });
      },
      "/sketch-assets/*": (req) => {
        const subpath = safeDecode(new URL(req.url).pathname.slice("/sketch-assets/".length));
        if (subpath === null) return new Response("bad path", { status: 400 });
        return serveUnder(SKETCH_ASSETS, subpath);
      },
      "/favicon.ico": () => new Response(null, { status: 204 }),
      "/sketch-fonts/:pkg/:file": (req) =>
        serveUnder(FONT_PACKAGES, `${req.params.pkg}/files/${req.params.file}`),
      "/media/:round/:ref/:file": async (req) => {
        const { round, ref, file } = req.params;
        if (!(await knownRound(round))) return new Response("unknown round", { status: 404 });
        const base = store.mediaDir(round);
        const path = normalize(`${base}/${ref}/${file}`);
        // Reject anything that escapes the round's media directory.
        if (relative(base, path).startsWith(".."))
          return new Response("forbidden", { status: 403 });
        const blob = Bun.file(path);
        if (!(await blob.exists())) return new Response("not found", { status: 404 });
        return new Response(blob, { headers: { "Cache-Control": "max-age=3600" } });
      },
    },
  });
}

if (import.meta.main) {
  const store = new Store();
  const server = createServer(store, Number(process.env.PORT ?? 4477));
  console.log(`brand lab: ${server.url}  (data: ${store.dataDir})`);
}
