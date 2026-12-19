// Site-wide settings (private mode, registrations, feature flags, maintenance
// banner, owner) stored as JSON in the `site_settings` table.
//
// Every request consults these (the private-mode gate runs before routing),
// so they are cached in memory. A write through this process invalidates the
// cache at once (db onWrite hook); a write from elsewhere — the emergency CLI
// in scripts/admin/, another instance — is picked up within CACHE_TTL_MS.
// (Each re-read is a full read of the table, on every request's path, so the
// TTL is a minute rather than seconds: ~1.4k reads a day instead of ~17k×rows.)
const { all, run, onWrite } = require("../db");

const CACHE_TTL_MS = Number(process.env.SITE_SETTINGS_TTL_MS) || 60_000;

const FEATURE_FLAGS = ["gate", "contests", "social", "ai_tutor", "practice", "learn", "nexus", "notes", "workshop"];

/** An Apple iCloud Shortcut link, the only kind the site offers to add. */
const NOTES_SHORTCUT_RE = /^https:\/\/www\.icloud\.com\/shortcuts\/[A-Za-z0-9]{16,64}\/?$/;

const DEFAULT_PRIVATE_MESSAGE = "We're putting the finishing touches on NexoraGuru. Check back soon.";

function envOwner() {
  const v = String(process.env.OWNER_USERNAME || "").trim();
  return v || null;
}

/** The committed default owner (config/site.json), used when OWNER_USERNAME is unset. */
function configOwner() {
  try {
    // eslint-disable-next-line global-require
    const cfg = require("../../config/site.json");
    const v = typeof cfg.owner === "string" ? cfg.owner.trim() : "";
    return v || null;
  } catch {
    return null;
  }
}

/** Where the owner comes from: env > CLI (DB setting) > config/site.json. */
function ownerSource(raw = cache?.raw || {}) {
  if (envOwner()) return "env";
  if (typeof raw.owner_username === "string" && raw.owner_username.trim()) return "cli";
  if (configOwner()) return "config";
  return null;
}

let cache = null; // { at, raw: {key: value} }
let loading = null;
let generation = 0;

onWrite(/site_settings/i, () => {
  generation++;
  cache = null;
});

async function loadRaw() {
  const gen = generation;
  const rows = await all("SELECT key, value FROM site_settings").catch(() => []);
  const raw = {};
  for (const r of rows) {
    try {
      raw[r.key] = JSON.parse(r.value);
    } catch {
      /* a corrupt row: the default applies */
    }
  }
  if (gen === generation) cache = { at: Date.now(), raw };
  return raw;
}

const { parseBackBy } = require("./maintenance");
const objectAt = (raw, k) => (raw[k] && typeof raw[k] === "object" && !Array.isArray(raw[k]) ? raw[k] : {});

function build(raw) {
  const stored = typeof raw.owner_username === "string" ? raw.owner_username.trim() : "";
  const owner = envOwner() || stored || configOwner() || null;
  const flagsRaw = objectAt(raw, "feature_flags");
  const flags = {};
  for (const f of FEATURE_FLAGS) flags[f] = flagsRaw[f] !== false;
  // No row yet: public. initAdminSystem() turns it on at the first boot where
  // the owner's account exists (so nobody is ever locked out).
  const pm = "private_mode" in raw ? objectAt(raw, "private_mode") : { enabled: false };
  const maint = objectAt(raw, "maintenance");
  return {
    owner_username: owner,
    private_mode: { enabled: !!pm.enabled, message: String(pm.message || DEFAULT_PRIVATE_MESSAGE) },
    registrations: { open: objectAt(raw, "registrations").open !== false },
    feature_flags: flags,
    // Admin → Site map: { partId: 'visible' | 'staff' | 'soon' | 'hidden' } (src/sitemap.js).
    site_parts: objectAt(raw, "site_parts"),
    // `full`: everyone but staff gets a 503 until `backBy` (src/authz/maintenance.js).
    maintenance: {
      enabled: !!maint.enabled,
      message: String(maint.message || ""),
      full: !!maint.full,
      backBy: parseBackBy(maint.backBy),
    },
    // The design style new visitors see until they pick their own (Admin → Site).
    default_style: typeof raw.default_style === "string" && /^[a-z-]{2,40}$/.test(raw.default_style) ? raw.default_style : null,
    theme_config: objectAt(raw, "theme_config"),
    // The Nexora Ink switch (docs/redesign/07 §1): on (everyone; the default since the
    // flip, phase 13), staff (staff only) or off (today's old look, the way back).
    ui_ink: raw.ui_ink === "staff" || raw.ui_ink === "off" ? raw.ui_ink : "on",
    // The iCloud link of the NexoraGuru Shortcut for the iPad Notes app
    // (Admin → Site; docs/hand/NOTES_SHORTCUT.md). NOTES_SHORTCUT_URL is the fallback.
    notes_shortcut_url: NOTES_SHORTCUT_RE.test(String(raw.notes_shortcut_url || "")) ? raw.notes_shortcut_url : null,
  };
}

/** Current settings (cached for a few seconds). */
async function getSettings() {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return build(cache.raw);
  loading ||= loadRaw().finally(() => {
    loading = null;
  });
  return build(await loading);
}

/** Last loaded settings without touching the database (may be slightly stale). */
function peekSettings() {
  return build(cache?.raw || {});
}

async function setSetting(key, value, by = null) {
  await run(
    `INSERT INTO site_settings(key, value, updated_by, updated_at) VALUES(?,?,?,?)
     ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_by=excluded.updated_by, updated_at=excluded.updated_at`,
    [key, JSON.stringify(value), by, Date.now()],
  );
}

/**
 * The flip (docs/redesign/07 phase 13, the owner's yes on 2026-12-18): once, at
 * the first boot after it ships, the site switch goes to `on` for everyone,
 * whatever it was. A marker row keeps it to that one time, so a later choice in
 * Admin → Site (Off is the way back) is never undone by a restart.
 */
const INK_FLIP_MARK = "ui_ink_flip_2026_12";
async function flipInkOnce() {
  const done = await all("SELECT 1 AS d FROM site_settings WHERE key = ?", [INK_FLIP_MARK]);
  if (done.length) return false;
  await setSetting("ui_ink", "on", "system:flip");
  await run("INSERT OR IGNORE INTO site_settings(key, value, updated_by, updated_at) VALUES(?, 'true', 'system:flip', ?)", [INK_FLIP_MARK, Date.now()]);
  return true;
}

/**
 * Private mode only applies when there is an owner who can still get in.
 * SITE_PRIVATE=1 (e.g. on a staging copy) keeps the site private regardless of
 * the stored setting, even before the owner's account exists there; the owner's
 * reserved username can still sign up.
 */
function privateModeActive(settings) {
  if (!settings.owner_username) return false;
  return String(process.env.SITE_PRIVATE || "") === "1" || !!settings.private_mode.enabled;
}

module.exports = {
  flipInkOnce,
  NOTES_SHORTCUT_RE,
  CACHE_TTL_MS,
  DEFAULT_PRIVATE_MESSAGE,
  FEATURE_FLAGS,
  configOwner,
  envOwner,
  ownerSource,
  getSettings,
  peekSettings,
  privateModeActive,
  setSetting,
};
