# Projects Archive Page

User site for GitHub Pages, at **https://projects.aleixferre.com/**.

It does two things:

- **Gives every project with Pages in this account the domain
  `projects.aleixferre.com`**: a repo `foo` is served at
  `https://projects.aleixferre.com/foo/`, and `aleixferre.github.io/foo/`
  redirects there. Repos with their own custom domain (e.g. `newtab`,
  `totfet-web`) keep it.
- **Hosts the projects index** at the root: one card per live project, with a
  screenshot, its description, language and creation date, plus search and
  sorting by creation date (newest or oldest first).
- **Plays every p5.js sketch at [`/p5/`](https://projects.aleixferre.com/p5/)**:
  a full-window player with the list of sketches beside it, one URL per
  sketch (`/p5/<slug>/`). Their repos no longer need a Pages site of their own.

## How the index is built

An [Astro](https://astro.build) site fed by a crawler:

```
scripts/crawl.mjs        lists the repos, visits each site, screenshots it
  → src/data/projects.json   (git-ignored, rewritten on every build)
  → public/thumbs/*.jpg      (git-ignored)
src/pages/index.astro    the page: Layout + Toolbar + one ProjectCard per project
src/pages/projects.json.ts   the same data at /projects.json
src/lib/projects.ts      Project type, loading and display helpers
src/components/          ProjectCard.astro, Toolbar.astro (search, sort)
src/layouts/Layout.astro head, self-hosted fonts, tokens shared with the main site
overrides/               hand-picked thumbnails (see below)
hook/worker.js           turns GitHub webhooks into rebuilds (see "Signals instead of polling")
```

The crawler lists the account's repos with Pages (skipping this one and the
main site, [www.aleixferre.com](https://github.com/AleixFerre/www.aleixferre.com)),
opens each site in headless Chromium through `aleixferre.github.io/<repo>/`
(GitHub's redirect tells where it really lives), leaves out the ones that
don't load and screenshots the rest.

`.github/workflows/deploy.yml` runs `bun run build` (crawl, then `astro build`)
on every push to `main`, by hand (Actions → Build projects index → Run
workflow) and on a `project-changed` signal (below), and publishes `dist/` on
Pages. Pull requests build too, to check the change, but never deploy. Nothing
runs on a schedule.

## Signals instead of polling

A new project appears a minute or two after its Pages site goes live, with no
daily crawl. The pieces:

```text
GitHub App "projects-index-hook"   installed on all repos of the account
  → webhook: page_build, deployment_status, repository
hook/worker.js (Cloudflare Worker) checks the signature and decides
  → repository_dispatch "project-changed" to this repo, only when needed
deploy.yml                         crawls and redeploys
```

User accounts have no account-wide webhooks, so an App is what hears from
every repo, including ones created later. The Worker only signals when the set
of projects changes: a public repo's Pages site goes live (branch builds send
`page_build`, Actions builds `deployment_status` on `github-pages`) and that
repo is not in the published `/projects.json` yet; a repo with Pages is made
public; or an indexed repo is made private, deleted, renamed, archived,
unarchived or gets a new description. Deploys of projects already listed don't
rebuild the index, so their screenshots refresh with the next rebuild.

Turning Pages off without any other change sends no event: the card stays
until the next rebuild, which drops it.

### Setup (once)

1. **Token to send the signal.** GitHub → Settings → Developer settings →
   Fine-grained tokens → Generate: repository access *Only select
   repositories* → `projects.aleixferre.com`; permission **Contents: Read and
   write** (what `repository_dispatch` requires); expiration **No
   expiration**, so there is nothing to renew. If it is ever revoked or
   regenerated, signals fail with 401 (see step 5) until the new value goes
   in with `bunx wrangler secret put DISPATCH_TOKEN --name projects-index-hook`.
2. **Worker.** With a Cloudflare account (free plan; the domain doesn't need
   to be on Cloudflare):

   ```bash
   bunx wrangler login
   bun run hook:deploy               # prints https://projects-index-hook.<you>.workers.dev
   bunx wrangler secret put DISPATCH_TOKEN --config hook/wrangler.toml   # the token from step 1
   bunx wrangler secret put WEBHOOK_SECRET --config hook/wrangler.toml   # any long random string
   ```

3. **GitHub App.** Settings → Developer settings → GitHub Apps → New:
   webhook URL = the Worker's URL, webhook secret = the same `WEBHOOK_SECRET`;
   repository permissions **Pages: Read**, **Deployments: Read** (Metadata:
   Read comes with it); subscribe to **Page build**, **Deployment status** and
   **Repository**; *Only on this account*. It needs no private key: the App
   never calls the API.
4. **Install** the App on your account with **All repositories**, so new
   repos are covered without touching anything.
5. **Check.** The App's Advanced tab lists recent deliveries: GitHub's ping
   should answer `200 ignored ping`. A rebuild shows in Actions with a first
   step `Signal from hook/worker.js: new <repo>`. A failed dispatch answers
   502 there and can be redelivered from that tab.

## Run it locally

```bash
bun install
bun run browsers                  # or set CHROME_PATH to a local Chrome
bun run crawl                     # GITHUB_TOKEN optional: raises the API rate limit
bun run dev                       # http://localhost:4321
```

`bun run build` does both steps for production; `bun run build:site` rebuilds
the site from the data already crawled; `bun run check` type-checks.

To change how a project looks on its card, edit that repo on GitHub: the
**description** is used first (then the page's own meta description), and the
page's `<title>` names the card when it is short (else the repo name).

### Custom thumbnails

When the automatic screenshot doesn't show a project well (a login screen, an
empty state), drop an image in `overrides/` named after the repo in lower
case: `overrides/<repo>.png` (or `.jpg`, `.jpeg`, `.webp`). Any shape works:
it is fitted whole in the card over a blurred copy of itself, so phone
screenshots aren't cropped. Today: `totfet-web`, `advent-of-code-2026` and
`gantt-editor`.

## The p5.js sketches (`/p5/`)

Each sketch is a copy of its files in `public/sketches/<slug>/`, committed, so
it no longer depends on its repo or on the p5.js editor:

```
src/lib/sketches.ts            the list: title, description, date, source, versions, settings
src/pages/p5/                  /p5/ (newest sketch) and /p5/<slug>/
src/components/SketchViewer.astro   the player: list, search, frame, controls
public/sketches/frame.js       loaded by every sketch: fits it in the frame
public/sketches/<slug>/        the sketch's own files, plus thumb.jpg
```

To add one, import it, add it to `src/lib/sketches.ts` and take its thumbnail:

```bash
bun run sketch editor <id> <slug>              # editor.p5js.org/CatalaHD/sketches/<id>
bun run sketch github <repo>[#<branch>] <slug> # TypeScript projects: their build branch
bun run sketch dir <path> <slug>               # a folder on disk
bun run sketch-thumbs <slug>
```

A slug can be `<slug>/<variant>`, for a sketch with several versions
(`variants` in `src/lib/sketches.ts`). A sketch can also declare `options`:
settings it reads from its URL with `getURLParams()` (toggles, a palette, a
link). The player lists both at the top of the sketch's side panel, above its
own controls, and reloads the sketch on every change; the page's URL keeps
them (`?v=snow&id=2&image=true`), so a link opens the same clock. The import
leaves out what the browser never loads (README, licence, TypeScript sources,
lockfiles…), loads p5.js from cdnjs at the version the sketch used instead of
a local copy, and adds `frame.js`, which scales the canvas to the frame, moves
the sketch's own controls (sliders, buttons…) to a side panel styled like the
site and hides its `<h1>`.

A repo listed there (its `source`, or `repo` when the code came from the
editor) is left out of the index, and its own Pages site can be turned off.

Sketches run in a same-origin frame, so one that never returns freezes the
whole tab: check a new one with the mouse outside its canvas too (it is
centred in the frame, so `mouseX` can be negative).

Some copies carry small fixes made here, each with a comment in the code.
Importing one of these again drops its fix (the script warns), so redo it:

- `growing-circle`: at least 3 sides, or a pointer left of the canvas
  (`mouseX` < 0) makes its loop endless.
- `beautiful-trees`: steps capped at 200,000 lines (`branches^steps`).
- `word-search-generator`: a word that doesn't fit is skipped after 10,000
  tries instead of looping forever.
- `dot-grid`: no `save()` on load (it downloaded an image on every visit).
- `function-plot`: the asymptote follows the mouse, so the curve is centred
  when the mouse is.
- `lorenz-attractor`: no `pixelDensity(1)`, which kept its lines blurry on
  high-density screens (`frame.js` picks the density).
