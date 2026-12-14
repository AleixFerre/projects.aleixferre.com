/**
 * Screenshots every sketch in src/lib/sketches.ts into
 * `public/sketches/<slug>/thumb.jpg`, the picture in the /p5/ list. The
 * sketches don't change on their own, so this runs by hand, after importing or
 * editing one, and the thumbnails are committed:
 *
 *   bun scripts/sketch-thumbs.mjs              # every sketch
 *   bun scripts/sketch-thumbs.mjs lorenz-attractor 10-print
 *
 * Env: CHROME_PATH (optional, a local Chrome instead of Playwright's Chromium).
 */
import { chromium } from "playwright";
import { SKETCHES, sketchFrame } from "../src/lib/sketches.ts";

/** Time for a sketch to draw something worth showing. */
const SETTLE_MS = 3000;

const only = process.argv.slice(2);
const sketches = only.length ? SKETCHES.filter((s) => only.includes(s.slug)) : SKETCHES;

// The sketches load their files by URL (`../frame.js`, assets), so serve public/.
const server = Bun.serve({
  port: 0,
  async fetch(request) {
    const file = Bun.file(`public${decodeURIComponent(new URL(request.url).pathname)}`);
    return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
  },
});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
// Laid out like the player's 16:10 frame, captured at 640×400.
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.5 });
for (const sketch of sketches) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(new URL(sketchFrame(sketch), server.url).href, { waitUntil: "load" });
  await page.waitForTimeout(SETTLE_MS / 2);
  // Mouse-driven sketches draw nothing until the pointer moves over them, once p5 is running.
  await page.mouse.move(640, 400);
  await page.mouse.move(820, 420, { steps: 5 });
  await page.waitForTimeout(SETTLE_MS / 2);
  await page.screenshot({ path: `public/sketches/${sketch.slug}/thumb.jpg`, type: "jpeg", quality: 75 });
  console.log(`${errors.length ? "ERR " : "ok  "} ${sketch.slug}${errors.length ? `: ${errors.join(" | ")}` : ""}`);
  await page.close();
}
await browser.close();
server.stop();
