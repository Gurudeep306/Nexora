// Full maintenance (Admin → Site → Maintenance; docs/redesign/06 D3, owner's
// answer 37). While it is on, everyone but staff gets a real 503 with
// Retry-After, so search engines keep the site's pages instead of indexing an
// error. Staff can still sign in and use the site, with a banner.
//
// Pages get the small static page below (no script; light and dark follow the
// visitor's system, since the server cannot know their theme). API calls get
// 503 JSON `{ ok:false, maintenance:true, backBy }` and the app shows the
// same words.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Open during full maintenance, so staff can sign in and tools keep working.
const OPEN_API = new Set([
  "/api/health",
  "/api/auth/status",
  "/api/auth/providers",
  "/api/auth/logout",
  "/api/user/login",
  "/api/site/status",
  "/api/passkeys/login/options",
  "/api/passkeys/login/verify",
]);

const MIN_RETRY = 120; // seconds
const DEFAULT_RETRY = 900; // no back-by time, or it has passed

/** A stored back-by time: an ISO instant, or null. */
function parseBackBy(v) {
  if (v == null || v === "") return null;
  const t = Date.parse(String(v));
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/** Seconds a client should wait before trying again. */
function retryAfter(backBy, now = Date.now()) {
  const t = backBy ? Date.parse(backBy) : NaN;
  if (!Number.isFinite(t) || t <= now) return DEFAULT_RETRY;
  return Math.max(MIN_RETRY, Math.ceil((t - now) / 1000));
}

/** "21:30 IST" (with the date when it is not today in India), or null. */
function backByLabel(backBy, now = Date.now()) {
  const t = backBy ? Date.parse(backBy) : NaN;
  if (!Number.isFinite(t) || t <= now) return null;
  const tz = { timeZone: "Asia/Kolkata" };
  const time = new Intl.DateTimeFormat("en-GB", { ...tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(t);
  const day = (x) => new Intl.DateTimeFormat("en-CA", { ...tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(x);
  if (day(t) === day(now)) return `${time} IST`;
  const date = new Intl.DateTimeFormat("en-IN", { ...tz, day: "numeric", month: "short" }).format(t);
  return `${time} IST on ${date}`;
}

const canon = (p) => String(p || "/").replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
const isApi = (p) => /^\/api(\/|$)/i.test(canon(p));
const ASSET = /\.(js|mjs|css|map|woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|avif|ico|webmanifest|json|txt|wasm)$/i;

/** May this path be served to a non-staff visitor during full maintenance? */
function openDuringMaintenance(p) {
  const c = canon(p);
  if (isApi(c)) return OPEN_API.has(c.toLowerCase());
  if (c === "/auth" || c.startsWith("/auth/")) return true; // sign-in page + OAuth
  if (c.startsWith("/uploads/")) return false;
  return ASSET.test(c); // scripts, styles, fonts, images, robots.txt
}

// The mark's geometry (client/src/components/brand/traversal.ts).
const N = "M6.6 25.4V6.9L16.1 25.4";
const G = "M26 11.2C25.2 8.4 22.9 6.9 20.2 6.9H16.1V25.4H21.2C24.2 25.4 26 23.5 26 20.7V17.4H21.4";

function maintenanceHtml({ backBy = null, message = "", now = Date.now() } = {}) {
  const when = backByLabel(backBy, now);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>NexoraGuru · Being updated</title>
<style>
html, body { margin: 0; }
.mt { --bg: #F9FAFB; --ink: #151922; --ink-2: #4A4F59; --link: #1D5FCC; --stop: #CE2C1D; min-height: 100dvh; display: grid; place-items: center; padding: 2rem 1rem; box-sizing: border-box; background: var(--bg); color: var(--ink); font-family: 'Geist Variable', Geist, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; }
@media (prefers-color-scheme: dark) { .mt { --bg: #0D0E12; --ink: #E8E9EC; --ink-2: #B3B6BB; --link: #87B3F4; --stop: #F75F4C; } }
.mt-stack { display: grid; justify-items: center; gap: 1rem; max-width: 30rem; text-align: center; }
.mt-mark { width: 64px; height: 64px; }
.mt h1 { margin: 0.5rem 0 0; font-size: clamp(1.5rem, 5vw, 2rem); font-weight: 600; letter-spacing: -0.01em; }
.mt p { margin: 0; font-size: 1.0625rem; line-height: 1.5; color: var(--ink-2); }
.mt a { margin-top: 1rem; color: var(--link); font-size: 0.9375rem; text-underline-offset: 3px; }
.mt a:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; border-radius: 2px; }
</style>
</head>
<body>
<main class="mt">
  <div class="mt-stack">
    <svg class="mt-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="${N}"/><path d="${G}"/></g>
      <circle cx="21.4" cy="17.4" r="2.4" fill="var(--stop)"/>
    </svg>
    <h1>NexoraGuru is being updated.</h1>
    <p>${when ? `Back by ${esc(when)}.` : "Back soon."}</p>
    ${message ? `<p>${esc(message)}</p>` : ""}
    <a href="/auth">Staff sign in</a>
  </div>
</main>
</body>
</html>`;
}

/**
 * Answer a non-staff request during full maintenance. Returns true when it
 * answered (the caller stops), false when the request may go on.
 */
function serveMaintenance(req, res, maintenance) {
  if (!maintenance?.full || openDuringMaintenance(req.path)) return false;
  const backBy = parseBackBy(maintenance.backBy);
  res.set("Retry-After", String(retryAfter(backBy)));
  res.set("Cache-Control", "no-store");
  if (isApi(req.path)) {
    res.status(503).json({ ok: false, maintenance: true, code: "maintenance", error: "NexoraGuru is being updated", backBy });
  } else if (req.method === "GET" || req.method === "HEAD") {
    res.status(503).type("html").send(maintenanceHtml({ backBy, message: maintenance.message }));
  } else {
    res.status(503).type("text").send("NexoraGuru is being updated");
  }
  return true;
}

module.exports = { serveMaintenance, maintenanceHtml, openDuringMaintenance, parseBackBy, retryAfter, backByLabel, OPEN_API };
