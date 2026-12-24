// Owner / admin API: /api/admin/* (permission-gated, audited, rate limited)
// plus the public /api/site/* status the client reads and the generic
// /api/reports endpoint.
//
// Every admin endpoint checks a permission server-side (requirePerm) and,
// when it touches a user, that the actor outranks them (canActOn). Every
// change writes an audit_log row (who, what, target, before/after, IP).
const crypto = require("crypto");
const express = require("express");
const rateLimit = require("express-rate-limit");
const { errMessage } = require("../http-error");
const { getSessionUser } = require("../middleware/auth");
const { MY_TABLES: ENG_TABLES } = require("./engineering");
const P = require("../authz/permissions");
const S = require("../authz/sections");
const sitemap = require("../sitemap");
const fs = require("fs");
const path = require("path");
const { errorCount } = require("../authz/access");
const insights = require("../admin-insights");
const deviceErrors = require("../device-errors");
const content = require("../authz/content");
const dbStats = require("../db-stats");
const { sharedCache } = require("../shared-cache");

const announcementCache = sharedCache({ name: "announcements", ttlMs: 5 * 60 * 1000, tables: ["announcements"] });
const { defaultAvatar } = require("../avatar-set");
const { createResetToken, STAFF_TTL } = require("../password-reset");
const email = require("../email");
const { deployConfig } = require("../deploy-config");
const {
  FEATURE_FLAGS,
  NOTES_SHORTCUT_RE,
  ownerSource,
  getSettings,
  privateModeActive,
  setSetting,
} = require("../authz/site-settings");
const { parseBackBy } = require("../authz/maintenance");

const { requirePerm, requireOwner } = P;

/* ── input validation ── */
class BadInput extends Error {}
const bad = (msg) => {
  throw new BadInput(msg);
};
function str(v, { max = 500, min = 0, field = "value", optional = false } = {}) {
  if (v === undefined || v === null) {
    if (optional) return null;
    bad(`${field} is required`);
  }
  if (typeof v !== "string") bad(`${field} must be text`);
  const s = v.trim();
  if (s.length < min) bad(min <= 1 ? `${field} is required` : `${field} must be at least ${min} characters`);
  if (s.length > max) bad(`${field} must be at most ${max} characters`);
  return s;
}
function bool(v, field) {
  if (typeof v !== "boolean") bad(`${field} must be true or false`);
  return v;
}
function intIn(v, lo, hi, dflt) {
  const n = Number.parseInt(v, 10);
  if (!Number.isFinite(n)) return dflt;
  return Math.min(hi, Math.max(lo, n));
}
const USERNAME_RE = /^[a-zA-Z0-9_]{2,20}$/;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,20}$/;
function safeLink(v) {
  const s = str(v, { max: 500, field: "link", optional: true });
  if (!s) return null;
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const u = new URL(s);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch {}
  bad("link must be a path like /learn or an http(s) URL");
}
const COLORS = ["brand", "info", "success", "warning", "danger"];
// Nexora Ink keeps only state meanings for announcements (docs/redesign/06 F8): every old colour id
// maps to a tone, and a new announcement may be sent with a tone instead of a colour.
const TONES = ["info", "success", "warning"];
const TONE_OF = { brand: "info", info: "info", success: "success", warning: "warning", danger: "warning" };
const toneOf = (color) => TONE_OF[color] || "info";
const withTone = (row) => (row ? { ...row, tone: toneOf(row.color) } : row);

