// Your own account (docs/redesign/06 §E14).
//
//   DELETE /api/me  { confirm: <your username>, password? }
//     Deletes the account now (the owner's answer 67: no grace period). Needs
//     your password, or, for an account with no password (Google, GitHub), a
//     sign-in in the last 10 minutes. Signs you out everywhere and writes the
//     audit log. What is kept and what is deleted: src/account-delete.js.
const express = require("express");
const { get, run } = require("../db");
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

  return router;
}

module.exports = { createMeRouter };
