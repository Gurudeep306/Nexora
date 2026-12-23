// The Nexora Ink shell's account settings, key `ui_shell` in POST /api/settings
// (docs/redesign/02-shell.md §1.5). Only these fields are kept, each checked;
// anything else is dropped. The same rules as the client's
// components/shell/shellStore.ts sanitizeAccount (tests/shell-migrate.test.js
// keeps them equal).
//
//   pins          up to 7 { to, title }: a same-site address (starts with one
//                 "/", at most 300 characters, no spaces) and a title (80)
//   singleKeys    single-letter shortcuts on (default true)
//   showLevel     the level line on the profile (default true)
//   dnd           do not disturb (default false)
//   hiddenAreas   areas taken out of the sidebar (Customize sidebar); known
//                 ids only, Home never, in sidebar order
//   badges        "count" (default) or "dot": how news shows on an area
//   showToday     the study card at the top of the sidebar (default true)
//   dockMigrated  the Dock's places were carried over once (default false)

const MAX_PINS = 7;
const PIN_TO_MAX = 300;
const PIN_TITLE_MAX = 80;

// The sidebar's areas a person may hide, in order (client nav.ts HIDEABLE_AREAS).
const HIDEABLE_AREAS = ["courses", "gate", "practice", "community", "live", "career", "progress", "saved"];

const obj = (raw) => (raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {});
const bool = (v, d) => (typeof v === "boolean" ? v : d);

function isSiteAddress(to) {
  return typeof to === "string" && to.length > 0 && to.length <= PIN_TO_MAX && /^\/(?!\/)/.test(to) && !/[\s\\]/.test(to);
}

function sanitizePins(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const p of raw) {
    const r = obj(p);
    if (!isSiteAddress(r.to) || seen.has(r.to)) continue;
    seen.add(r.to);
    const title = typeof r.title === "string" && r.title.trim() ? r.title.trim().slice(0, PIN_TITLE_MAX) : r.to;
    out.push({ to: r.to, title });
    if (out.length >= MAX_PINS) break;
  }
  return out;
}

function sanitizeUiShell(raw) {
  const r = obj(raw);
  return {
    pins: sanitizePins(r.pins),
    singleKeys: bool(r.singleKeys, true),
    showLevel: bool(r.showLevel, true),
    dnd: bool(r.dnd, false),
    hiddenAreas: Array.isArray(r.hiddenAreas) ? HIDEABLE_AREAS.filter((id) => r.hiddenAreas.includes(id)) : [],
    badges: r.badges === "dot" ? "dot" : "count",
    showToday: bool(r.showToday, true),
    dockMigrated: bool(r.dockMigrated, false),
  };
}

/** The value to store for a posted `ui_shell`, or null when it is not a JSON object. */
function uiShellValue(value) {
  let parsed;
  try {
    parsed = typeof value === "string" ? JSON.parse(value) : value;
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  return JSON.stringify(sanitizeUiShell(parsed));
}

module.exports = { sanitizeUiShell, uiShellValue, isSiteAddress, MAX_PINS };
