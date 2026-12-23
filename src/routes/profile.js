// The redesigned Profile's data (docs/redesign/04-practice-gate.md §4.3–4.4).
//
//   GET /api/profile/:username/summary     header facts, the Record, pins, the
//                                          activity calendar, latest milestones
//   GET /api/profile/:username/milestones  earned milestones (yours: all of them)
//   GET /api/profile/:username/card        the share card's data
//   GET /api/profile/pins/candidates       what you may pin (your solves, sets, Workshop problems, videos)
//   PUT /api/profile/pins                  { pins: [{ type, id }] } — yours, ≤ 6
//   PUT /api/profile/privacy               { private: true|false } — yours
//
// "Private profile" (GitHub's model): others see the avatar, name, handle,
// role and bio only; you and staff see everything; a block either way reads
// as private. The rules are in src/profile/view.js.
const express = require("express");
const { me } = require("../context");
const { errMessage } = require("../http-error");
const { IST_SQL } = require("../day");
const { can, hasAnyAdminPerm } = require("../authz/permissions");
const view = require("../profile/view");
const milestones = require("../milestones");
const { parseTags, activeInLast } = require("../analytics/summary");
const { isHiddenMember } = require("../members/hidden");

const NAME_RE = /^[A-Za-z0-9_]{1,40}$/;

