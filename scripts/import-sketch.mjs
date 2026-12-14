/**
 * Copies a sketch into `public/sketches/<slug>/`, where the /p5/ viewer plays
 * it. Run once per sketch (the copy is committed), and again to refresh it:
 *
 *   bun scripts/import-sketch.mjs editor <id> <slug>
 *       a p5.js web editor sketch: editor.p5js.org/CatalaHD/sketches/<id>
 *   bun scripts/import-sketch.mjs github <repo>[#<branch>] <slug>
 *       a GitHub repo of AleixFerre, as it is on that branch (default: the
 *       default branch); for TypeScript projects, the branch with the build
 *   bun scripts/import-sketch.mjs dir <path> <slug>
 *       a folder on disk, e.g. a project you have just built
 *
 * The slug may have a second part, <slug>/<variant>, to put one sketch of a
 * group (see `variants` in src/lib/sketches.ts) in its own subfolder.
 *
 * What is copied is what the browser needs: no README, licence, dotfiles,
 * TypeScript sources or lockfiles. Copies of p5.js and its add-ons are left out
 * too, and the pages load the same version from cdnjs instead. Every
 * index.html also loads /sketches/frame.js, which fits the sketch in the viewer.
 */
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, posix, relative, sep } from "node:path";

const EDITOR_USER = "CatalaHD";
const GITHUB_OWNER = "AleixFerre";
const FRAME_TAG = '<script src="/sketches/frame.js"></script>';
const HEADERS = { "User-Agent": "projects-index" };

const [mode, from, slug] = process.argv.slice(2);
if (!["editor", "github", "dir"].includes(mode) || !from || !/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(slug ?? "")) {
  console.error("Usage: bun scripts/import-sketch.mjs <editor|github|dir> <id|repo[#branch]|path> <slug[/variant]>");
  process.exit(1);
}
const target = join("public/sketches", ...slug.split("/"));

// --- what to copy ------------------------------------------------------------------

/** Files a browser never asks for. */
const SKIP = [
  /(^|\/)\./, // dotfiles and dot-folders: .git, .github, .vscode, .gitignore…
  /(^|\/)(readme|license|licence|code_of_conduct|contributing)(\.[a-z]+)?$/i,
  /(^|\/)(node_modules)\//,
  /(^|\/)(package(-lock)?\.json|bun\.lockb?|tsconfig\.json|global\.d\.ts)$/,
  /\.(ts|map|psd)$/,
  /^(examples|frames)\//, // screenshots for the README
];
const skipped = (path) => SKIP.some((re) => re.test(path));

/** p5.js and its add-ons, which cdnjs has for every version. */
const P5_FILE = /(^|\/)(p5(\.sound|\.dom)?(\.min)?\.js)$/;

// --- sources -------------------------------------------------------------------------

