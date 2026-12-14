/**
 * Turns GitHub webhooks into a rebuild of the projects index, only when the
 * set of projects changes. Replaces the daily crawl: nothing polls anymore.
 *
 * A GitHub App installed on all of the account's repos sends its webhooks here
 * (user accounts have no account-wide webhooks; an App is the only way to hear
 * from every repo, including ones created later). This Worker checks the
 * signature, decides whether the event changes the index and, only then, sends
 * a `repository_dispatch` (type `project-changed`) to projects.aleixferre.com,
 * whose workflow crawls and redeploys.
 *
 * Signals that rebuild:
 * - a Pages site went live (branch build: `page_build` built; Actions build:
 *   `deployment_status` success on `github-pages`) in a public repo that is
 *   not in the published index yet: a new project, or one that failed to load
 *   last time;
 * - a repo with Pages was made public;
 * - an indexed repo was made private, deleted, renamed, archived, unarchived
 *   or had its description edited.
 *
 * Secrets (wrangler secret put): WEBHOOK_SECRET, the App's webhook secret;
 * DISPATCH_TOKEN, a fine-grained token for projects.aleixferre.com only,
 * with Contents: read and write (what repository_dispatch requires).
 */

const OWNER = "AleixFerre";
const TARGET = "projects.aleixferre.com";
const INDEX = `https://${TARGET}/projects.json`;
/** Repos with Pages that are not projects: this index and the main site (as in scripts/crawl.mjs). */
const SKIP = new Set([`${OWNER}.github.io`, TARGET, "www.aleixferre.com"].map((name) => name.toLowerCase()));

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("projects-index hook\n");

    const body = await request.text();
    if (!(await verifySignature(env.WEBHOOK_SECRET, body, request.headers.get("x-hub-signature-256")))) {
      return new Response("bad signature\n", { status: 401 });
    }

    const event = request.headers.get("x-github-event") ?? "";
    const payload = JSON.parse(body);
    const signal = await decide(event, payload);
    if (!signal) return new Response(`ignored ${event}\n`);

    const res = await fetch(`https://api.github.com/repos/${OWNER}/${TARGET}/dispatches`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${env.DISPATCH_TOKEN}`,
        "User-Agent": "projects-index-hook",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({ event_type: "project-changed", client_payload: signal }),
    });
    // A failed dispatch answers 502, so it shows up red in the App's "Recent deliveries" and can be redelivered.
    if (!res.ok) return new Response(`dispatch failed: ${res.status} ${await res.text()}\n`, { status: 502 });
    return new Response(`dispatched ${signal.reason} ${signal.repo}\n`);
  },
};

/** The dispatch payload when the event changes the index, else undefined. */
export async function decide(event, payload) {
  const repo = payload.repository;
  if (!repo || repo.owner?.login !== OWNER || SKIP.has(repo.name.toLowerCase())) return undefined;
  const signal = (reason, name = repo.name) => ({ reason, repo: name });

  switch (event) {
    case "page_build":
      if (payload.build?.status !== "built") return undefined;
      return wentLive(repo);
    case "deployment_status":
      if (payload.deployment?.environment !== "github-pages" || payload.deployment_status?.state !== "success") {
        return undefined;
      }
      return wentLive(repo);
    case "repository":
      switch (payload.action) {
        case "publicized":
          return repo.has_pages ? signal("publicized") : undefined;
        case "renamed": {
          const from = payload.changes?.repository?.name?.from;
          return from && (await isIndexed(from)) ? signal("renamed", `${from} → ${repo.name}`) : undefined;
        }
        case "edited":
          if (!payload.changes?.description) return undefined;
        // falls through
        case "privatized":
        case "deleted":
        case "archived":
        case "unarchived":
          return (await isIndexed(repo.name)) ? signal(payload.action) : undefined;
      }
  }
  return undefined;

  async function wentLive(repo) {
    if (repo.private || (await isIndexed(repo.name))) return undefined;
    return signal("new");
  }
}

/** Whether the published index lists the repo. If the index can't be read, assume not: a spare rebuild is harmless. */
async function isIndexed(name) {
  try {
    const res = await fetch(INDEX, { cf: { cacheTtl: 0 } });
    if (!res.ok) return false;
    const projects = await res.json();
    return projects.some((project) => project.repo.toLowerCase() === name.toLowerCase());
  } catch {
    return false;
  }
}

/** Checks GitHub's `sha256=<hex>` HMAC of the raw body (crypto.subtle.verify compares in constant time). */
async function verifySignature(secret, body, header) {
  if (!secret || !header?.startsWith("sha256=")) return false;
  const hex = header.slice("sha256=".length);
  if (!/^[0-9a-f]{64}$/i.test(hex)) return false;
  const signature = new Uint8Array(hex.match(/../g).map((byte) => parseInt(byte, 16)));
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "verify",
  ]);
  return crypto.subtle.verify("HMAC", key, signature, encoder.encode(body));
}
