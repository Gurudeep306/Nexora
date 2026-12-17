// Your own account (docs/redesign/06 §E14).
//
//   DELETE /api/me  { confirm: <your username>, password? }
//     Deletes the account now (the owner's answer 67: no grace period). Needs
//     your password, or, for an account with no password (Google, GitHub), a
//     sign-in in the last 10 minutes. Signs you out everywhere and writes the
//     audit log. What is kept and what is deleted: src/account-delete.js.
//
//   Settings → Devices (06 E3; src/devices.js):
//   GET    /api/me/sessions                  your signed-in devices
//   DELETE /api/me/sessions/:id              sign one out (id: a hash, never the session id)
//   POST   /api/me/sessions/signout-others   every device but this one
//   GET    /api/me/security-events           sign-in and security changes on your account
const express = require("express");
const { all, get, run } = require("../db");
const { sessionKey, parseAgent } = require("../devices");
const { getSessionUser } = require("../middleware/auth");
const { isOwnerName } = require("../authz/permissions");
const { deleteAccount } = require("../account-delete");

const RECENT_MS = 10 * 60 * 1000;

function createMeRouter({ verifyPassword, realtime, isTrustedOrigin = () => true }) {
  const router = express.Router();
  const tries = new Map(); // wrong passwords per member, per 15 minutes

  router.delete("/api/me", async (req, res) => {
    const me = getSessionUser(req)?.username;
    if (!me) return res.status(401).json({ ok: false, error: "Please sign in first" });
    if (!isTrustedOrigin(req)) return res.status(403).json({ ok: false, error: "This request must come from the site itself" });
    try {
      const b = req.body || {};
      if (b.confirm !== me) return res.status(400).json({ ok: false, error: "Type your username exactly to confirm" });
      if (isOwnerName(me)) {
        return res.status(409).json({ ok: false, error: "The site owner's account can't be deleted. Hand the site to someone else first." });
      }
      const user = await get("SELECT username, role, password_hash FROM users WHERE username = ?", [me]);
      if (!user) return res.status(404).json({ ok: false, error: "No such account" });

      const now = Date.now();
      const t = tries.get(me);
      if (t && now - t.start < 15 * 60 * 1000 && t.n >= 5) {
        return res.status(429).json({ ok: false, error: "Too many tries. Wait 15 minutes and try again." });
      }
      if (user.password_hash) {
        const ok = typeof b.password === "string" && b.password && (await verifyPassword(b.password, user.password_hash).catch(() => false));
        if (!ok) {
          const cur = t && now - t.start < 15 * 60 * 1000 ? t : { start: now, n: 0 };
          cur.n++;
          tries.set(me, cur);
          return res.status(403).json({ ok: false, error: "That password isn't right", code: "password" });
        }
      } else if (!(req.session?.signedInAt && now - req.session.signedInAt < RECENT_MS)) {
        return res.status(403).json({ ok: false, error: "Sign in again, then delete your account within 10 minutes", code: "reauth" });
      }

      const summary = await deleteAccount(me);
      // Every device signs out.
      await run("DELETE FROM sessions WHERE json_extract(sess, '$.user.username') = ?", [me]).catch(() => {});
      realtime?.disconnectUser?.(me);
      await run(
        `INSERT INTO audit_log(actor, actor_role, action, target_type, target, before, after, ip, created_at) VALUES(?,?,?,?,?,?,?,?,?)`,
        [me, user.role || null, "account.delete", "user", me, null, JSON.stringify({ kept: summary.kept }), req.ip || null, now],
      ).catch(() => {});
      tries.delete(me);
      req.session?.destroy?.(() => {});
      res.clearCookie?.("nx.sid");
      res.json({ ok: true });
    } catch (e) {
      console.error("[me] delete", e);
      res.status(500).json({ ok: false, error: "Could not finish deleting the account. Try again; what was already removed stays removed." });
    }
  });

  /* ── Devices ── */
  const signedIn = (req, res) => {
    const me = getSessionUser(req)?.username;
    if (!me) res.status(401).json({ ok: false, error: "Please sign in first" });
    return me;
  };
  const audit = (req, me, action, after) =>
    run(
      `INSERT INTO audit_log(actor, actor_role, action, target_type, target, before, after, ip, created_at) VALUES(?,?,?,?,?,?,?,?,?)`,
      [me, null, action, "user", me, null, after ? JSON.stringify(after) : null, req.ip || null, Date.now()],
    ).catch(() => {});
  /** Your live sessions: [{ sid, key, sess }]. */
  async function mySessions(me) {
    const rows = await all("SELECT sid, sess, expires FROM sessions WHERE json_extract(sess, '$.user.username') = ? AND expires > ?", [me, Date.now()]);
    return rows.map((r) => {
      let sess = {};
      try {
        sess = JSON.parse(r.sess);
      } catch {
        // A broken row still shows, as an unknown device.
      }
      return { sid: r.sid, key: sessionKey(r.sid), sess };
    });
  }

  router.get("/api/me/sessions", async (req, res) => {
    const me = signedIn(req, res);
    if (!me) return;
    const list = (await mySessions(me)).map(({ sid, key, sess }) => {
      const { browser, os } = parseAgent(sess.ua);
      return {
        id: key,
        browser,
        os,
        created: sess.signedInAt || null,
        lastSeen: sess.lastSeen || sess.signedInAt || null,
        current: sid === req.sessionID,
      };
    });
    list.sort((a, b) => Number(b.current) - Number(a.current) || (b.lastSeen || 0) - (a.lastSeen || 0));
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, sessions: list });
  });

  router.delete("/api/me/sessions/:id", async (req, res) => {
    const me = signedIn(req, res);
    if (!me) return;
    if (!isTrustedOrigin(req)) return res.status(403).json({ ok: false, error: "This request must come from the site itself" });
    const hit = (await mySessions(me)).find((s) => s.key === req.params.id);
    if (!hit) return res.status(404).json({ ok: false, error: "No such device" });
    await run("DELETE FROM sessions WHERE sid = ?", [hit.sid]);
    const { browser, os } = parseAgent(hit.sess.ua);
    await audit(req, me, "session.signout", { device: `${browser} on ${os}` });
    if (hit.sid === req.sessionID) req.session?.destroy?.(() => {});
    res.json({ ok: true, current: hit.sid === req.sessionID });
  });

  router.post("/api/me/sessions/signout-others", async (req, res) => {
    const me = signedIn(req, res);
    if (!me) return;
    if (!isTrustedOrigin(req)) return res.status(403).json({ ok: false, error: "This request must come from the site itself" });
    const others = (await mySessions(me)).filter((s) => s.sid !== req.sessionID);
    for (const s of others) await run("DELETE FROM sessions WHERE sid = ?", [s.sid]);
    if (others.length) await audit(req, me, "session.signout_others", { count: others.length });
    res.json({ ok: true, signedOut: others.length });
  });

  /** What a member may see of the audit log about their own account. */
  const MEMBER_EVENTS = [
    "session.signout",
    "session.signout_others",
    "passkey.add",
    "passkey.remove",
    "user.signout", // staff signed you out
    "user.reset_link", // staff made you a reset link
    "user.reset",
    "user.role",
    "user.unban",
    "system.signout_all",
  ];
  router.get("/api/me/security-events", async (req, res) => {
    const me = signedIn(req, res);
    if (!me) return;
    const rows = await all(
      `SELECT action, actor, created_at, after FROM audit_log
        WHERE (target = ? OR action = 'system.signout_all') AND action IN (${MEMBER_EVENTS.map(() => "?").join(",")})
        ORDER BY created_at DESC LIMIT 50`,
      [me, ...MEMBER_EVENTS],
    );
    res.set("Cache-Control", "no-store");
    res.json({
      ok: true,
      events: rows.map((r) => {
        let after = null;
        try {
          after = JSON.parse(r.after || "null");
        } catch {
          // ignore
        }
        // Staff names are not shown to members; "you" or "staff" is enough.
        return { action: r.action, by: r.actor === me ? "you" : "staff", at: r.created_at, device: after?.device || null, count: after?.count ?? null };
      }),
    });
  });

  return router;
}

module.exports = { createMeRouter };
