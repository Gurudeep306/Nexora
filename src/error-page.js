// The plain page a visitor gets when the server breaks while drawing a page
// (docs/redesign/06 D2, static layer): our fault, said plainly, one way back,
// and a reference to quote. No script; light and dark follow the device.
// API calls never get this page: they get JSON.
const crypto = require("crypto");

const N = "M6.6 25.4V6.9L16.1 25.4";
const G = "M26 11.2C25.2 8.4 22.9 6.9 20.2 6.9H16.1V25.4H21.2C24.2 25.4 26 23.5 26 20.7V17.4H21.4";

function newRef() {
  return `NG-${crypto.randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`;
}

function errorHtml({ ref = newRef() } = {}) {
  const safeRef = String(ref).replace(/[^A-Za-z0-9-]/g, "").slice(0, 24);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>NexoraGuru · Something broke</title>
<style>
html, body { margin: 0; }
.er { --bg: #F9FAFB; --ink: #151922; --ink-2: #4A4F59; --link: #1D5FCC; --stop: #CE2C1D; --on: #F9FAFB; min-height: 100dvh; display: grid; place-items: center; padding: 2rem 1rem; box-sizing: border-box; background: var(--bg); color: var(--ink); font-family: 'Inter Variable', Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; }
@media (prefers-color-scheme: dark) { .er { --bg: #0D0E12; --ink: #E8E9EC; --ink-2: #B3B6BB; --link: #87B3F4; --stop: #F75F4C; --on: #0D0E12; } }
.er-col { width: 100%; max-width: 560px; }
.er-mark { display: block; width: 48px; height: 48px; }
.er h1 { margin: 1.5rem 0 0; font-family: 'Newsreader Variable', Newsreader, Georgia, serif; font-weight: 500; font-size: clamp(1.75rem, 5vw, 2.5rem); line-height: 1.15; letter-spacing: -0.01em; }
.er p { margin: 0.75rem 0 0; font-size: 1.0625rem; line-height: 1.5; color: var(--ink-2); }
.er-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem; margin-top: 2rem; }
.er-btn { display: inline-flex; align-items: center; height: 44px; padding: 0 1.25rem; border-radius: 8px; background: var(--ink); color: var(--on); font-weight: 500; text-decoration: none; }
.er-link { color: var(--link); text-underline-offset: 3px; }
.er-ref { margin-top: 2rem !important; font-size: 0.875rem !important; }
.er-ref code { font-family: 'JetBrains Mono Variable', ui-monospace, monospace; color: var(--ink); }
.er a:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; border-radius: 4px; }
</style>
</head>
<body>
<main class="er">
  <div class="er-col">
    <svg class="er-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="${N}"/><path d="${G}"/></g>
      <circle cx="21.4" cy="17.4" r="2.1" fill="var(--stop)"/>
    </svg>
    <h1>Something broke on our side.</h1>
    <p>We've been told. Try again in a moment.</p>
    <div class="er-actions">
      <a class="er-btn" href="">Try again</a>
      <a class="er-link" href="/">Go home</a>
    </div>
    <p class="er-ref">Reference <code>${safeRef}</code></p>
  </div>
</main>
</body>
</html>`;
}

module.exports = { errorHtml, newRef };