function createProfileRouter({ all, get, run, requireAuthenticatedUser, isTrustedOrigin, calcLevel, levels }) {
  const router = express.Router();
  const h = (fn) => (req, res) =>
    Promise.resolve(fn(req, res)).catch((e) => res.status(500).json({ ok: false, error: errMessage(e) }));

  router.use("/api/profile", (req, res, next) => {
    if (req.method !== "GET" && isTrustedOrigin && !isTrustedOrigin(req)) return res.status(403).json({ ok: false, error: "Untrusted origin" });
    next();
  });

  const isStaff = (req) => hasAnyAdminPerm(req) || can(req, "content.moderate");

  /** The member, their choices and what this viewer may see; null when there is no such member. */
  async function load(req, name) {
    if (!NAME_RE.test(name) || isHiddenMember(name)) return null;
    const user = await get("SELECT username, display_name, avatar, avatar_url, role, bio, created_at FROM users WHERE username = ?", [name]);
    if (!user) return null;
    const viewer = me();
    const [prefs, block] = await Promise.all([
      get("SELECT private, pins FROM member_profile WHERE username = ?", [user.username]),
      viewer && viewer !== user.username
        ? get("SELECT 1 AS x FROM social_blocks WHERE (blocker = ? AND blocked = ?) OR (blocker = ? AND blocked = ?) LIMIT 1", [viewer, user.username, user.username, viewer])
        : null,
    ]);
    const isPrivate = !!Number(prefs?.private);
    const acc = view.access({ viewer, owner: user.username, isStaff: isStaff(req), isPrivate, blocked: !!block });
    return { user, isPrivate, pins: view.parsePins(prefs?.pins), acc };
  }

  const header = (u, isPrivate) => ({
    username: u.username,
    display_name: u.display_name || null,
    avatar: u.avatar_url || u.avatar || null,
    role: u.role || "member",
    bio: u.bio || "",
    joined: u.created_at || null,
    private: isPrivate,
  });

  async function totals(username) {
    const row = await get(
      `SELECT COALESCE(u.xp_override, 0) + COALESCE(us.xp, 0) AS xp, COALESCE(u.solved_override, 0) + COALESCE(us.solved, 0) AS solved
       FROM users u LEFT JOIN user_stats us ON us.username = u.username WHERE u.username = ?`,
      [username],
    );
    return { xp: Number(row?.xp) || 0, solved: Number(row?.solved) || 0 };
  }

  async function topTopics(username) {
    const rows = await all(
      `SELECT p.tags FROM progress pr JOIN problems p ON p.id = pr.problem_rowid
       WHERE pr.username = ? AND pr.status = 'solved' AND p.tags IS NOT NULL AND p.tags <> '[]'`,
      [username],
    );
    const count = new Map();
    for (const r of rows) for (const t of parseTags(r.tags)) count.set(t, (count.get(t) || 0) + 1);
    return [...count].map(([topic, solved]) => ({ topic, solved })).sort((a, b) => b.solved - a.solved || a.topic.localeCompare(b.topic));
  }

  const activityRows = (username) =>
    all(`SELECT date, problems_solved, problems_attempted FROM daily_activity WHERE username = ? AND date >= date('now', ${IST_SQL}, '-380 days')`, [username]);

  /** Pins as titled rows; ones gone or no longer shown to this viewer are dropped. */
  async function resolvePins(pins, owner, own) {
    const ids = (type) => pins.filter((p) => p.type === type).map((p) => p.id);
    const ph = (n) => Array(n).fill("?").join(",");
    const found = new Map();
    const read = async (type, sql, args) => {
      const list = ids(type);
      if (!list.length) return;
      try {
        for (const r of await all(sql(ph(list.length)), [...args(list)])) found.set(`${type}:${r.id}`, { type, id: String(r.id), title: r.title, ...(r.extra ? { detail: r.extra } : {}) });
      } catch {
        // That feature's table doesn't exist yet on this server: its pins are skipped.
      }
    };
    await Promise.all([
      read(
        "problem",
        (q) => `SELECT p.id, p.title, p.platform AS extra FROM problems p JOIN progress pr ON pr.problem_rowid = p.id AND pr.username = ? AND pr.status = 'solved' WHERE p.id IN (${q})`,
        (l) => [owner, ...l],
      ),
      read("set", (q) => `SELECT id, title FROM problem_sets WHERE owner = ? AND id IN (${q})${own ? "" : " AND visibility <> 'private'"}`, (l) => [owner, ...l]),
      read("workshop", (q) => `SELECT id, title FROM custom_problems WHERE creator = ? AND id IN (${q})`, (l) => [owner, ...l]),
      read("video", (q) => `SELECT id, title FROM explain_videos WHERE username = ? AND status = 'ready' AND visibility = 'public' AND id IN (${q})`, (l) => [owner, ...l]),
    ]);
    return pins.map((p) => found.get(`${p.type}:${p.id}`)).filter(Boolean);
  }

  router.get(
    "/api/profile/:username/summary",
    h(async (req, res) => {
      const p = await load(req, String(req.params.username || ""));
      if (!p) return res.status(404).json({ ok: false, error: "No member by that name" });
      const { user, isPrivate, acc } = p;
      if (acc.level !== "full") return res.json({ ok: true, own: false, access: "basic", profile: header(user, true) });
      const own = acc.own;
      const [t, topics, days, mrows, showPoints] = await Promise.all([
        totals(user.username),
        topTopics(user.username),
        activityRows(user.username),
        milestones.milestoneRows({ all }, user.username),
        own ? get("SELECT value FROM settings WHERE username = ? AND key = 'showPoints'", [user.username]) : null,
        // (showPoints defaults to on: src/member-prefs.js)
      ]);
      const cal = view.calendar(days);
      const earned = milestones.buildMilestones(mrows, null, { own: false }).earned;
      res.json({
        ok: true,
        own,
        access: "full",
        profile: header(user, isPrivate),
        record: view.record({
          solved: t.solved,
          xp: t.xp,
          level: calcLevel(t.xp, t.solved),
          levels,
          topics,
          own,
          showPoints: showPoints ? showPoints.value !== "0" : true,
        }),
        pins: await resolvePins(p.pins, user.username, own),
        maxPins: view.MAX_PINS,
        calendar: cal,
        lastWeek: activeInLast(cal.days.map((d) => d.date), 7),
        milestones: { earned: earned.length, latest: earned.slice(0, 8) },
      });
    }),
  );

  router.get(
    "/api/profile/:username/milestones",
    h(async (req, res) => {
      const p = await load(req, String(req.params.username || ""));
      if (!p) return res.status(404).json({ ok: false, error: "No member by that name" });
      if (p.acc.level !== "full") return res.json({ ok: true, access: "basic", own: false, counts: { earned: 0 }, earned: [] });
      const [rows, shares] = await Promise.all([milestones.milestoneRows({ all }, p.user.username), milestones.sharesToday({ all, get })]);
      res.json({ ok: true, access: "full", ...milestones.buildMilestones(rows, shares, { own: p.acc.own }) });
    }),
  );

  router.get(
    "/api/profile/:username/card",
    h(async (req, res) => {
      const p = await load(req, String(req.params.username || ""));
      if (!p) return res.status(404).json({ ok: false, error: "No member by that name" });
      const { user } = p;
      // A link preview is seen by anyone: a private profile (or a blocked
      // viewer) gets the name and handle only, whoever asks.
      const hide = p.isPrivate || p.acc.level !== "full";
      if (hide) return res.json({ ok: true, card: view.cardData({ username: user.username, displayName: user.display_name, isPrivate: true }) });
      const [t, days] = await Promise.all([totals(user.username), activityRows(user.username)]);
      res.json({
        ok: true,
        card: view.cardData({
          username: user.username,
          displayName: user.display_name,
          isPrivate: false,
          solved: t.solved,
          level: calcLevel(t.xp, t.solved),
          levels,
          days: days.map((d) => ({ date: d.date, solved: d.problems_solved })),
        }),
      });
    }),
  );

  // What you can pin: your latest solves, your sets, your Workshop problems and public videos.
  router.get(
    "/api/profile/pins/candidates",
    requireAuthenticatedUser,
    h(async (req, res) => {
      const u = me();
      const safe = (sql, args) => all(sql, args).catch(() => []); // a feature's table may not exist yet
      const [problems, sets, workshop, videos] = await Promise.all([
        safe(
          `SELECT p.id, p.title, p.platform AS detail FROM progress pr JOIN problems p ON p.id = pr.problem_rowid
           WHERE pr.username = ? AND pr.status = 'solved' ORDER BY pr.solved_at DESC LIMIT 40`,
          [u],
        ),
        safe("SELECT id, title FROM problem_sets WHERE owner = ? ORDER BY id DESC LIMIT 20", [u]),
        safe("SELECT id, title FROM custom_problems WHERE creator = ? ORDER BY id DESC LIMIT 20", [u]),
        safe("SELECT id, title FROM explain_videos WHERE username = ? AND status = 'ready' AND visibility = 'public' ORDER BY created_at DESC LIMIT 20", [u]),
      ]);
      const row = (type) => (r) => ({ type, id: String(r.id), title: r.title || "Untitled", ...(r.detail ? { detail: r.detail } : {}) });
      res.json({
        ok: true,
        max: view.MAX_PINS,
        candidates: [...problems.map(row("problem")), ...sets.map(row("set")), ...workshop.map(row("workshop")), ...videos.map(row("video"))],
      });
    }),
  );

  router.put(
    "/api/profile/pins",
    requireAuthenticatedUser,
    h(async (req, res) => {
      const u = me();
      let pins;
      try {
        pins = view.normalizePins(req.body?.pins);
      } catch (e) {
        if (e instanceof view.PinError) return res.status(400).json({ ok: false, error: e.message });
        throw e;
      }
      // Only your own things: each pin must resolve as yours.
      const resolved = await resolvePins(pins, u, true);
      if (resolved.length !== pins.length) return res.status(400).json({ ok: false, error: "You can pin only your own solved problems, sets, Workshop problems and public videos" });
      await run(
        `INSERT INTO member_profile(username, pins, updated_at) VALUES(?, ?, ?)
         ON CONFLICT(username) DO UPDATE SET pins = excluded.pins, updated_at = excluded.updated_at`,
        [u, JSON.stringify(pins), Date.now()],
      );
      res.json({ ok: true, pins: resolved });
    }),
  );

  router.put(
    "/api/profile/privacy",
    requireAuthenticatedUser,
    h(async (req, res) => {
      const value = req.body?.private;
      if (typeof value !== "boolean") return res.status(400).json({ ok: false, error: "private must be true or false" });
      await run(
        `INSERT INTO member_profile(username, private, updated_at) VALUES(?, ?, ?)
         ON CONFLICT(username) DO UPDATE SET private = excluded.private, updated_at = excluded.updated_at`,
        [me(), value ? 1 : 0, Date.now()],
      );
      res.json({ ok: true, private: value });
    }),
  );

  return router;
}

/**
 * For other routers (Ask in docs/redesign/LANES.md §4): true when `username`
 * chose "Private profile" and `req`'s viewer is neither them nor staff.
 */
async function hiddenFromViewer({ get }, req, username) {
  const viewer = me();
  if (!username || viewer === username) return false;
  if (hasAnyAdminPerm(req) || can(req, "content.moderate")) return false;
  const row = await get("SELECT private FROM member_profile WHERE username = ?", [username]);
  return !!Number(row?.private);
}

module.exports = { createProfileRouter, hiddenFromViewer };