/** { path: contents } of a p5.js editor sketch. */
async function fromEditor(id) {
  const res = await fetch(`https://editor.p5js.org/editor/${EDITOR_USER}/projects/${id}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`p5.js editor ${res.status}: ${await res.text()}`);
  const project = await res.json();
  // A tree: folders list their children's ids, from the "root" folder down.
  const byId = new Map(project.files.map((file) => [file.id, file]));
  const files = {};
  async function walk(folder, path) {
    for (const childId of folder.children) {
      const file = byId.get(childId);
      if (!file) continue;
      const filePath = path ? `${path}/${file.name}` : file.name;
      if (file.fileType === "folder") await walk(file, filePath);
      else if (file.url) {
        // Uploaded media (images, sounds…) lives on the editor's storage, not in the project.
        const asset = await fetch(file.url);
        if (!asset.ok) throw new Error(`${filePath}: ${asset.status} from ${file.url}`);
        files[filePath] = Buffer.from(await asset.arrayBuffer());
      } else files[filePath] = file.content;
    }
  }
  await walk(project.files.find((file) => file.name === "root"), "");
  console.log(`${project.name}, updated ${project.updatedAt.slice(0, 10)}`);
  return files;
}

/** { path: contents } of every file under a folder. */
async function fromDir(dir) {
  const files = {};
  for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = relative(dir, join(entry.parentPath, entry.name)).split(sep).join("/");
    if (!skipped(path)) files[path] = await readFile(join(dir, path));
  }
  return files;
}

/** { path: contents } of a GitHub repo at a branch, from its tarball. */
async function fromGitHub(spec) {
  const [repo, ref = "HEAD"] = spec.split("#");
  const res = await fetch(`https://codeload.github.com/${GITHUB_OWNER}/${repo}/tar.gz/${ref}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${repo}#${ref}`);
  const tmp = await mkdtemp(join(tmpdir(), "sketch-"));
  try {
    await writeFile(join(tmp, "repo.tgz"), Buffer.from(await res.arrayBuffer()));
    const tar = spawnSync("tar", ["-xzf", "repo.tgz", "--strip-components=1", "-C", "."], { cwd: tmp });
    if (tar.status !== 0) throw new Error(`tar: ${tar.stderr}`);
    await rm(join(tmp, "repo.tgz"));
    console.log(`${repo}#${ref}`);
    return await fromDir(tmp);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

// --- rewriting the pages ----------------------------------------------------------------

/** "0.10.2" from the banner at the top of p5.js ("/*! p5.js v0.10.2 November…"). */
function p5Version(source) {
  return String(source ?? "").slice(0, 400).match(/p5(?:\.min)?\.js v?(\d+\.\d+\.\d+)/)?.[1];
}

/**
 * The page with local copies of p5 (and its add-ons) loaded from cdnjs at the
 * same version, and frame.js added. Returns the paths it made unnecessary.
 */
function rewritePage(htmlPath, html, files) {
  const replaced = [];
  const resolve = (src) => posix.normalize(posix.join(posix.dirname(htmlPath), src.replace(/^\.\//, "")));
  const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
  // The add-ons carry versions of their own: they go with the page's p5, local or on a CDN.
  const main = scripts.find((src) => /(^|\/)p5(\.min)?\.js$/.test(src));
  const version = main && (main.match(/\/(\d+\.\d+\.\d+)\//)?.[1] ?? p5Version(files[resolve(main)]));
  if (!version) return { html: withFrame(html), replaced };
  html = html.replace(/(<script[^>]*\ssrc=")([^"]+)(")/g, (tag, before, src, after) => {
    if (/^(https?:)?\/\//.test(src) || !P5_FILE.test(src) || !(resolve(src) in files)) return tag;
    const name = src.match(P5_FILE)[2];
    const addon = /sound|dom/.test(name) ? "addons/" : "";
    replaced.push(resolve(src));
    return `${before}https://cdnjs.cloudflare.com/ajax/libs/p5.js/${version}/${addon}${name}${after}`;
  });
  return { html: withFrame(html), replaced };
}

function withFrame(html) {
  if (html.includes(FRAME_TAG)) return html;
  return html.includes("</body>") ? html.replace("</body>", `  ${FRAME_TAG}\n  </body>`) : `${html}\n${FRAME_TAG}\n`;
}

// --- main -----------------------------------------------------------------------------------

const files = mode === "editor" ? await fromEditor(from) : mode === "github" ? await fromGitHub(from) : await fromDir(from);
for (const path of Object.keys(files)) if (skipped(path)) delete files[path];

const onCdn = new Set();
for (const path of Object.keys(files).filter((p) => /(^|\/)index\.html?$/i.test(p))) {
  const { html, replaced } = rewritePage(path, String(files[path]), files);
  files[path] = html;
  replaced.forEach((p) => onCdn.add(p));
}
// The local copies are gone from every page now: leave them out, unless something else still names them.
const pages = Object.entries(files).filter(([p]) => /\.html?$/i.test(p)).map(([, c]) => String(c));
for (const path of Object.keys(files).filter((p) => P5_FILE.test(p))) {
  const name = posix.basename(path);
  if (onCdn.has(path) || !pages.some((page) => page.includes(name))) delete files[path];
}

// A copy may carry fixes made here (see the README): say so before they are lost.
if (await stat(target).catch(() => null)) {
  console.warn(`! Replacing ${target}: any fix made to it here is gone. Check \`git diff ${target}\` before committing.`);
}
await rm(target, { recursive: true, force: true });
let bytes = 0;
for (const [path, contents] of Object.entries(files)) {
  await mkdir(dirname(join(target, path)), { recursive: true });
  await writeFile(join(target, path), contents);
  bytes += (await stat(join(target, path))).size;
}
console.log(`→ ${target}: ${Object.keys(files).length} files, ${(bytes / 1024).toFixed(0)} KB`);
