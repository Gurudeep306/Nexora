// The page everyone but the owner, admins and early-access users sees while
// the site is private (direct page loads; the React app draws the same screen
// itself: client/src/components/site/ComingSoon.tsx). The NG mark writing
// itself over a faint copy (so it never disappears), "Coming soon", and the
// owner & staff sign-in, then real lessons from the animation library
// playing in turn. Light and dark follow prefers-color-scheme (the
// server cannot know the visitor's theme).
const fs = require("fs");
const path = require("path");

// Lessons from the animation library play under "Coming soon": a small
// standalone script (client/src/entries/lesson-loop.tsx), found through the
// build manifest because its file names carry a hash. No build, no lessons.
const MANIFEST = path.join(__dirname, "..", "..", "client", "dist", ".vite", "manifest.json");
let lessonCache;
function lessonAssets() {
  if (lessonCache !== undefined) return lessonCache;
  try {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    const entry = manifest["src/entries/lesson-loop.tsx"];
    // Styles sit with the shared chunks the entry imports too (the library's own sheet): walk them all.
    const css = new Set();
    const seen = new Set();
    const walk = (key) => {
      const c = manifest[key];
      if (!c || seen.has(key)) return;
      seen.add(key);
      for (const f of c.css || []) css.add(`/${f}`);
      for (const i of c.imports || []) walk(i);
    };
    if (entry) walk("src/entries/lesson-loop.tsx");
    lessonCache = entry ? { js: `/${entry.file}`, css: [...css] } : null;
  } catch {
    lessonCache = null;
  }
  return lessonCache;
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The mark's geometry (client/src/components/brand/traversal.ts).
const N = "M6.6 25.4V6.9L16.1 25.4";
const G = "M26 11.2C25.2 8.4 22.9 6.9 20.2 6.9H16.1V25.4H21.2C24.2 25.4 26 23.5 26 20.7V17.4H21.4";

function comingSoonHtml({ message = "", signInHref = "/auth?owner=1", lessons = lessonAssets() } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>NexoraGuru · Coming soon</title>
${lessons ? lessons.css.map((c) => `<link rel="stylesheet" href="${esc(c)}">`).join("") : ""}
<style>
html, body { margin: 0; }
.cs { --bg: #f0eee6; --card: #faf9f5; --ink: #141413; --ink-2: #3d3d3a; --line: #87867f; --clay: #d97757; min-height: 100dvh; display: grid; place-items: center; padding: 2rem 1.5rem; box-sizing: border-box; background: var(--bg); color: var(--ink); font-family: 'Geist Variable', Geist, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; }
@media (prefers-color-scheme: dark) { .cs { --bg: #1a1917; --card: #22211e; --ink: #f0eee6; --ink-2: #d4d1c7; --line: #6b6a64; } }
.cs-stack { display: grid; justify-items: center; gap: 1.25rem; text-align: center; }
.cs-soon { margin: 0.5rem 0 0; font-family: 'Newsreader Variable', Newsreader, Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(2rem, 6vw, 3rem); letter-spacing: -0.01em; }
.cs-note { margin: 0; max-width: 28rem; font-family: 'Newsreader Variable', Newsreader, Georgia, serif; font-size: 1.0625rem; color: var(--ink-2); }
.cs-signin { display: inline-flex; align-items: center; gap: 0.5rem; height: 2.5rem; margin-top: 1rem; padding: 0 1.125rem; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); font-family: inherit; font-size: 14px; font-weight: 500; line-height: 1; text-decoration: none; }
.cs-signin:hover { border-color: var(--ink); }
.cs-signin:focus-visible { outline: 2px solid var(--clay); outline-offset: 3px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.cs-mark { width: 128px; height: 128px; overflow: visible; }
.cs-ghost { opacity: 0.16; }
.cs-ink path { stroke-dasharray: 1 2; stroke-dashoffset: 1.02; } /* gap > length: no round cap left behind */
.cs-n { animation: cs-n 3.2s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
.cs-g { animation: cs-g 3.2s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
.cs-dot { animation: cs-dot 3.2s ease-in-out infinite; }
@keyframes cs-n { 0% { stroke-dashoffset: 1.02; } 17%, 72% { stroke-dashoffset: 0; } 88%, 100% { stroke-dashoffset: -1.02; } }
@keyframes cs-g { 0%, 21% { stroke-dashoffset: 1.02; } 43%, 72% { stroke-dashoffset: 0; } 90%, 100% { stroke-dashoffset: -1.02; } }
@keyframes cs-dot { 0%, 42% { opacity: 0; } 48%, 76% { opacity: 1; } 92%, 100% { opacity: 0; } }
.cs-lesson { width: min(560px, calc(100vw - 3rem)); min-height: 300px; margin-top: 1.5rem; }
@media (prefers-reduced-motion: reduce) { .cs-n, .cs-g, .cs-dot { animation: none; } .cs-ink path { stroke-dashoffset: 0; } .cs-dot { opacity: 1; } }
</style>
</head>
<body>
<main class="cs">
  <div class="cs-stack">
    <svg class="cs-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
        <g class="cs-ghost"><path d="${N}"/><path d="${G}"/></g>
        <g class="cs-ink"><path class="cs-n" pathLength="1" d="${N}"/><path class="cs-g" pathLength="1" d="${G}"/></g>
      </g>
      <circle class="cs-dot" cx="21.4" cy="17.4" r="2.4" fill="var(--clay)"/>
    </svg>
    <h1 class="cs-soon">Coming soon</h1>
    ${message ? `<p class="cs-note">${esc(message)}</p>` : ""}
    <a class="cs-signin" href="${esc(signInHref)}">Owner &amp; staff sign in <span aria-hidden="true">→</span></a>
    ${lessons ? `<div id="nx-lesson" class="cs-lesson" aria-label="A lesson from NexoraGuru, playing"></div>` : ""}
  </div>
</main>
${lessons ? `<script type="module" src="${esc(lessons.js)}"></script>` : ""}
</body>
</html>`;
}

module.exports = { comingSoonHtml };