/** One CSV cell: quoted, inner quotes doubled, spreadsheet formulas defused. */
function csvCell(v) {
  const t = v == null ? "" : String(v);
  const safe = /^[=+\-@\t\r]/.test(t) ? "'" + t : t;
  return '"' + safe.replace(/"/g, '""') + '"';
}
const json = (v) => (v === undefined ? null : JSON.stringify(v));
const day = (offsetDays = 0) => new Date(Date.now() - offsetDays * 86400000).toISOString().slice(0, 10);
const sidTag = (sid) => crypto.createHash("sha256").update(String(sid)).digest("hex").slice(0, 10);

/** Rows of the active-ban subquery as objects. */
function parseBan(raw) {
  if (!raw) return null;
  try {
    const b = typeof raw === "string" ? JSON.parse(raw) : raw;
    return { kind: b.kind, reason: b.reason || "", until: b.expires_at ? new Date(Number(b.expires_at)).toISOString() : null };
  } catch {
    return { kind: "ban", reason: "", until: null };
  }
}

const ACTIVE_BAN_SQL = `(SELECT json_object('kind', b.kind, 'reason', b.reason, 'expires_at', b.expires_at)
    FROM user_bans b WHERE b.username = u.username AND b.lifted_at IS NULL
     AND (b.expires_at IS NULL OR b.expires_at > CAST(strftime('%s','now') AS INTEGER) * 1000)
   ORDER BY b.id DESC LIMIT 1)`;
const ACTIVE_BAN_EXISTS = `EXISTS (SELECT 1 FROM user_bans b WHERE b.username = u.username AND b.lifted_at IS NULL
     AND (b.expires_at IS NULL OR b.expires_at > CAST(strftime('%s','now') AS INTEGER) * 1000))`;

function createAdminRouter(deps) {
  const { all, get, run, runBatch, realtime, isTrustedOrigin } = deps;
  const router = express.Router();

  /* ── badge directory (owner, staff, verified) — cached, tiny ── */
  let badgeCache = null;
  const invalidateBadges = () => {
    badgeCache = null;
  };
  async function badges() {
    if (badgeCache && Date.now() - badgeCache.at < 30000) return badgeCache.data;
    const rows = await all(
      "SELECT username, role, verified FROM users WHERE role IN ('owner','admin','moderator') OR verified = 1 LIMIT 2000",
    );
    const owner = (await getSettings()).owner_username;
    const staff = {};
    const verified = [];
    let ownerName = null;
    for (const r of rows) {
      const role = P.effectiveRole(r.username, r.role);
      if (role === "owner") ownerName = r.username;
      else if (role === "admin" || role === "moderator") staff[r.username] = role;
      if (r.verified) verified.push(r.username);
    }
    const data = { owner: ownerName || owner || null, staff, verified };
    badgeCache = { at: Date.now(), data };
    return data;
  }

  async function audit(req, action, { targetType = null, target = null, before, after } = {}) {
    const actor = req.access?.username || getSessionUser(req)?.username || "?";
    await run(
      `INSERT INTO audit_log(actor, actor_role, action, target_type, target, before, after, ip, created_at)
       VALUES(?,?,?,?,?,?,?,?,?)`,
      [actor, req.access?.role || null, action, targetType, target, json(before), json(after), req.ip || null, Date.now()],
    );
  }

  /** Wrap a handler: validation errors → 400, others → 500. */
  const h = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      if (e instanceof BadInput) return res.status(400).json({ ok: false, error: e.message });
      console.error("[admin]", req.method, req.path, e.message);
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  };

  async function loadTarget(req, res) {
    const username = req.params.username;
    if (!USERNAME_RE.test(username || "")) {
      res.status(400).json({ ok: false, error: "Invalid username" });
      return null;
    }
    const row = await get(
      `SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.bio, u.role, u.verified,
        (SELECT group_concat(p.perm || '=' || p.granted) FROM user_permissions p WHERE p.username = u.username) AS perms
       FROM users u WHERE u.username = ?`,
      [username],
    );
    if (!row) {
      res.status(404).json({ ok: false, error: "User not found" });
      return null;
    }
    row.role = P.effectiveRole(row.username, row.role);
    return row;
  }

  /** The actor must outrank the target (the owner is untouchable). */
  function guardTarget(req, res, target, { allowOwnerSelf = false } = {}) {
    if (allowOwnerSelf && req.access?.role === "owner" && target.role === "owner") return true;
    if (P.canActOn(req, target.username, target.role)) return true;
    res.status(403).json({
      ok: false,
      code: "rank",
      error: target.role === "owner" ? "Nobody can do that to the owner" : "You can only act on users below your own role",
    });
    return false;
  }

  async function signOutEverywhere(username) {
    await run("DELETE FROM sessions WHERE json_extract(sess, '$.user.username') = ?", [username]);
    realtime?.disconnectUser?.(username);
  }

  /* ── guards for every /api/admin call ── */
  const notFound = (res) => res.status(404).json({ ok: false, error: "API endpoint not found" });
  const adminLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 240,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many admin requests — slow down a moment." },
  });
  const writeLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method === "GET",
    message: { ok: false, error: "Too many admin changes — slow down a moment." },
  });
  // To anyone without an admin permission (signed out included) the admin
  // API doesn't exist: the same 404 as any unknown endpoint.
  router.use("/api/admin", (req, res, next) => {
    if (!getSessionUser(req)?.username || !P.hasAnyAdminPerm(req)) return notFound(res);
    next();
  });
  router.use("/api/admin", adminLimiter, writeLimiter, (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      // CSRF: changes must come as JSON (no cross-site form posts) from a
      // trusted origin.
      if (["POST", "PUT", "PATCH"].includes(req.method) && !req.is("application/json")) {
        return res.status(415).json({ ok: false, error: "Send JSON" });
      }
      if (isTrustedOrigin && !isTrustedOrigin(req)) {
        return res.status(403).json({ ok: false, error: "Origin not allowed" });
      }
    }
    res.set("Cache-Control", "no-store");
    next();
  });

  /* ═════════════ Public site status ═════════════ */

  router.get(
    "/api/site/status",
    h(async (req, res) => {
      const s = await getSettings();
      const a = req.access || null;
      const me = a?.username || null;
      const now = Date.now();
      const [announcements, notices] = await Promise.all([
        // Every page load asks for this: the active announcements are cached
        // (dropped on any announcements write) and the expiry applied here.
        announcementCache
          .get("active", () =>
            all(
              `SELECT id, kind, title, body, link, color, pinned, expires_at, created_at FROM announcements
               WHERE active = 1 ORDER BY pinned DESC, created_at DESC LIMIT 200`,
            ),
          )
          .then((rows) => rows.filter((x) => x.expires_at == null || x.expires_at > now).slice(0, 12).map(withTone)),
        me
          ? all("SELECT id, reason, created_at FROM user_warnings WHERE username = ? AND acknowledged_at IS NULL ORDER BY id DESC LIMIT 5", [me])
          : Promise.resolve([]),
      ]);
      const priv = privateModeActive(s);
      res.set("Cache-Control", "no-store");
      res.json({
        ok: true,
        private: priv,
        privateMessage: priv ? s.private_mode.message : "",
        allowed: !priv || P.mayEnterPrivateSite(req),
        registrationsOpen: s.registrations.open && !priv,
        // The old section flags and the Site map's blocked parts, for this viewer.
        ...(() => {
          const v = sitemap.viewerParts(s, { owner: a?.role === "owner", staff: !!a && P.hasAnyAdminPerm(a) });
          return { flags: v.flags, parts: v.blocked };
        })(),
        maintenance: s.maintenance.enabled || s.maintenance.full ? { message: s.maintenance.message, full: s.maintenance.full, backBy: s.maintenance.backBy } : null,
        defaultStyle: s.default_style,
        ink: s.ui_ink,
        themeConfig: s.theme_config && Object.keys(s.theme_config).length ? s.theme_config : null,
        banners: announcements.filter((x) => x.kind === "banner").slice(0, 3),
        broadcasts: announcements.filter((x) => x.kind === "broadcast").slice(0, 8),
        notices,
        banned: req.accountBan ? parseBan(JSON.stringify(req.accountBan)) : null,
        me: a
          ? {
              username: a.username,
              role: a.role,
              permissions: [...a.perms],
              isOwner: a.role === "owner",
              isStaff: P.hasAnyAdminPerm(a),
              verified: a.verified,
            }
          : null,
      });
    }),
  );

  router.get(
    "/api/site/badges",
    h(async (_req, res) => {
      res.set("Cache-Control", "private, max-age=30");
      res.json({ ok: true, ...(await badges()) });
    }),
  );

  router.post(
    "/api/site/notices/:id/ack",
    h(async (req, res) => {
      const me = getSessionUser(req)?.username;
      if (!me) return res.status(401).json({ ok: false, error: "Please sign in first" });
      await run("UPDATE user_warnings SET acknowledged_at = ? WHERE id = ? AND username = ?", [Date.now(), intIn(req.params.id, 0, 1e12, 0), me]);
      res.json({ ok: true });
    }),
  );

  /* ═════════════ Reports (any signed-in user) ═════════════ */

  const reportLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many reports — try again later." },
  });
  router.post(
    "/api/reports",
    reportLimiter,
    h(async (req, res) => {
      const me = getSessionUser(req)?.username;
      if (!me) return res.status(401).json({ ok: false, error: "Please sign in first" });
      const b = req.body || {};
      if (!content.isValidType(b.content_type)) bad("content_type is invalid");
      if (!content.isValidId(b.content_id)) bad("content_id is invalid");
      const reason = str(b.reason, { max: 60, min: 2, field: "reason" });
      const details = str(b.details ?? "", { max: 1000, field: "details" });
      const id = String(b.content_id);
      const found = await content.lookupContent(b.content_type, id).catch(() => null);
      let targetUser = found?.owner || null;
      if (!targetUser && b.target_user && USERNAME_RE.test(b.target_user)) targetUser = b.target_user;
      const r = await run(
        `INSERT OR IGNORE INTO reports(reporter, content_type, content_id, target_user, reason, details, snapshot, status, created_at)
         VALUES(?,?,?,?,?,?,?, 'open', ?)`,
        [me, b.content_type, id, targetUser, reason, details, found?.text != null ? String(found.text).slice(0, 2000) : null, Date.now()],
      );
      res.json({ ok: true, duplicate: !r.changes });
    }),
  );

  /* ═════════════ Admin: me ═════════════ */

  router.get(
    "/api/admin/me",
    h(async (req, res) => {
      const a = req.access;
      // Sidebar counters (one cheap COUNT, only for those who can act on it).
      const openReports = P.can(req, "content.moderate")
        ? Number((await get("SELECT COUNT(*) AS c FROM reports WHERE status = 'open'"))?.c || 0)
        : null;
      res.json({
        ok: true,
        counts: { openReports },
        username: a.username,
        role: a.role,
        isOwner: a.role === "owner",
        permissions: [...a.perms],
        // What this person gets in each Admin section (Staff access), with
        // any section the owner keeps to themselves (Site map) closed.
        ...(await (async () => {
          const levels = S.levelsFor(a);
          let canStaff = a.role === "owner" || a.perms.has("staff.access");
          if (a.role !== "owner") {
            const eff = sitemap.effectiveModes(await getSettings());
            for (const id of Object.keys(levels)) if (eff[`admin.${id}`] === "hidden") levels[id] = "none";
            if (eff["admin.staff"] === "hidden") canStaff = false;
          }
          return { sections: levels, canStaff };
        })()),
        catalog: P.PERMISSIONS,
        roles: P.ASSIGNABLE_ROLES,
        roleDefaults: P.ROLE_DEFAULTS,
        ownerGrantOnly: [...P.OWNER_GRANT_ONLY],
        contentTypes: content.contentTypes(),
        flags: FEATURE_FLAGS,
      });
    }),
  );

  // What needs someone now, for the console's bell and sidebar counts. Each
  // number only for staff who may open the section it belongs to.
  const attentionCache = sharedCache({ name: "admin-attention", ttlMs: 30 * 1000, tables: ["reports"] });
  router.get(
    "/api/admin/attention",
    h(async (req, res) => {
      const [reports, errors] = await Promise.all([
        P.can(req, "content.moderate")
          ? attentionCache.get("reports", async () => Number((await get("SELECT COUNT(*) AS c FROM reports WHERE status = 'open'"))?.c || 0))
          : null,
        P.can(req, "analytics.view") ? attentionCache.get("errors", () => deviceErrors.openCount({ all })) : null,
      ]);
      const seesServer = P.can(req, "analytics.view");
      // A month projected from the first minutes after a restart means nothing.
      const budget = seesServer && process.uptime() > 3600 ? dbStats.snapshot({ top: 1 }).projection : null;
      res.set("Cache-Control", "no-store");
      res.json({ ok: true, reports, deviceErrors: errors, serverErrors: seesServer ? errorCount() : null, database: budget ? { warning: !!budget.warning, share: Math.max(budget.share.reads, budget.share.writes) } : null });
    }),
  );

  /* ═════════════ Site map (src/sitemap.js) ═════════════ */

  const REPO = "https://github.com/Gurudeep306/Nexora";
  const ROOT = path.join(__dirname, "..", "..");
  function countFiles(dir, limit = 5000) {
    let n = 0;
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (n >= limit) return;
        if (e.isDirectory()) walk(path.join(d, e.name));
        else n++;
      }
    };
    try {
      walk(dir);
    } catch {
      /* unreadable: counted as 0 */
    }
    return n;
  }
  function fileInfo(rel) {
    const abs = path.join(ROOT, rel);
    let stat = null;
    try {
      stat = fs.statSync(abs);
    } catch {
      /* missing on this server */
    }
    const dir = rel.endsWith("/");
    return {
      path: rel,
      kind: dir ? "folder" : "file",
      exists: !!stat,
      files: dir && stat ? countFiles(abs) : undefined,
      url: `${REPO}/${dir ? "tree" : "blob"}/main/${rel.replace(/\/$/, "")}`,
    };
  }

  router.get(
    "/api/admin/sitemap",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const s = await getSettings();
      const chosen = sitemap.chosenModes(s);
      const effective = sitemap.effectiveModes(s);
      res.json({
        ok: true,
        modes: sitemap.MODES,
        parts: sitemap.PARTS.map((p) => ({
          id: p.id,
          label: p.label,
          parent: p.parent || null,
          core: !!p.core,
          adminSection: !!p.adminSection,
          pages: p.pages || null,
          api: p.api || null,
          note: p.note || null,
          href: p.href || null,
          mode: chosen[p.id],
          effective: effective[p.id],
          files: p.files.map(fileInfo),
        })),
      });
    }),
  );

  router.put(
    "/api/admin/sitemap/:id",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const part = sitemap.BY_ID.get(String(req.params.id));
      if (!part) return res.status(404).json({ ok: false, error: "Unknown part" });
      if (part.core) bad(`${part.label} is always on`);
      const mode = str(req.body?.mode, { max: 10, field: "mode" });
      if (!sitemap.MODES.includes(mode)) bad("Mode must be visible, staff, soon or hidden");
      const s = await getSettings();
      const before = sitemap.chosenModes(s)[part.id];
      await setSetting("site_parts", { ...s.site_parts, [part.id]: mode }, req.access.username);
      // Keep the older on/off flag in step for parts that carry one.
      if (part.flag) await setSetting("feature_flags", { ...s.feature_flags, [part.flag]: mode !== "hidden" }, req.access.username);
      await audit(req, "site.part", { targetType: "part", target: part.id, before: { mode: before }, after: { mode } });
      siteChanged();
      const next = await getSettings();
      res.json({ ok: true, effective: sitemap.effectiveModes(next), chosen: sitemap.chosenModes(next) });
    }),
  );

  /* ═════════════ Staff access (src/authz/sections.js) ═════════════ */

  // Only the owner, and admins the owner allows ("staff.access"), may open it.
  const requireStaffAccess = (req, res, next) => {
    if (req.access?.role === "owner" || req.access?.perms.has("staff.access")) return next();
    return res.status(403).json({ ok: false, code: "forbidden", error: "Only the owner, and admins the owner allows, can change staff access" });
  };
  const STAFF_SQL = `SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.team_title, ${P.ACCESS_COLUMNS}
    FROM users u
    WHERE u.role IN ('admin', 'moderator', 'owner')
       OR EXISTS (SELECT 1 FROM user_permissions p WHERE p.username = u.username AND p.granted = 1 AND p.perm <> 'early_access')
       OR EXISTS (SELECT 1 FROM staff_section_access s WHERE s.username = u.username)
    ORDER BY CASE u.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 WHEN 'moderator' THEN 2 ELSE 3 END, u.username COLLATE NOCASE`;

  function staffRow(req, row) {
    const a = P.buildAccess(row.username, row);
    return {
      username: row.username,
      display_name: row.display_name || null,
      avatar: row.avatar || defaultAvatar(row.username),
      avatar_url: row.avatar_url || null,
      role: a.role,
      title: row.team_title || null,
      chosen: a.sections,
      effective: S.levelsFor(a),
      managesStaff: a.role === "owner" || a.perms.has("staff.access"),
      // You can't change the owner, yourself, or anyone at or above your role.
      editable: a.role !== "owner" && !sameUser(req, row.username) && P.canActOn(req, row.username, a.role),
      // The owner may title themselves too ("Founder").
      titleEditable: (a.role !== "owner" && !sameUser(req, row.username) && P.canActOn(req, row.username, a.role)) || (req.access.role === "owner" && a.role === "owner"),
    };
  }
  const sameUser = (req, u) => String(req.access?.username || "").toLowerCase() === String(u).toLowerCase();

  router.get(
    "/api/admin/staff-access",
    requireStaffAccess,
    h(async (req, res) => {
      const rows = await all(STAFF_SQL);
      res.json({
        ok: true,
        sections: S.SECTIONS.map(({ id, label, group, perms }) => ({ id, label, group, perms })),
        people: rows.map((r) => staffRow(req, r)),
        isOwner: req.access.role === "owner",
      });
    }),
  );

  router.put(
    "/api/admin/staff-access/:username",
    requireStaffAccess,
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (sameUser(req, t.username)) bad("You can't change your own access");
      if (!guardTarget(req, res, t)) return;
      const section = str(req.body?.section, { max: 40, field: "section" });
      if (!S.SECTION_IDS.includes(section)) bad("Unknown section");
      const level = str(req.body?.level, { max: 10, field: "level" });
      if (level !== "default" && !S.LEVELS.includes(level)) bad("Level must be default, none, view or edit");
      // You can hand out only what you have yourself.
      if (req.access.role !== "owner" && level !== "default" && S.RANK[level] > S.RANK[S.levelFor(req.access, section)]) {
        bad("You can't give more access than you have yourself");
      }
      const before = (await get("SELECT level FROM staff_section_access WHERE username = ? AND section = ?", [t.username, section]))?.level || "default";
      if (level === "default") await run("DELETE FROM staff_section_access WHERE username = ? AND section = ?", [t.username, section]);
      else
        await run(
          `INSERT INTO staff_section_access(username, section, level, updated_by, updated_at) VALUES(?,?,?,?,?)
           ON CONFLICT(username, section) DO UPDATE SET level = excluded.level, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
          [t.username, section, level, req.access.username, Date.now()],
        );
      await audit(req, "staff.section", { targetType: "user", target: t.username, before: { section, level: before }, after: { section, level } });
      const row = await get(`SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.team_title, ${P.ACCESS_COLUMNS} FROM users u WHERE u.username = ?`, [t.username]);
      res.json({ ok: true, person: staffRow(req, row) });
    }),
  );

  // A team member's job title, shown on their profile and in Admin.
  router.put(
    "/api/admin/staff-access/:username/title",
    requireStaffAccess,
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (!(req.access.role === "owner" && t.role === "owner")) {
        if (sameUser(req, t.username)) bad("You can't change your own title");
        if (!guardTarget(req, res, t)) return;
      }
      const raw = typeof req.body?.title === "string" ? req.body.title : "";
      const title = raw.replace(/\s+/g, " ").trim();
      if (title.length > 40) bad("Keep the title to 40 characters");
      if (/[<>]/.test(title)) bad("Titles can't contain < or >");
      const before = (await get("SELECT team_title FROM users WHERE username = ?", [t.username]))?.team_title || null;
      await run("UPDATE users SET team_title = ? WHERE username = ?", [title || null, t.username]);
      await audit(req, "staff.title", { targetType: "user", target: t.username, before: { title: before }, after: { title: title || null } });
      const row = await get(`SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.team_title, ${P.ACCESS_COLUMNS} FROM users u WHERE u.username = ?`, [t.username]);
      res.json({ ok: true, person: staffRow(req, row) });
    }),
  );

  // Let an admin open Staff access too (for people below them). The owner only.
  router.put(
    "/api/admin/staff-access/:username/top",
    requireOwner,
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (t.role === "owner") bad("The owner already has every permission");
      const on = bool(req.body?.on, "on");
      if (on && t.role !== "admin") bad("Only admins can be allowed to manage staff access");
      if (on) {
        await run(
          `INSERT INTO user_permissions(username, perm, granted, granted_by, created_at) VALUES(?, 'staff.access', 1, ?, ?)
           ON CONFLICT(username, perm) DO UPDATE SET granted = 1, granted_by = excluded.granted_by, created_at = excluded.created_at`,
          [t.username, req.access.username, Date.now()],
        );
      } else await run("DELETE FROM user_permissions WHERE username = ? AND perm = 'staff.access'", [t.username]);
      await audit(req, on ? "staff.manage.grant" : "staff.manage.revoke", { targetType: "user", target: t.username, after: { staffAccess: on } });
      const row = await get(`SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.team_title, ${P.ACCESS_COLUMNS} FROM users u WHERE u.username = ?`, [t.username]);
      res.json({ ok: true, person: staffRow(req, row) });
    }),
  );

  /* ═════════════ Overview ═════════════ */

  router.get(
    "/api/admin/overview",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      // The heavy counts are shared for a minute (src/admin-insights.js); what needs someone now is read fresh.
      const [o, reports] = await Promise.all([
        insights.overview({ all, get }, { days: req.query.days }),
        get("SELECT COUNT(*) AS c FROM reports WHERE status = 'open'"),
      ]);
      const online = realtime?.online?.() || null;
      res.json({
        ok: true,
        ...o,
        totals: { ...o.totals, open_reports: Number(reports?.c || 0), online: online ? online.length : null, errors24h: errorCount() },
        recentSignups: o.recentSignups.map((u) => ({ ...u, role: P.effectiveRole(u.username, u.role) })),
        online: online ? online.slice(0, 50) : null,
      });
    }),
  );

  // Do new members come back, what they do, and the subjects practised (kept for ten minutes).
  router.get(
    "/api/admin/overview/insights",
    requirePerm("analytics.view"),
    h(async (_req, res) => {
      res.json({ ok: true, ...(await insights.insights({ all, get })) });
    }),
  );

  /* ═════════════ Database usage (Turso quota) ═════════════ */

  // Rows read / written since boot, the top statements and a monthly
  // projection against the free-plan quota (src/db-stats.js). Costs no query.
  router.get(
    "/api/admin/db-stats",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      const top = intIn(req.query.top, 1, 200, 25);
      res.json({ ok: true, ...dbStats.snapshot({ top }) });
    }),
  );

  /* ═════════════ Users ═════════════ */

  /**
   * The Users list filters (q, role, status, joined, active, seen, sort) as SQL, shared by the list
   * and the CSV export so an export of "the filtered" is exactly what the table shows.
   */
  function userFilter(req) {
    const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 60) : "";
    const where = [];
    const args = [];
    if (q) {
      where.push("(u.username LIKE ? OR u.display_name LIKE ? OR u.email LIKE ?)");
      args.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    const role = String(req.query.role || "");
    if (role === "owner") {
      where.push("u.username = ? COLLATE NOCASE");
      args.push(P.ownerUsername() || "");
    } else if (["admin", "moderator", "member", "teacher"].includes(role)) {
      where.push(role === "member" ? "(u.role IS NULL OR u.role = 'member')" : "u.role = ?");
      if (role !== "member") args.push(role);
    }
    if (role === "staff") {
      where.push("(u.role IN ('admin', 'moderator') OR u.username = ? COLLATE NOCASE)");
      args.push(P.ownerUsername() || "");
    }
    const status = String(req.query.status || "");
    if (status === "banned") where.push(ACTIVE_BAN_EXISTS);
    if (status === "active") where.push(`NOT ${ACTIVE_BAN_EXISTS}`);
    if (status === "verified") where.push("u.verified = 1");
    if (status === "early") {
      where.push("EXISTS (SELECT 1 FROM user_permissions p WHERE p.username = u.username AND p.perm = 'early_access' AND p.granted = 1)");
    }
    const joined = intIn(req.query.joined, 0, 3650, 0);
    if (joined) {
      where.push("u.created_at >= ?");
      args.push(`${day(joined - 1)}T00:00:00.000Z`);
    }
    const active = intIn(req.query.active, 0, 3650, 0);
    if (active) {
      where.push("EXISTS (SELECT 1 FROM user_daily_active a WHERE a.username = u.username AND a.day >= ?)");
      args.push(day(active - 1));
    }
    const sorts = {
      joined: "u.created_at DESC",
      seen: "u.last_seen IS NULL, u.last_seen DESC",
      name: "u.username COLLATE NOCASE ASC",
    };
    const order = sorts[req.query.sort] || sorts.joined;
    const seen = intIn(req.query.seen, 0, 3650, 0);
    if (seen) {
      where.push("u.last_seen >= ?");
      args.push(new Date(Date.now() - seen * 86400000).toISOString());
    }
    // Away for this many days or more (or never seen).
    const away = intIn(req.query.away, 0, 3650, 0);
    if (away) {
      where.push("(u.last_seen IS NULL OR u.last_seen < ?)");
      args.push(new Date(Date.now() - away * 86400000).toISOString());
    }
    return { where, args, order };
  }

  router.get(
    "/api/admin/users",
    requirePerm("users.view"),
    h(async (req, res) => {
      const { where, args, order } = userFilter(req);
      const limit = intIn(req.query.limit, 1, 200, 50);
      const offset = intIn(req.query.offset, 0, 1e7, 0);
      const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
      const showEmail = P.can(req, "users.manage");
      const [rows, count] = await Promise.all([
        all(
          `SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.bio, u.role, u.verified, u.status,
                  u.last_seen, u.created_at, u.auth_provider${showEmail ? ", u.email" : ""},
                  ${ACTIVE_BAN_SQL} AS ban,
                  (SELECT group_concat(p.perm || '=' || p.granted) FROM user_permissions p WHERE p.username = u.username) AS perms
             FROM users u ${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`,
          [...args, limit, offset],
        ),
        get(`SELECT COUNT(*) AS c FROM users u ${whereSql}`, args),
      ]);
      res.json({
        ok: true,
        total: Number(count?.c || 0),
        users: rows.map((r) => {
          const role = P.effectiveRole(r.username, r.role);
          const overrides = (r.perms || "").split(",").filter(Boolean);
          return {
            ...r,
            role,
            verified: !!r.verified,
            ban: parseBan(r.ban),
            perms: undefined,
            earlyAccess: P.permissionsFor(role, Object.fromEntries(overrides.map((x) => [x.split("=")[0], x.endsWith("=1")]))).has("early_access"),
          };
        }),
      });
    }),
  );

  router.get(
    "/api/admin/users/:username",
    requirePerm("users.view"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const u = t.username;
      const showAudit = P.can(req, "audit.view");
      const [full, stats, submissions, sessions, bans, warnings, history, activeDays] = await Promise.all([
        get("SELECT username, display_name, avatar, avatar_url, bio, status, last_seen, created_at, auth_provider, email FROM users WHERE username = ?", [u]),
        get(
          `SELECT
            (SELECT COUNT(*) FROM progress WHERE username = ? AND status = 'solved') AS solved,
            (SELECT COALESCE(SUM(xp_earned), 0) FROM progress WHERE username = ?) AS xp,
            (SELECT COUNT(*) FROM submissions WHERE username = ?) AS submissions,
            (SELECT COUNT(*) FROM gate_attempts WHERE username = ?) AS gate_attempts,
            (SELECT COALESCE(SUM(tokens), 0) FROM ai_usage WHERE username = ?) AS ai_tokens,
            (SELECT COUNT(*) FROM friendships WHERE (from_user = ? OR to_user = ?) AND status = 'accepted') AS friends,
            (SELECT COUNT(*) FROM reports WHERE target_user = ?) AS reports_against`,
          [u, u, u, u, u, u, u, u],
        ),
        all(
          `SELECT s.id, s.verdict, s.language, s.submitted_at, p.title AS title
             FROM submissions s LEFT JOIN problems p ON p.id = s.problem_rowid
            WHERE s.username = ? ORDER BY s.id DESC LIMIT 10`,
          [u],
        ).catch(() => []),
        all("SELECT sid, expires FROM sessions WHERE json_extract(sess, '$.user.username') = ? ORDER BY expires DESC LIMIT 20", [u]),
        all("SELECT id, kind, reason, expires_at, created_by, created_at, lifted_at, lifted_by FROM user_bans WHERE username = ? ORDER BY id DESC LIMIT 20", [u]),
        all("SELECT id, reason, created_by, created_at, acknowledged_at FROM user_warnings WHERE username = ? ORDER BY id DESC LIMIT 20", [u]),
        showAudit
          ? all("SELECT id, actor, actor_role, action, before, after, created_at FROM audit_log WHERE target = ? ORDER BY id DESC LIMIT 20", [u])
          : Promise.resolve([]),
        all("SELECT day FROM user_daily_active WHERE username = ? AND day >= ? ORDER BY day", [u, day(29)]),
      ]);
      const overrides = {};
      for (const part of (t.perms || "").split(",").filter(Boolean)) {
        const [k, v] = part.split("=");
        overrides[k] = v === "1";
      }
      const myRank = P.rankOf(req.access.role);
      res.json({
        ok: true,
        user: {
          ...full,
          email: P.can(req, "users.manage") ? full.email : undefined,
          role: t.role,
          verified: !!t.verified,
        },
        stats,
        overrides,
        permissions: [...P.permissionsFor(t.role, overrides)],
        submissions,
        sessions: sessions.map((s) => ({ id: sidTag(s.sid), expires: s.expires })),
        bans: bans.map((b) => ({ ...b, active: !b.lifted_at && (!b.expires_at || b.expires_at > Date.now()) })),
        warnings,
        history: history.filter((x) => req.access.role === "owner" || P.rankOf(x.actor_role) < myRank || x.actor === req.access.username),
        activeDays: activeDays.map((r) => r.day),
        online: realtime?.online?.()?.includes(u) ?? null,
        canAct: P.canActOn(req, u, t.role),
      });
    }),
  );

  async function changeRole(req, res) {
    const t = await loadTarget(req, res);
    if (!t) return;
    const role = req.body?.role;
    if (!P.ASSIGNABLE_ROLES.includes(role)) bad("role must be member, moderator or admin");
    if (!guardTarget(req, res, t)) return;
    if (!P.canAssignRole(req, role)) {
      return res.status(403).json({
        ok: false,
        code: "rank",
        error: role === "admin" ? "Only the owner can make admins" : "You can only assign roles below your own",
      });
    }
    if (t.role === role) return res.json({ ok: true, role, unchanged: true });
    await run("UPDATE users SET role = ? WHERE username = ?", [role, t.username]);
    await audit(req, "user.role", { targetType: "user", target: t.username, before: { role: t.role }, after: { role } });
    invalidateBadges();
    res.json({ ok: true, role });
  }
  router.post("/api/admin/users/:username/role", requirePerm("users.manage"), h(changeRole));
  // Legacy endpoint (body: { targetUser, role }).
  router.post(
    "/api/admin/set-role",
    requirePerm("users.manage"),
    h(async (req, res) => {
      req.params.username = String(req.body?.targetUser || "");
      return changeRole(req, res);
    }),
  );

  router.put(
    "/api/admin/users/:username/permissions",
    requirePerm("users.manage"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const grants = req.body?.grants;
      if (!grants || typeof grants !== "object" || Array.isArray(grants)) bad("grants must be an object");
      const entries = Object.entries(grants);
      if (!entries.length || entries.length > P.PERMISSION_KEYS.length) bad("grants is empty");
      for (const [perm, v] of entries) {
        if (!P.PERMISSION_KEYS.includes(perm)) bad(`unknown permission ${perm}`);
        if (v !== true && v !== false && v !== null) bad(`${perm} must be true, false or null`);
      }
      if (!guardTarget(req, res, t)) return;
      const denied = entries.filter(([perm]) => !P.canGrantPerm(req, perm)).map(([perm]) => perm);
      if (denied.length) {
        return res.status(403).json({
          ok: false,
          code: "grant",
          error: denied.some((d) => P.OWNER_GRANT_ONLY.has(d))
            ? "Only the owner can grant site settings"
            : `You can't grant permissions you don't have: ${denied.join(", ")}`,
        });
      }
      const before = {};
      for (const part of (t.perms || "").split(",").filter(Boolean)) {
        const [k, v] = part.split("=");
        before[k] = v === "1";
      }
      const now = Date.now();
      const me = req.access.username;
      await runBatch(
        entries.map(([perm, v]) =>
          v === null
            ? ["DELETE FROM user_permissions WHERE username = ? AND perm = ?", [t.username, perm]]
            : [
                `INSERT INTO user_permissions(username, perm, granted, granted_by, created_at) VALUES(?,?,?,?,?)
                 ON CONFLICT(username, perm) DO UPDATE SET granted = excluded.granted, granted_by = excluded.granted_by, created_at = excluded.created_at`,
                [t.username, perm, v ? 1 : 0, me, now],
              ],
        ),
      );
      const after = { ...before };
      for (const [perm, v] of entries) {
        if (v === null) delete after[perm];
        else after[perm] = v;
      }
      await audit(req, "user.permissions", { targetType: "user", target: t.username, before, after });
      res.json({ ok: true, overrides: after, permissions: [...P.permissionsFor(t.role, after)] });
    }),
  );

  router.post(
    "/api/admin/users/:username/ban",
    requirePerm("users.ban"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const b = req.body || {};
      const kind = b.kind === "suspend" ? "suspend" : b.kind === "ban" ? "ban" : bad("kind must be ban or suspend");
      const reason = str(b.reason, { max: 500, min: 3, field: "reason" });
      let expiresAt = null;
      if (kind === "suspend") {
        const hours = Number(b.hours);
        if (!Number.isFinite(hours) || hours < 1 || hours > 24 * 365) bad("hours must be between 1 and 8760");
        expiresAt = Date.now() + Math.round(hours * 3600000);
      }
      if (!guardTarget(req, res, t)) return;
      await run(
        "UPDATE user_bans SET lifted_at = ?, lifted_by = ? WHERE username = ? AND lifted_at IS NULL",
        [Date.now(), `${req.access.username} (replaced)`, t.username],
      );
      await run(
        "INSERT INTO user_bans(username, kind, reason, expires_at, created_by, created_at) VALUES(?,?,?,?,?,?)",
        [t.username, kind, reason, expiresAt, req.access.username, Date.now()],
      );
      await signOutEverywhere(t.username);
      await audit(req, `user.${kind}`, {
        targetType: "user",
        target: t.username,
        after: { kind, reason, until: expiresAt ? new Date(expiresAt).toISOString() : null },
      });
      res.json({ ok: true, ban: { kind, reason, until: expiresAt ? new Date(expiresAt).toISOString() : null } });
    }),
  );

  router.post(
    "/api/admin/users/:username/unban",
    requirePerm("users.ban"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (!guardTarget(req, res, t)) return;
      const r = await run("UPDATE user_bans SET lifted_at = ?, lifted_by = ? WHERE username = ? AND lifted_at IS NULL", [
        Date.now(),
        req.access.username,
        t.username,
      ]);
      if (r.changes) await audit(req, "user.unban", { targetType: "user", target: t.username, before: { banned: true }, after: { banned: false } });
      res.json({ ok: true, lifted: r.changes });
    }),
  );

  router.post(
    "/api/admin/users/:username/signout",
    requirePerm("users.manage"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (!guardTarget(req, res, t)) return;
      await signOutEverywhere(t.username);
      await audit(req, "user.signout", { targetType: "user", target: t.username });
      res.json({ ok: true });
    }),
  );

  // A one-time password reset link for this member (24 hours), to send them
  // however staff like. Works whether or not email is set up.
  router.post(
    "/api/admin/users/:username/reset-link",
    requirePerm("users.manage"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (!guardTarget(req, res, t)) return;
      const { token, expiresAt } = await createResetToken(t.username, { ttl: STAFF_TTL, by: req.access?.username || null });
      const c = deployConfig();
      await audit(req, "user.reset_link", { targetType: "user", target: t.username });
      res.json({ ok: true, link: `${c.publicUrl || c.appUrl}/reset/${token}`, expiresAt });
    }),
  );

  /* ── Email (password reset links): Brevo or Resend, key sealed ── */
  router.get(
    "/api/admin/site/email",
    requirePerm("site.settings"),
    h(async (_req, res) => res.json({ ok: true, email: await email.emailSettings() })),
  );
  router.put(
    "/api/admin/site/email",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const b = req.body && typeof req.body === "object" ? req.body : {};
      const before = await email.emailSettings();
      let after;
      try {
        after = await email.saveEmailSettings(
          { provider: typeof b.provider === "string" ? b.provider : null, fromEmail: b.fromEmail, fromName: b.fromName, apiKey: b.apiKey },
          req.access?.username || null,
        );
      } catch (e) {
        if (e.status === 400) return res.status(400).json({ ok: false, error: e.message });
        throw e;
      }
      const shown = (x) => ({ provider: x.provider, fromEmail: x.fromEmail, fromName: x.fromName, keyLast4: x.keyLast4 });
      await audit(req, "site.email", { targetType: "site", target: "email", before: shown(before), after: shown(after) });
      res.json({ ok: true, email: after });
    }),
  );
  router.post(
    "/api/admin/site/email/test",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const to = typeof req.body?.to === "string" ? req.body.to.trim() : "";
      try {
        const settings = await email.emailSettings();
        await email.sendEmail({ to, ...email.testEmail({ provider: settings.provider }) });
      } catch (e) {
        return res.status(400).json({ ok: false, error: e.message });
      }
      await audit(req, "site.email_test", { targetType: "site", target: "email" });
      res.json({ ok: true });
    }),
  );

  router.post(
    "/api/admin/users/:username/reset",
    requirePerm("users.manage"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const fields = Array.isArray(req.body?.fields) ? req.body.fields.filter((f) => f === "avatar" || f === "bio") : [];
      if (!fields.length) bad("fields must include avatar and/or bio");
      if (!guardTarget(req, res, t, { allowOwnerSelf: true })) return;
      const sets = [];
      const args = [];
      if (fields.includes("avatar")) {
        sets.push("avatar = ?", "avatar_url = NULL");
        args.push(defaultAvatar(t.username)); // the user's default from the avatar set
      }
      if (fields.includes("bio")) sets.push("bio = ''");
      await run(`UPDATE users SET ${sets.join(", ")} WHERE username = ?`, [...args, t.username]);
      await audit(req, "user.reset", {
        targetType: "user",
        target: t.username,
        before: { avatar: t.avatar, avatar_url: t.avatar_url, bio: t.bio },
        after: { fields },
      });
      res.json({ ok: true });
    }),
  );

  router.post(
    "/api/admin/users/:username/verify",
    requirePerm("users.verify"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const verified = bool(req.body?.verified, "verified");
      if (!guardTarget(req, res, t, { allowOwnerSelf: true })) return;
      await run("UPDATE users SET verified = ? WHERE username = ?", [verified ? 1 : 0, t.username]);
      await audit(req, verified ? "user.verify" : "user.unverify", {
        targetType: "user",
        target: t.username,
        before: { verified: !!t.verified },
        after: { verified },
      });
      invalidateBadges();
      res.json({ ok: true, verified });
    }),
  );

  router.post(
    "/api/admin/users/:username/early-access",
    requirePerm("users.verify"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const enabled = bool(req.body?.enabled, "enabled");
      if (!P.canGrantPerm(req, "early_access")) return res.status(403).json({ ok: false, error: "You can't grant early access" });
      if (!guardTarget(req, res, t)) return;
      if (enabled) {
        await run(
          `INSERT INTO user_permissions(username, perm, granted, granted_by, created_at) VALUES(?, 'early_access', 1, ?, ?)
           ON CONFLICT(username, perm) DO UPDATE SET granted = 1, granted_by = excluded.granted_by, created_at = excluded.created_at`,
          [t.username, req.access.username, Date.now()],
        );
      } else {
        await run("DELETE FROM user_permissions WHERE username = ? AND perm = 'early_access'", [t.username]);
      }
      await audit(req, enabled ? "user.early_access.grant" : "user.early_access.revoke", { targetType: "user", target: t.username, after: { earlyAccess: enabled } });
      res.json({ ok: true, enabled });
    }),
  );

  router.post(
    "/api/admin/users/:username/warn",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      const reason = str(req.body?.reason, { max: 500, min: 3, field: "reason" });
      if (!guardTarget(req, res, t)) return;
      const r = await run("INSERT INTO user_warnings(username, reason, created_by, created_at) VALUES(?,?,?,?)", [
        t.username,
        reason,
        req.access.username,
        Date.now(),
      ]);
      realtime?.emitToUser?.(t.username, "site:warning", { id: r.lastID, reason });
      await audit(req, "user.warn", { targetType: "user", target: t.username, after: { reason } });
      res.json({ ok: true, id: r.lastID });
    }),
  );

  router.delete(
    "/api/admin/users/:username",
    requireOwner,
    h(async (req, res) => {
      const t = await loadTarget(req, res);
      if (!t) return;
      if (req.body?.confirm !== t.username) bad("Type the username exactly to confirm");
      if (!guardTarget(req, res, t)) return;
      const u = t.username;
      await signOutEverywhere(u);
      await runBatch(
        [
          "user_permissions",
          "staff_section_access",
          "user_warnings",
          "bookmarks",
          "ai_user_chats",
          "user_daily_active",
          "user_achievements",
        ].map((table) => [`DELETE FROM ${table} WHERE username = ?`, [u]]),
      ).catch(() => {});
      // Nexora Engineering keys its rows by user_id (the username).
      await runBatch(ENG_TABLES.map((table) => [`DELETE FROM ${table} WHERE user_id = ?`, [u]])).catch(() => {});
      await run("DELETE FROM learn_answers WHERE username = ?", [u]).catch(() => {});
      await run("DELETE FROM friendships WHERE from_user = ? OR to_user = ?", [u, u]).catch(() => {});
      await run("DELETE FROM users WHERE username = ?", [u]);
      await audit(req, "user.delete", { targetType: "user", target: u, before: { role: t.role, display_name: t.display_name } });
      invalidateBadges();
      res.json({ ok: true });
    }),
  );

  /* ═════════════ Site ═════════════ */

  router.get(
    "/api/admin/site",
    requirePerm("site.settings"),
    h(async (_req, res) => {
      const s = await getSettings();
      const [allowlist, early] = await Promise.all([
        all("SELECT entry, note, created_by, created_at FROM access_allowlist ORDER BY created_at DESC LIMIT 500"),
        all(
          `SELECT u.username, u.display_name, u.avatar, u.avatar_url, u.role, p.granted_by, p.created_at
             FROM user_permissions p JOIN users u ON u.username = p.username
            WHERE p.perm = 'early_access' AND p.granted = 1 ORDER BY p.created_at DESC LIMIT 500`,
        ),
      ]);
      res.json({
        ok: true,
        settings: s,
        privateActive: privateModeActive(s),
        ownerSource: ownerSource(),
        allowlist,
        earlyAccess: early,
        // What is set up outside this page, read-only (Settings → Integrations).
        integrations: {
          google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
          github: !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
          push: !!(await get("SELECT 1 AS x FROM site_settings WHERE key = 'push_vapid'").catch(() => null)),
        },
      });
    }),
  );

  const siteChanged = () => realtime?.broadcast?.("site:update", {});

  router.put(
    "/api/admin/site/private-mode",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).private_mode;
      const enabled = bool(req.body?.enabled, "enabled");
      const message = req.body?.message === undefined ? before.message : str(req.body.message, { max: 280, field: "message" });
      const after = { enabled, message };
      await setSetting("private_mode", after, req.access.username);
      await audit(req, "site.private_mode", { targetType: "site", target: "private_mode", before, after });
      siteChanged();
      res.json({ ok: true, private_mode: after });
    }),
  );

  router.put(
    "/api/admin/site/registrations",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).registrations;
      const after = { open: bool(req.body?.open, "open") };
      await setSetting("registrations", after, req.access.username);
      await audit(req, "site.registrations", { targetType: "site", target: "registrations", before, after });
      siteChanged();
      res.json({ ok: true, registrations: after });
    }),
  );

  router.put(
    "/api/admin/site/flags",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).feature_flags;
      const b = req.body || {};
      const after = { ...before };
      let touched = 0;
      for (const f of FEATURE_FLAGS) {
        if (b[f] !== undefined) {
          after[f] = bool(b[f], f);
          touched++;
        }
      }
      if (!touched) bad(`send at least one of ${FEATURE_FLAGS.join(", ")}`);
      await setSetting("feature_flags", after, req.access.username);
      // The Site map is the same switch: an on/off here sets the part too.
      const s0 = await getSettings();
      const parts = { ...s0.site_parts };
      for (const p of sitemap.PARTS) if (p.flag && b[p.flag] !== undefined) parts[p.id] = after[p.flag] ? "visible" : "hidden";
      await setSetting("site_parts", parts, req.access.username);
      await audit(req, "site.feature_flags", { targetType: "site", target: "feature_flags", before, after });
      siteChanged();
      res.json({ ok: true, feature_flags: after });
    }),
  );

  router.put(
    "/api/admin/site/maintenance",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).maintenance;
      const b = req.body || {};
      // `full` and `backBy` are optional: saving the banner keeps them as they are.
      let backBy = before.backBy;
      if (b.backBy !== undefined) {
        backBy = b.backBy === null || b.backBy === "" ? null : parseBackBy(str(b.backBy, { max: 40, field: "backBy" }));
        if (b.backBy && !backBy) bad("backBy must be a date and time");
        if (backBy && Date.parse(backBy) > Date.now() + 14 * 24 * 3600 * 1000) bad("backBy must be within 14 days");
      }
      const after = {
        enabled: bool(b.enabled, "enabled"),
        message: str(b.message ?? "", { max: 280, field: "message" }),
        full: b.full === undefined ? before.full : bool(b.full, "full"),
        backBy,
      };
      await setSetting("maintenance", after, req.access.username);
      await audit(req, "site.maintenance", { targetType: "site", target: "maintenance", before, after });
      siteChanged();
      res.json({ ok: true, maintenance: after });
    }),
  );

  router.put(
    "/api/admin/site/default-style",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).default_style;
      const v = req.body?.style;
      const after = v === null || v === "" || v === undefined ? null : str(v, { max: 40, field: "style" });
      if (after !== null && !/^[a-z-]{2,40}$/.test(after)) bad("Unknown style");
      await setSetting("default_style", after, req.access.username);
      await audit(req, "site.default_style", { targetType: "site", target: "default_style", before, after });
      siteChanged();
      res.json({ ok: true, default_style: after });
    }),
  );

  // The Nexora Ink switch (docs/redesign/07 §1): off, staff or on.
  router.put(
    "/api/admin/site/ui-ink",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).ui_ink;
      const after = req.body?.mode;
      if (after !== "off" && after !== "staff" && after !== "on") bad("mode must be off, staff or on");
      await setSetting("ui_ink", after, req.access.username);
      await audit(req, "site.ui_ink", { targetType: "site", target: "ui_ink", before, after });
      siteChanged();
      res.json({ ok: true, ui_ink: after });
    }),
  );

  const MATS = new Set(["frost", "glass", "sand", "marble", "metal", "linen", "blueprint", "ceramic"]);
  const strength = (v) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(3, Math.round(v * 20) / 20)) : 1.5);
  router.put(
    "/api/admin/site/theme-config",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).theme_config;
      const b = req.body && typeof req.body === "object" ? req.body : {};
      const pick = (k, max = 40) => (typeof b[k] === "string" && /^[a-z0-9-]{1,40}$/.test(b[k]) ? b[k].slice(0, max) : undefined);
      const after = {
        style: "nexora",
        mode: b.mode === "light" || b.mode === "dark" ? b.mode : "dark",
        accent: pick("accent") || "theme",
        ink: pick("ink") || "theme",
        uiFont: pick("uiFont") || "theme",
        headingFont: pick("headingFont") || "theme",
        readFont: pick("readFont") || "theme",
        codeFont: pick("codeFont") || "jetbrains",
        textSize: pick("textSize") || "default",
        corners: pick("corners") || "theme",
        tabStyle: pick("tabStyle") || "theme",
        enforceForAll: !!b.enforceForAll,
        // Box material per mode and its texture strength (client theme/materialLayers.ts).
        matDark: MATS.has(b.matDark) ? b.matDark : "frost",
        matLight: MATS.has(b.matLight) ? b.matLight : "frost",
        matDarkStrength: strength(b.matDarkStrength),
        matLightStrength: strength(b.matLightStrength),
      };
      await setSetting("theme_config", after, req.access.username);
      await setSetting("default_style", "nexora", req.access.username);
      await audit(req, "site.theme_config", { targetType: "site", target: "theme_config", before, after });
      siteChanged();
      res.json({ ok: true, themeConfig: after });
    }),
  );

  // The iCloud link of the iPad Notes Shortcut (docs/hand/NOTES_SHORTCUT.md); empty removes it.
  router.put(
    "/api/admin/site/notes-shortcut",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const before = (await getSettings()).notes_shortcut_url;
      const v = req.body?.url;
      const after = v === null || v === "" || v === undefined ? null : str(v, { max: 200, field: "url" }).trim();
      if (after !== null && !NOTES_SHORTCUT_RE.test(after)) bad("Paste the iCloud link of the shortcut: https://www.icloud.com/shortcuts/…");
      await setSetting("notes_shortcut_url", after, req.access.username);
      await audit(req, "site.notes_shortcut", { targetType: "site", target: "notes_shortcut_url", before, after });
      res.json({ ok: true, notes_shortcut_url: after });
    }),
  );

  router.post(
    "/api/admin/site/allowlist",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const entry = str(req.body?.entry, { max: 254, min: 2, field: "entry" });
      if (!USERNAME_RE.test(entry) && !EMAIL_RE.test(entry)) bad("entry must be a username or an email address");
      const note = str(req.body?.note ?? "", { max: 200, field: "note" });
      await run(
        `INSERT INTO access_allowlist(entry, note, created_by, created_at) VALUES(?,?,?,?)
         ON CONFLICT(entry) DO UPDATE SET note = excluded.note`,
        [entry, note, req.access.username, Date.now()],
      );
      await audit(req, "site.allowlist.add", { targetType: "allowlist", target: entry, after: { note } });
      res.json({ ok: true });
    }),
  );

  router.delete(
    "/api/admin/site/allowlist/:entry",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const entry = String(req.params.entry || "").slice(0, 254);
      const r = await run("DELETE FROM access_allowlist WHERE entry = ?", [entry]);
      if (r.changes) await audit(req, "site.allowlist.remove", { targetType: "allowlist", target: entry, before: { entry } });
      res.json({ ok: true, removed: r.changes });
    }),
  );

  /* ═════════════ Live: how rooms connect, keys, limits ═════════════ */

  const liveCfg = require("../live/config");
  /** Rooms open right now, for the Rooms tab. */
  const liveRoomsNow = async () => {
    const list = [...require("../live/state").rooms.values()];
    if (!list.length) return [];
    const rows = await all(`SELECT id, code, title, host, mode, is_call, created_at FROM live_rooms WHERE code IN (${list.map(() => "?").join(",")})`, list.map((r) => r.code)).catch(() => []);
    const byCode = new Map(rows.map((r) => [r.code, r]));
    return list
      .filter((r) => byCode.has(r.code))
      .map((r) => {
        const row = byCode.get(r.code);
        const ppl = new Set([...r.peers.values()].map((p) => p.username));
        return { code: r.code, title: row.title, host: row.host, mode: row.mode, call: !!row.is_call, transport: r.transport, devices: r.peers.size, people: ppl.size, startedAt: r.startedAt };
      })
      .sort((a, b) => b.devices - a.devices);
  };
  const liveView = async () => {
    const c = await liveCfg.loadConfig();
    const used = await liveCfg.usage();
    const now = await liveCfg.chooseTransport();
    const envLk = !!(process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET);
    return {
      provider: c.provider,
      active: now.kind, // what a room opened now would use
      overLimit: !!now.over,
      cloudflare: c.cloudflare ? { appId: c.cloudflare.appId, last4: c.cloudflare.last4 || "", test: c.cloudflare.test || null } : null,
      livekit: c.livekit ? { url: c.livekit.url, key: c.livekit.key, last4: c.livekit.last4 || "", test: c.livekit.test || null } : envLk ? { url: process.env.LIVEKIT_URL, key: "", last4: "", test: null, fromEnv: true } : null,
      maxPeople: c.maxPeople,
      monthlyGb: c.monthlyGb,
      livekitMinutes: c.livekitMinutes,
      simulcast: c.simulcast,
      lkOver: !!now.lkOver,
      minutes: await liveCfg.minutes(),
      minutesHistory: await liveCfg.minutesHistory(),
      // What each way of connecting allows (published plans; see the links in Admin).
      limits: {
        cloudflare: { freeGb: 1000, pricePerGb: 0.05, note: "Free 1,000 GB a month (shared by Cloudflare's SFU and TURN), then $0.05 per GB." },
        livekit: { freeMinutes: 5000, concurrent: 100, note: "LiveKit Cloud's free Build plan: about 5,000 connection minutes a month and 100 people at once; when reached, new joins fail until next month." },
        direct: { devices: require("../live/media").MESH_MAX, note: "Browsers connect to each other: up to 5 devices a room, no cost." },
      },
      recording: c.recording,
      calls: c.calls,
      tablets: c.tablets,
      usage: { month: new Date().toISOString().slice(0, 7), bytes: used, history: await liveCfg.history() },
      live: await liveRoomsNow(),
    };
  };

  router.get("/api/admin/live", requirePerm("site.settings"), h(async (_req, res) => res.json({ ok: true, ...(await liveView()) })));

  router.put(
    "/api/admin/live",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const b = req.body || {};
      const c = await liveCfg.loadConfig();
      const next = { ...c };
      if (b.provider !== undefined) {
        if (!liveCfg.PROVIDERS.has(b.provider)) bad("Unknown way to connect");
        next.provider = b.provider;
      }
      for (const k of ["maxPeople", "monthlyGb", "livekitMinutes"]) if (b[k] !== undefined) next[k] = Number(b[k]);
      for (const k of ["recording", "calls", "tablets", "simulcast"]) if (b[k] !== undefined) next[k] = !!b[k];
      await liveCfg.saveConfig(next, req.access.username);
      await audit(req, "live.settings", { targetType: "live", target: "settings", after: { provider: next.provider, maxPeople: next.maxPeople, monthlyGb: next.monthlyGb, livekitMinutes: next.livekitMinutes, recording: next.recording, calls: next.calls, tablets: next.tablets } });
      res.json({ ok: true, ...(await liveView()) });
    }),
  );

  // Keys are tested before they are kept; a wrong key is never saved.
  router.put(
    "/api/admin/live/cloudflare",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const b = req.body || {};
      const appId = str(b.appId, { max: 64, min: 8, field: "App ID" }).trim();
      if (!/^[A-Za-z0-9_-]+$/.test(appId)) bad("The App ID has letters and numbers only.");
      const c = await liveCfg.loadConfig();
      const secretIn = String(b.secret || "").trim();
      const secret = secretIn || (c.cloudflare?.appId === appId && c.cloudflare?.secret ? require("../vault").open(c.cloudflare.secret) : "");
      if (!secret) bad("Paste the app's API token.");
      if (secret.length > 400) bad("That token is too long.");
      const t = await liveCfg.testCloudflare(appId, secret);
      if (!t.ok) bad(`Cloudflare did not accept these: ${t.error}`);
      const sealed = secretIn ? liveCfg.newSecret(secretIn) : { secret: c.cloudflare.secret, last4: c.cloudflare.last4 };
      await liveCfg.saveConfig({ ...c, cloudflare: { appId, ...sealed, test: { ok: true, at: Date.now(), ms: t.ms } } }, req.access.username);
      await audit(req, "live.cloudflare.set", { targetType: "live", target: "cloudflare", after: { appId, last4: sealed.last4 } });
      res.json({ ok: true, ...(await liveView()) });
    }),
  );

  router.put(
    "/api/admin/live/livekit",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const b = req.body || {};
      const url = str(b.url, { max: 300, min: 8, field: "URL" }).trim().replace(/\/+$/, "");
      if (!/^wss?:\/\/[^\s/]+/.test(url)) bad("The LiveKit URL starts with wss://");
      const key = str(b.key, { max: 100, min: 3, field: "API key" }).trim();
      const c = await liveCfg.loadConfig();
      const secretIn = String(b.secret || "").trim();
      const secret = secretIn || (c.livekit?.key === key && c.livekit?.secret ? require("../vault").open(c.livekit.secret) : "");
      if (!secret) bad("Paste the API secret.");
      const lk = { url, key, secret, http: url.replace(/^ws(s?):\/\//, "http$1://") };
      const t = await liveCfg.testLivekit(lk);
      if (!t.ok) bad(`LiveKit did not accept these: ${t.error}`);
      const sealed = secretIn ? liveCfg.newSecret(secretIn) : { secret: c.livekit.secret, last4: c.livekit.last4 };
      await liveCfg.saveConfig({ ...c, livekit: { url, key, ...sealed, test: { ok: true, at: Date.now(), ms: t.ms } } }, req.access.username);
      await audit(req, "live.livekit.set", { targetType: "live", target: "livekit", after: { url, key, last4: sealed.last4 } });
      res.json({ ok: true, ...(await liveView()) });
    }),
  );

  router.delete(
    "/api/admin/live/:which(cloudflare|livekit)",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const c = await liveCfg.loadConfig();
      await liveCfg.saveConfig({ ...c, [req.params.which]: null }, req.access.username);
      await audit(req, `live.${req.params.which}.remove`, { targetType: "live", target: req.params.which });
      res.json({ ok: true, ...(await liveView()) });
    }),
  );

  // End a room for everyone (Rooms tab).
  router.post(
    "/api/admin/live/rooms/:code/end",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const room = await require("../live/store").roomByCode(req.params.code);
      if (!room) bad("No such room");
      const sig = require("../live/signal").current;
      if (sig) await sig.endRoom(room, "The NexoraGuru team ended this room.");
      await audit(req, "live.room.end", { targetType: "live", target: room.code });
      res.json({ ok: true, ...(await liveView()) });
    }),
  );

  // A private room for the one-click connection test, forced to one way of
  // connecting. The owner's browser joins it twice and checks media arrives.
  router.post(
    "/api/admin/live/selftest",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const which = req.body?.which;
      const kind = which === "cloudflare" ? "cf" : which === "livekit" ? "sfu" : which === "direct" ? "mesh" : null;
      if (!kind) bad("Choose cloudflare, livekit or direct");
      const c = await liveCfg.loadConfig();
      if (kind === "cf" && !liveCfg.cloudflare(c)) bad("Cloudflare is not set up yet.");
      if (kind === "sfu" && !liveCfg.livekit(c)) bad("LiveKit is not set up yet.");
      const store = require("../live/store");
      await store.ensureTables();
      const code = store.newCode();
      const id = require("crypto").randomBytes(12).toString("base64url");
      await run(
        `INSERT INTO live_rooms(id, code, title, host, mode, visibility, is_call, created_at) VALUES(?,?,?,?,?,?,?,?)`,
        [id, code, `Connection test (${which})`, req.access.username, "video", "invite", 0, Date.now()],
      );
      const st = require("../live/state").roomState(code, id, kind);
      // The test can try one camera size only, to see whether two sizes are the problem.
      if (req.body?.simulcast === false) st.simulcast = false;
      res.json({ ok: true, code });
    }),
  );

  router.post(
    "/api/admin/live/test",
    requirePerm("site.settings"),
    h(async (req, res) => {
      const which = req.body?.which === "livekit" ? "livekit" : "cloudflare";
      const c = await liveCfg.loadConfig();
      let t;
      if (which === "cloudflare") {
        const cf = liveCfg.cloudflare(c);
        if (!cf) bad("Cloudflare is not set up yet.");
        t = await liveCfg.testCloudflare(cf.appId, cf.secret);
        if (c.cloudflare) await liveCfg.saveConfig({ ...c, cloudflare: { ...c.cloudflare, test: { ok: t.ok, at: Date.now(), ms: t.ms, error: t.error } } }, req.access.username);
      } else {
        const lk = liveCfg.livekit(c);
        if (!lk) bad("LiveKit is not set up yet.");
        t = await liveCfg.testLivekit(lk);
        if (c.livekit) await liveCfg.saveConfig({ ...c, livekit: { ...c.livekit, test: { ok: t.ok, at: Date.now(), ms: t.ms, error: t.error } } }, req.access.username);
      }
      res.json({ ok: true, test: t, ...(await liveView()) });
    }),
  );

  /* ═════════════ AI models: providers, keys, per-feature choice ═════════════ */

  const ai = require("../ai/settings");
  const aiView = async () => {
    const c = await ai.loadConfig();
    const { models: envModels } = require("../ai/groq");
    return {
      presets: ai.PRESETS,
      features: ai.FEATURES.map(({ id, name, hint }) => ({ id, name, hint })),
      providers: c.providers.map(ai.publicProvider),
      slots: c.slots,
      assignments: c.features,
      budget: { dailyTokens: c.budget?.dailyTokens ?? null, serverDefault: Number(process.env.AI_DAILY_TOKENS) > 0 ? Number(process.env.AI_DAILY_TOKENS) : 200000 },
      today: await get("SELECT COALESCE(SUM(tokens), 0) AS tokens, COUNT(DISTINCT username) AS people FROM ai_usage WHERE day = ?", [day(0)])
        .then((r) => ({ tokens: Number(r?.tokens || 0), people: Number(r?.people || 0) }))
        .catch(() => ({ tokens: 0, people: 0 })),
      env: { configured: !!String(process.env.GROQ_API_KEY || "").trim(), models: envModels() },
      active: ai.configuredInAdmin() ? "admin" : String(process.env.GROQ_API_KEY || "").trim() ? "env" : "none",
    };
  };
  const findProvider = (c, id) => {
    const p = c.providers.find((x) => x.id === id);
    if (!p) bad("No such provider");
    return p;
  };
  const urlOk = (u) => {
    try {
      const x = new URL(u);
      return x.protocol === "https:" || (x.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(x.hostname));
    } catch {
      return false;
    }
  };
  const assignment = (c, v, field) => {
    if (v === null || v === "" || v === undefined) return null;
    if (typeof v !== "object") bad(`${field} must be { provider, model }`);
    const provider = str(v.provider, { max: 40, field: `${field}.provider` });
    const model = str(v.model, { max: 200, field: `${field}.model` });
    findProvider(c, provider);
    return { provider, model };
  };

  router.get(
    "/api/admin/ai",
    requirePerm("ai.manage"),
    h(async (_req, res) => res.json({ ok: true, ...(await aiView()) })),
  );

  router.post(
    "/api/admin/ai/providers",
    requirePerm("ai.manage"),
    h(async (req, res) => {
      const b = req.body || {};
      const kind = str(b.kind, { max: 20, field: "kind" });
      if (!ai.PRESETS.some((p) => p.kind === kind)) bad("Unknown provider");
      const apiKey = str(b.apiKey ?? "", { max: 400, field: "apiKey" });
      const baseUrl = str(b.baseUrl ?? "", { max: 300, field: "baseUrl" });
      const p = ai.newProvider({ kind, name: b.name, baseUrl, apiKey });
      if (!urlOk(p.baseUrl)) bad("Base URL must be an https:// address");
      const c = await ai.loadConfig();
      if (c.providers.length >= 20) bad("Up to 20 providers");
      // Test straight away: the admin sees at once whether the key works.
      const t = await ai.testProvider(p);
      p.test = { ok: t.ok, at: Date.now(), ms: t.ms, error: t.error };
      if (t.ok) p.models = t.models;
      await ai.saveConfig({ ...c, providers: [...c.providers, p] }, req.access.username);
      await audit(req, "ai.provider.add", { targetType: "ai", target: p.id, after: { kind: p.kind, name: p.name, baseUrl: p.baseUrl, last4: p.last4 } });
      res.json({ ok: true, provider: ai.publicProvider(p), ...(await aiView()) });
    }),
  );

  router.put(
    "/api/admin/ai/providers/:id",
    requirePerm("ai.manage"),
    h(async (req, res) => {
      const c = await ai.loadConfig();
      const p = { ...findProvider(c, req.params.id) };
      const b = req.body || {};
      const before = ai.publicProvider(p);
      if (b.name !== undefined) p.name = str(b.name, { max: 60, field: "name" });
      if (b.baseUrl !== undefined) {
        const u = str(b.baseUrl, { max: 300, field: "baseUrl" }).replace(/\/+$/, "");
        if (!urlOk(u)) bad("Base URL must be an https:// address");
        p.baseUrl = u;
      }
      if (b.enabled !== undefined) p.enabled = bool(b.enabled, "enabled");
      if (b.apiKey) {
        const fresh = ai.newProvider({ kind: p.kind, baseUrl: p.baseUrl, apiKey: str(b.apiKey, { max: 400, field: "apiKey" }) });
        p.key = fresh.key;
        p.last4 = fresh.last4;
        p.test = null;
      }
      await ai.saveConfig({ ...c, providers: c.providers.map((x) => (x.id === p.id ? p : x)) }, req.access.username);
      await audit(req, "ai.provider.update", { targetType: "ai", target: p.id, before, after: ai.publicProvider(p) });
      res.json({ ok: true, ...(await aiView()) });
    }),
  );

  router.delete(
    "/api/admin/ai/providers/:id",
    requirePerm("ai.manage"),
    h(async (req, res) => {
      const c = await ai.loadConfig();
      const p = findProvider(c, req.params.id);
      const drop = (m) => Object.fromEntries(Object.entries(m || {}).filter(([, v]) => v?.provider !== p.id));
      await ai.saveConfig({ ...c, providers: c.providers.filter((x) => x.id !== p.id), slots: drop(c.slots), features: drop(c.features) }, req.access.username);
      await audit(req, "ai.provider.remove", { targetType: "ai", target: p.id, before: ai.publicProvider(p) });
      res.json({ ok: true, ...(await aiView()) });
    }),
  );

  router.post(
    "/api/admin/ai/providers/:id/test",
    requirePerm("ai.manage"),
    h(async (req, res) => {
      const c = await ai.loadConfig();
      const p = { ...findProvider(c, req.params.id) };
      const t = await ai.testProvider(p);
      p.test = { ok: t.ok, at: Date.now(), ms: t.ms, error: t.error };
      if (t.ok) p.models = t.models;
      await ai.saveConfig({ ...c, providers: c.providers.map((x) => (x.id === p.id ? p : x)) }, req.access.username);
      res.json({ ok: true, test: p.test, ...(await aiView()) });
    }),
  );

  router.post(
    "/api/admin/ai/providers/:id/try",
    requirePerm("ai.manage"),
    h(async (req, res) => {
      const c = await ai.loadConfig();
      const p = findProvider(c, req.params.id);
      const model = str(req.body?.model, { max: 200, field: "model" });
      res.json({ ok: true, result: await ai.tryModel(p, model) });
    }),
  );

  router.put(
    "/api/admin/ai/assignments",
    requirePerm("ai.manage"),
    h(async (req, res) => {
      const c = await ai.loadConfig();
      const b = req.body || {};
      const slots = { ...c.slots };
      const features = { ...c.features };
      for (const k of ai.SLOTS) if (b.slots && k in b.slots) slots[k] = assignment(c, b.slots[k], k);
      for (const f of ai.FEATURES) if (b.features && f.id in b.features) features[f.id] = assignment(c, b.features[f.id], f.id);
      let budget = c.budget;
      if (b.budget && "dailyTokens" in b.budget) {
        const n = b.budget.dailyTokens === null || b.budget.dailyTokens === "" ? null : Number(b.budget.dailyTokens);
        if (n !== null && (!Number.isFinite(n) || n < 1000 || n > 50_000_000)) bad("Daily tokens must be between 1,000 and 50,000,000");
        budget = { dailyTokens: n === null ? null : Math.round(n) };
      }
      const clean = (m) => Object.fromEntries(Object.entries(m).filter(([, v]) => v));
      await ai.saveConfig({ ...c, slots: clean(slots), features: clean(features), budget }, req.access.username);
      await audit(req, "ai.assignments", { targetType: "ai", target: "assignments", before: { slots: c.slots, features: c.features, budget: c.budget }, after: { slots: clean(slots), features: clean(features), budget } });
      res.json({ ok: true, ...(await aiView()) });
    }),
  );

  /* ═════════════ Code runners: our own Piston servers ═════════════ */

  const runners = require("../runners");
  const runnerView = async () => {
    const list = await runners.loadRunners();
    const piston = require("../piston");
    const remote = require("../remote-exec");
    const judge0 = require("../judge0");
    const envCount = piston.pistonServers(process.env).length - runners.judgeServers().length;
    const health = remote.sandboxHealth();
    let slot = envCount;
    let j0 = 0;
    return {
      hosts: runners.HOSTS,
      kinds: runners.KINDS,
      keyed: runners.KEYED_SERVICES,
      max: runners.MAX_RUNNERS,
      envRunners: Math.max(0, envCount),
      runners: list.map((r) => {
        const pub = runners.publicRunner(r);
        // The judge's name for it, to show whether it is resting after failures.
        const usable = pub.kind === "judge0" ? pub.enabled && r.test && r.test.ok && r.test.map : pub.enabled;
        const engine = !usable ? null : pub.kind === "judge0" ? judge0.engineName(j0++) : piston.pistonEngineName(slot++);
        const h = engine && health[engine];
        return { ...pub, resting: !!(h && h.restingFor > 0), restingFor: h ? h.restingFor || 0 : 0 };
      }),
    };
  };
  const findRunner = (list, id) => {
    const r = list.find((x) => x.id === id);
    if (!r) bad("No such runner");
    return r;
  };

  router.get(
    "/api/admin/runners",
    requirePerm("runners.manage"),
    h(async (_req, res) => res.json({ ok: true, ...(await runnerView()) })),
  );

  router.post(
    "/api/admin/runners",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const b = req.body || {};
      const url = runners.cleanUrl(str(b.url, { max: 300, field: "url" }));
      if (!runners.urlOk(url)) bad("The address must start with https://");
      const token = str(b.token ?? "", { max: 400, field: "token" });
      const kind = str(b.kind ?? "piston", { max: 10, field: "kind" });
      if (!runners.KINDS.includes(kind)) bad("Unknown kind of runner");
      const r = runners.newRunner({ kind, name: str(b.name ?? "", { max: 60, field: "name" }), host: str(b.host ?? "other", { max: 20, field: "host" }), url, token });
      const list = await runners.loadRunners();
      if (list.length >= runners.MAX_RUNNERS) bad(`Up to ${runners.MAX_RUNNERS} runners`);
      if (list.some((x) => x.url === r.url)) bad("That runner is already added");
      // Test straight away: the admin sees at once whether it works.
      const t = await runners.testRunner(r);
      await require("../runner-checks").recordCheck(r.id, t).catch(() => {});
      r.test = { ok: t.ok, at: Date.now(), ms: t.ms, error: t.error, languages: t.languages, runtimes: t.runtimes || 0, ...(t.map ? { map: t.map } : {}) };
      await runners.saveRunners([...list, r], req.access.username);
      await audit(req, "runner.add", { targetType: "runner", target: r.id, after: { name: r.name, host: r.host, url: r.url, last4: r.last4 } });
      res.json({ ok: true, runner: runners.publicRunner(r), ...(await runnerView()) });
    }),
  );

  router.put(
    "/api/admin/runners/:id",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const list = await runners.loadRunners();
      const r = { ...findRunner(list, req.params.id) };
      const before = runners.publicRunner(r);
      const b = req.body || {};
      if (b.name !== undefined) r.name = str(b.name, { max: 60, field: "name" }) || r.name;
      if (b.enabled !== undefined) r.enabled = bool(b.enabled, "enabled");
      if (b.url !== undefined) {
        const u = runners.cleanUrl(str(b.url, { max: 300, field: "url" }));
        if (!runners.urlOk(u)) bad("The address must start with https://");
        r.url = u;
        r.test = null;
      }
      if (b.token) {
        const fresh = runners.newRunner({ kind: r.kind, url: r.url, token: str(b.token, { max: 400, field: "token" }) });
        r.token = fresh.token;
        r.last4 = fresh.last4;
        r.test = null;
      }
      await runners.saveRunners(list.map((x) => (x.id === r.id ? r : x)), req.access.username);
      await audit(req, "runner.update", { targetType: "runner", target: r.id, before, after: runners.publicRunner(r) });
      res.json({ ok: true, ...(await runnerView()) });
    }),
  );

  router.post(
    "/api/admin/runners/:id/move",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const list = [...(await runners.loadRunners())];
      const i = list.findIndex((x) => x.id === req.params.id);
      if (i < 0) bad("No such runner");
      const j = req.body?.direction === "up" ? i - 1 : i + 1;
      if (j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
      await runners.saveRunners(list, req.access.username);
      res.json({ ok: true, ...(await runnerView()) });
    }),
  );

  router.delete(
    "/api/admin/runners/:id",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const list = await runners.loadRunners();
      const r = findRunner(list, req.params.id);
      await runners.saveRunners(list.filter((x) => x.id !== r.id), req.access.username);
      await audit(req, "runner.remove", { targetType: "runner", target: r.id, before: runners.publicRunner(r) });
      res.json({ ok: true, ...(await runnerView()) });
    }),
  );

  router.post(
    "/api/admin/runners/:id/test",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const list = await runners.loadRunners();
      const r = { ...findRunner(list, req.params.id) };
      const t = await runners.testRunner(r);
      await require("../runner-checks").recordCheck(r.id, t).catch(() => {});
      r.test = { ok: t.ok, at: Date.now(), ms: t.ms, error: t.error, languages: t.languages, runtimes: t.runtimes || 0, ...(t.map ? { map: t.map } : {}) };
      await runners.saveRunners(list.map((x) => (x.id === r.id ? r : x)), req.access.username);
      // A runner that works again should not sit out its rest.
      if (t.ok) require("../remote-exec").resetHealth();
      res.json({ ok: true, test: r.test, ...(await runnerView()) });
    }),
  );

  // The last 24 hours of each runner's hourly checks (src/runner-checks.js), for the Health tracker.
  router.get(
    "/api/admin/runners/checks",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const list = await runners.loadRunners();
      const hours = intIn(req.query.hours, 1, 24 * 7, 24);
      const checks = await require("../runner-checks").history(list.map((r) => r.id), { hours });
      res.json({ ok: true, runners: list.map((r) => ({ id: r.id, name: r.name, enabled: r.enabled !== false, ...checks[r.id] })) });
    }),
  );

  /* ═════════════ Public runners and their compiler versions ═════════════ */

  const compilers = require("../compilers");
  const LANG_ID = /^[a-z][a-z0-9]{0,20}$/;
  const engineOf = (b) => {
    const e = str(b.engine, { max: 20, field: "engine" });
    if (!compilers.SERVICES.some((x) => x.id === e)) bad("No such service");
    return e;
  };
  const langOf = (b) => {
    const l = str(b.lang, { max: 21, field: "lang" });
    if (!LANG_ID.test(l)) bad("No such language");
    return l;
  };

  router.get(
    "/api/admin/compilers",
    requirePerm("runners.manage"),
    h(async (_req, res) => res.json({ ok: true, ...(await compilers.view()) })),
  );

  router.put(
    "/api/admin/compilers/services/:id",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const id = req.params.id;
      if (!compilers.SERVICES.some((x) => x.id === id)) bad("No such service");
      const on = bool(req.body?.on, "on");
      await compilers.setService(id, on, req.access.username);
      await audit(req, on ? "compilers.service.on" : "compilers.service.off", { targetType: "runner", target: id, after: { on } });
      res.json({ ok: true, ...(await compilers.view()) });
    }),
  );

  // Keep the version in use (it will not be updated), or let the updater choose again.
  router.put(
    "/api/admin/compilers/pin",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const b = req.body || {};
      const engine = engineOf(b);
      const lang = langOf(b);
      const keep = bool(b.keep, "keep");
      const id = b.id === undefined ? null : str(b.id, { max: 80, field: "id" });
      const current = require("../remote-exec").compilerFor(engine, lang);
      if (!current) bad("That service does not run this language");
      await compilers.setPin(engine, lang, keep ? id || current : null, req.access.username);
      await audit(req, keep ? "compilers.pin" : "compilers.unpin", { targetType: "runner", target: `${engine}:${lang}`, after: { id: keep ? id || current : null } });
      res.json({ ok: true, ...(await compilers.view()) });
    }),
  );

  router.post(
    "/api/admin/compilers/reset",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      const b = req.body || {};
      const engine = engineOf(b);
      const lang = langOf(b);
      await compilers.reset(engine, lang, req.access.username);
      await audit(req, "compilers.reset", { targetType: "runner", target: `${engine}:${lang}` });
      res.json({ ok: true, ...(await compilers.view()) });
    }),
  );

  // Look for newer versions now. It runs in the background (a minute or two);
  // the page asks again until it is done.
  router.post(
    "/api/admin/compilers/sync",
    requirePerm("runners.manage"),
    h(async (req, res) => {
      if (!compilers.isSyncing()) {
        compilers.sync({ by: req.access.username }).catch(() => {});
        await audit(req, "compilers.sync", { targetType: "runner", target: "all" });
      }
      const v = await compilers.view();
      res.json({ ok: true, ...v, sync: { ...v.sync, running: true } });
    }),
  );

  /* ═════════════ Announcements & broadcasts ═════════════ */

  router.get(
    "/api/admin/announcements",
    requirePerm("announcements.post"),
    h(async (_req, res) => {
      const rows = await all("SELECT * FROM announcements ORDER BY id DESC LIMIT 100");
      // Who a broadcast reaches: every account, so "Send to n members?" can say the real number.
      const members = (await get(`SELECT COUNT(*) AS n FROM users u WHERE ${require("../members/hidden").notHiddenSql("u.username")}`).catch(() => null))?.n ?? null;
      res.json({ ok: true, announcements: rows.map(withTone), members });
    }),
  );

  router.post(
    "/api/admin/announcements",
    requirePerm("announcements.post"),
    h(async (req, res) => {
      const b = req.body || {};
      const kind = b.kind === "broadcast" ? "broadcast" : "banner";
      const title = str(b.title ?? "", { max: 120, field: "title" });
      const body = str(b.body, { max: 500, min: 2, field: "body" });
      const link = safeLink(b.link);
      const color = TONES.includes(b.tone) ? b.tone : COLORS.includes(b.color) ? b.color : "brand";
      const pinned = b.pinned === true;
      if (pinned && req.access.role !== "owner") return res.status(403).json({ ok: false, error: "Only the owner can pin announcements" });
      let expiresAt = null;
      if (b.hours !== undefined && b.hours !== null && b.hours !== "") {
        const hours = Number(b.hours);
        if (!Number.isFinite(hours) || hours <= 0 || hours > 24 * 365) bad("hours must be between 1 and 8760");
        expiresAt = Date.now() + Math.round(hours * 3600000);
      }
      const now = Date.now();
      const r = await run(
        `INSERT INTO announcements(kind, title, body, link, color, pinned, active, expires_at, created_by, created_at)
         VALUES(?,?,?,?,?,?,1,?,?,?)`,
        [kind, title, body, link, color, pinned ? 1 : 0, expiresAt, req.access.username, now],
      );
      const row = withTone({ id: r.lastID, kind, title, body, link, color, pinned: pinned ? 1 : 0, expires_at: expiresAt, created_at: now });
      await audit(req, `announcement.${kind}`, { targetType: "announcement", target: String(r.lastID), after: row });
      if (kind === "broadcast") realtime?.broadcast?.("site:broadcast", row);
      siteChanged();
      res.json({ ok: true, announcement: row });
    }),
  );

  router.patch(
    "/api/admin/announcements/:id",
    requirePerm("announcements.post"),
    h(async (req, res) => {
      const id = intIn(req.params.id, 1, 1e12, 0);
      const row = await get("SELECT * FROM announcements WHERE id = ?", [id]);
      if (!row) return res.status(404).json({ ok: false, error: "Announcement not found" });
      const b = req.body || {};
      const sets = [];
      const args = [];
      if (b.active !== undefined) {
        sets.push("active = ?");
        args.push(bool(b.active, "active") ? 1 : 0);
      }
      if (b.pinned !== undefined) {
        if (req.access.role !== "owner") return res.status(403).json({ ok: false, error: "Only the owner can pin announcements" });
        sets.push("pinned = ?");
        args.push(bool(b.pinned, "pinned") ? 1 : 0);
      }
      if (row.pinned && req.access.role !== "owner") return res.status(403).json({ ok: false, error: "Only the owner can change a pinned announcement" });
      if (!sets.length) bad("nothing to change");
      await run(`UPDATE announcements SET ${sets.join(", ")} WHERE id = ?`, [...args, id]);
      await audit(req, "announcement.update", { targetType: "announcement", target: String(id), before: { active: row.active, pinned: row.pinned }, after: b });
      siteChanged();
      res.json({ ok: true });
    }),
  );

  router.delete(
    "/api/admin/announcements/:id",
    requirePerm("announcements.post"),
    h(async (req, res) => {
      const id = intIn(req.params.id, 1, 1e12, 0);
      const row = await get("SELECT * FROM announcements WHERE id = ?", [id]);
      if (!row) return res.status(404).json({ ok: false, error: "Announcement not found" });
      if (row.pinned && req.access.role !== "owner") return res.status(403).json({ ok: false, error: "Only the owner can remove a pinned announcement" });
      await run("DELETE FROM announcements WHERE id = ?", [id]);
      await audit(req, "announcement.delete", { targetType: "announcement", target: String(id), before: row });
      siteChanged();
      res.json({ ok: true });
    }),
  );

  /* ═════════════ Moderation ═════════════ */

  router.get(
    "/api/admin/reports",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const status = ["open", "resolved", "dismissed"].includes(req.query.status) ? req.query.status : req.query.status === "all" ? null : "open";
      const type = content.isValidType(req.query.type) ? req.query.type : null;
      const reason = typeof req.query.reason === "string" && /^[a-z][a-z_ -]{0,39}$/i.test(req.query.reason) ? req.query.reason : null;
      const where = [];
      const args = [];
      if (status) {
        where.push("r.status = ?");
        args.push(status);
      }
      if (type) {
        where.push("r.content_type = ?");
        args.push(type);
      }
      if (reason) {
        where.push("r.reason = ?");
        args.push(reason);
      }
      const rows = await all(
        `SELECT r.*,
            (SELECT COUNT(*) FROM reports r2 WHERE r2.content_type = r.content_type AND r2.content_id = r.content_id) AS report_count,
            EXISTS (SELECT 1 FROM moderated_content m WHERE m.content_type = r.content_type AND m.content_id = r.content_id) AS removed
           FROM reports r ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
          ORDER BY r.id DESC LIMIT ?`,
        [...args, intIn(req.query.limit, 1, 200, 100)],
      );
      const [counts, reasons, last] = await Promise.all([
        all("SELECT status, COUNT(*) AS c FROM reports GROUP BY status"),
        all("SELECT reason, COUNT(*) AS c FROM reports GROUP BY reason ORDER BY c DESC LIMIT 20"),
        get("SELECT MAX(resolved_at) AS t FROM reports WHERE resolved_at IS NOT NULL"),
      ]);
      res.json({
        ok: true,
        reports: rows.map((r) => ({ ...r, removed: !!r.removed })),
        counts: Object.fromEntries(counts.map((c) => [c.status, c.c])),
        reasons: reasons.map((r) => r.reason),
        last_resolved_at: last?.t || null,
      });
    }),
  );

  /** One report's context: every report about the same content, the message before it, the author's record and staff notes. */
  router.get(
    "/api/admin/reports/:id/context",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const report = await get("SELECT * FROM reports WHERE id = ?", [intIn(req.params.id, 1, 1e12, 0)]);
      if (!report) return res.status(404).json({ ok: false, error: "Report not found" });
      const key = [report.content_type, report.content_id];
      const author = report.target_user;
      const [reports, notes, before, user, priorReports, priorRemovals, warnings, ban] = await Promise.all([
        all("SELECT id, reporter, reason, details, status, created_at FROM reports WHERE content_type = ? AND content_id = ? ORDER BY id LIMIT 50", key),
        all("SELECT id, author, body, created_at FROM report_notes WHERE content_type = ? AND content_id = ? ORDER BY id LIMIT 100", key),
        report.content_type === "chat_message"
          ? get(
              `SELECT p.username, p.body FROM chat_messages m JOIN chat_messages p ON p.conversation_id = m.conversation_id AND p.id < m.id
                WHERE m.id = ? ORDER BY p.id DESC LIMIT 1`,
              [report.content_id],
            ).catch(() => null)
          : null,
        author ? get("SELECT username, created_at FROM users WHERE username = ?", [author]) : null,
        author
          ? get(
              "SELECT COUNT(DISTINCT content_type || ':' || content_id) AS c FROM reports WHERE target_user = ? AND NOT (content_type = ? AND content_id = ?)",
              [author, ...key],
            )
          : null,
        author ? get("SELECT COUNT(DISTINCT content_type || ':' || content_id) AS c FROM reports WHERE target_user = ? AND resolution LIKE 'removed%'", [author]) : null,
        author ? get("SELECT COUNT(*) AS c FROM user_warnings WHERE username = ?", [author]) : null,
        author
          ? get("SELECT kind, expires_at FROM user_bans WHERE username = ? AND lifted_at IS NULL AND (expires_at IS NULL OR expires_at > ?) ORDER BY id DESC LIMIT 1", [author, Date.now()])
          : null,
      ]);
      res.json({
        ok: true,
        reports,
        notes,
        before: before ? { username: before.username, text: String(before.body || "").slice(0, 500) } : null,
        author: user
          ? {
              username: user.username,
              joined_at: user.created_at || null,
              prior_reports: priorReports?.c || 0,
              prior_removals: priorRemovals?.c || 0,
              warnings: warnings?.c || 0,
              ban: ban ? { kind: ban.kind, until: ban.expires_at || null } : null,
            }
          : null,
      });
    }),
  );

  /** A staff note on the reported content; every report about it shares the notes. */
  router.post(
    "/api/admin/reports/:id/notes",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const report = await get("SELECT content_type, content_id FROM reports WHERE id = ?", [intIn(req.params.id, 1, 1e12, 0)]);
      if (!report) return res.status(404).json({ ok: false, error: "Report not found" });
      const body = str(req.body?.body, { max: 1000, min: 1, field: "body" });
      const at = Date.now();
      const r = await run("INSERT INTO report_notes(content_type, content_id, author, body, created_at) VALUES(?,?,?,?,?)", [
        report.content_type,
        report.content_id,
        req.access.username,
        body,
        at,
      ]);
      await audit(req, "report.note", { targetType: report.content_type, target: report.content_id, after: { body } });
      res.json({ ok: true, note: { id: r.lastID, author: req.access.username, body, created_at: at } });
    }),
  );

  router.post(
    "/api/admin/reports/:id/resolve",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const id = intIn(req.params.id, 1, 1e12, 0);
      const report = await get("SELECT * FROM reports WHERE id = ?", [id]);
      if (!report) return res.status(404).json({ ok: false, error: "Report not found" });
      const action = req.body?.action;
      if (!["dismiss", "resolve", "remove"].includes(action)) bad("action must be dismiss, resolve or remove");
      const note = str(req.body?.note ?? "", { max: 500, field: "note" });
      if (action === "remove") {
        await content.removeContent(report.content_type, report.content_id, { by: req.access.username, reason: note || report.reason });
      }
      const status = action === "dismiss" ? "dismissed" : "resolved";
      // Every open report about the same content is settled together.
      await run(
        `UPDATE reports SET status = ?, resolution = ?, resolved_by = ?, resolved_at = ?
          WHERE content_type = ? AND content_id = ? AND status = 'open'`,
        [status, action === "remove" ? `removed${note ? `: ${note}` : ""}` : note || action, req.access.username, Date.now(), report.content_type, report.content_id],
      );
      await audit(req, `report.${action}`, {
        targetType: report.content_type,
        target: report.content_id,
        after: { report: id, note },
      });
      res.json({ ok: true, status });
    }),
  );

  router.get(
    "/api/admin/content/removed",
    requirePerm("content.moderate"),
    h(async (_req, res) => {
      const rows = await all("SELECT * FROM moderated_content ORDER BY removed_at DESC LIMIT 200");
      res.json({ ok: true, removed: rows });
    }),
  );

  router.post(
    "/api/admin/content/remove",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const { content_type: type, content_id: id } = req.body || {};
      if (!content.isValidType(type) || !content.isValidId(id)) bad("content_type and content_id are required");
      const reason = str(req.body?.reason ?? "", { max: 500, field: "reason" });
      const r = await content.removeContent(type, id, { by: req.access.username, reason });
      if (r.notFound) return res.status(404).json({ ok: false, error: "Content not found" });
      if (r.changed) await audit(req, "content.remove", { targetType: type, target: String(id), before: { text: r.before }, after: { reason } });
      res.json({ ok: true, changed: r.changed });
    }),
  );

  router.post(
    "/api/admin/content/restore",
    requirePerm("content.moderate"),
    h(async (req, res) => {
      const { content_type: type, content_id: id } = req.body || {};
      if (!content.isValidType(type) || !content.isValidId(id)) bad("content_type and content_id are required");
      const r = await content.restoreContent(type, id);
      if (r.changed) await audit(req, "content.restore", { targetType: type, target: String(id) });
      res.json({ ok: true, changed: r.changed });
    }),
  );

  /* ═════════════ Audit log ═════════════ */

  /** The audit log filters (actor, action, target, from, to) and who may see what, as SQL. */
  function auditFilter(req) {
    const where = [];
    const args = [];
    const me = req.access;
    // Admins see actions by lower roles (and their own); only the owner
    // sees what admins did.
    if (me.role !== "owner") {
      const below = Object.entries(P.RANK)
        .filter(([, r]) => r < P.rankOf(me.role))
        .map(([k]) => k);
      where.push(`(a.actor = ? OR COALESCE(a.actor_role, 'member') IN (${below.map(() => "?").join(",") || "''"}))`);
      args.push(me.username, ...below);
    }
    for (const [param, col] of [
      ["actor", "a.actor"],
      ["target", "a.target"],
    ]) {
      const v = typeof req.query[param] === "string" ? req.query[param].trim().slice(0, 60) : "";
      if (v) {
        where.push(`${col} LIKE ?`);
        args.push(`%${v}%`);
      }
    }
    const action = typeof req.query.action === "string" ? req.query.action.trim().slice(0, 60) : "";
    if (action) {
      where.push("a.action LIKE ?");
      args.push(`${action}%`);
    }
    // A date range: from and to are dates (YYYY-MM-DD, whole days in UTC) or times in milliseconds.
    const when = (v, end) => {
      if (typeof v !== "string" || !v) return 0;
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        const t = Date.parse(`${v}T00:00:00.000Z`);
        return Number.isFinite(t) ? t + (end ? 86400000 : 0) : 0;
      }
      return intIn(v, 1, 1e14, 0);
    };
    const from = when(req.query.from, false);
    const to = when(req.query.to, true);
    if (from) {
      where.push("a.created_at >= ?");
      args.push(from);
    }
    if (to) {
      where.push("a.created_at < ?");
      args.push(to);
    }
    return { where, args };
  }

  router.get(
    "/api/admin/audit",
    requirePerm("audit.view"),
    h(async (req, res) => {
      const { where, args } = auditFilter(req);
      const beforeId = intIn(req.query.before, 0, 1e12, 0);
      if (beforeId) {
        where.push("a.id < ?");
        args.push(beforeId);
      }
      const limit = intIn(req.query.limit, 1, 200, 50);
      const rows = await all(
        `SELECT a.* FROM audit_log a ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY a.id DESC LIMIT ?`,
        [...args, limit],
      );
      const parse = (v) => {
        if (v == null) return null;
        try {
          return JSON.parse(v);
        } catch {
          return v;
        }
      };
      res.json({
        ok: true,
        entries: rows.map((r) => ({ ...r, before: parse(r.before), after: parse(r.after) })),
        next: rows.length === limit ? rows[rows.length - 1].id : null,
      });
    }),
  );

  // The filtered audit log as a CSV file; the export is itself recorded.
  router.get(
    "/api/admin/audit/export",
    requirePerm("audit.view"),
    h(async (req, res) => {
      const { where, args } = auditFilter(req);
      const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
      const rows = await all(
        `SELECT a.id, a.created_at, a.actor, a.actor_role, a.action, a.target_type, a.target, a.before, a.after
           FROM audit_log a ${whereSql} ORDER BY a.id DESC LIMIT 50000`,
        args,
      );
      const head = ["id", "time", "actor", "actor_role", "action", "target_type", "target", "before", "after"];
      const lines = [head.join(",")].concat(
        rows.map((r) =>
          [r.id, new Date(r.created_at).toISOString(), r.actor, r.actor_role, r.action, r.target_type, r.target, r.before, r.after].map(csvCell).join(","),
        ),
      );
      await audit(req, "audit.export", { targetType: "site", target: "audit", after: { rows: rows.length, filter: req.query } });
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="nexoraguru-audit-${new Date().toISOString().slice(0, 10)}.csv"`);
      res.send(lines.join("\r\n") + "\r\n");
    }),
  );

  /* ── System (Admin → System): the server's health, and owner-only upkeep ── */
  router.get(
    "/api/admin/system",
    requirePerm("analytics.view"),
    h(async (_req, res) => {
      const os = require("os");
      const mem = process.memoryUsage();
      const mb = (n) => Math.round(n / 1048576);
      const count = async (sql) => {
        try {
          return (await get(sql))?.n ?? null;
        } catch {
          return null;
        }
      };
      const online = realtime?.online?.() || null;
      res.json({
        ok: true,
        system: {
          node: process.version,
          platform: `${os.platform()} ${os.arch()}`,
          env: process.env.NODE_ENV || "development",
          commit: (process.env.RENDER_GIT_COMMIT || process.env.GIT_COMMIT || "").slice(0, 7) || null,
          uptimeSec: Math.round(process.uptime()),
          startedAt: new Date(Date.now() - process.uptime() * 1000).toISOString(),
          cpus: os.cpus().length,
          load: os.loadavg().map((x) => Math.round(x * 100) / 100),
          memory: { rssMb: mb(mem.rss), heapUsedMb: mb(mem.heapUsed), heapTotalMb: mb(mem.heapTotal), freeMb: mb(os.freemem()), totalMb: mb(os.totalmem()) },
          sessions: await count("SELECT COUNT(*) AS n FROM sessions"),
          users: await count("SELECT COUNT(*) AS n FROM users"),
          online: online ? online.length : null,
        },
      });
    }),
  );

  // What broke on members' devices (src/client-errors.js): the page's reference (NG-…), the route,
  // the message and the stack. ?ref=NG-… finds one reference; ?days= (1–30, default 7).
  router.get(
    "/api/admin/client-errors",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      const { listClientErrors } = require("../client-errors");
      res.json({ ok: true, ...(await listClientErrors({ all }, { days: req.query.days, ref: req.query.ref })) });
    }),
  );

  // The same reports as a list of issues with a state (src/device-errors.js).
  router.get(
    "/api/admin/client-errors/issues",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      res.json({ ok: true, ...(await deviceErrors.listIssues({ all }, { days: req.query.days })) });
    }),
  );
  router.get(
    "/api/admin/client-errors/find",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      res.json({ ok: true, issue: await deviceErrors.findRef({ all }, req.query.ref) });
    }),
  );
  router.get(
    "/api/admin/client-errors/detail",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      const text = (v) => (typeof v === "string" ? v : "");
      const issue = { kind: text(req.query.kind), route: text(req.query.route), message: text(req.query.message) };
      if (!issue.kind || !issue.route || !issue.message) bad("kind, route and message are required");
      res.json({ ok: true, ...(await deviceErrors.issueDetail({ all }, issue)) });
    }),
  );
  router.put(
    "/api/admin/client-errors/state",
    requirePerm("analytics.view"),
    h(async (req, res) => {
      const { kind, route, message, state } = req.body || {};
      const key = await deviceErrors.setState({ run }, { kind, route, message, state }, req.access.username);
      if (!key) bad("kind, route, message and a state (open, resolved or ignored) are required");
      attentionCache.clear();
      await audit(req, `error.${state === "open" ? "reopen" : state === "resolved" ? "resolve" : "ignore"}`, { targetType: "site", target: route, after: { message } });
      res.json({ ok: true, key, state });
    }),
  );

  // The services behind the site, checked now, with each one's last 24 hours (src/service-checks.js).
  router.get(
    "/api/admin/system/services",
    requirePerm("analytics.view"),
    h(async (_req, res) => {
      const sc = require("../service-checks");
      const now = await sc.checkNow();
      const past = await sc.history({ hours: 24 });
      res.json({ ok: true, services: now.map((s) => ({ ...s, ...past[s.id] })) });
    }),
  );

  // Sign every account out on every device (after a leak, say). The owner stays signed in here.
  router.post(
    "/api/admin/system/signout-all",
    requireOwner,
    h(async (req, res) => {
      if (req.body?.confirm !== "SIGN OUT EVERYONE") bad("Type SIGN OUT EVERYONE to confirm");
      const before = (await get("SELECT COUNT(*) AS n FROM sessions"))?.n ?? 0;
      await run("DELETE FROM sessions WHERE COALESCE(json_extract(sess, '$.user.username'), '') <> ?", [req.access.username]);
      const after = (await get("SELECT COUNT(*) AS n FROM sessions"))?.n ?? 0;
      await audit(req, "system.signout_all", { targetType: "site", target: "sessions", after: { removed: before - after } });
      res.json({ ok: true, removed: before - after });
    }),
  );

  // Every account as a CSV file (username, name, email, role, verified, joined, last seen).
  router.get(
    "/api/admin/export/users",
    requirePerm("users.view"),
    h(async (req, res) => {
      // The same filters as the Users list (none: every member). Emails only for staff who may see them there.
      const { where, args, order } = userFilter(req);
      const showEmail = P.can(req, "users.manage");
      const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
      const emailCol = showEmail ? "u.email" : "NULL AS email";
      const rows = await all(
        `SELECT u.username, u.display_name, ${emailCol}, u.role, u.verified, u.created_at, u.last_seen
           FROM users u ${whereSql} ORDER BY ${order} LIMIT 50000`,
        args,
      );
      const filtered = Object.keys(req.query).some((k) => ["q", "role", "status", "joined", "active", "seen", "away"].includes(k) && req.query[k]);
      const head = ["username", "display_name", "email", "role", "verified", "joined", "last_seen"];
      const lines = [head.join(",")].concat(
        rows.map((r) => [r.username, r.display_name, r.email, r.role || "member", r.verified ? "yes" : "no", r.created_at, r.last_seen].map(csvCell).join(",")),
      );
      await audit(req, "users.export", { targetType: "site", target: "users", after: { rows: rows.length, ...(filtered ? { filter: req.query } : {}) } });
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="nexoraguru-users-${new Date().toISOString().slice(0, 10)}.csv"`);
      res.send(lines.join("\r\n") + "\r\n");
    }),
  );

  return { router, invalidateBadges };
}

module.exports = { createAdminRouter };
