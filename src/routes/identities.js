// Settings → Account → Connected sign-in (docs/redesign/06 E3): which Google and GitHub accounts
// sign in to yours, and disconnecting one (never the last way in). Connecting goes through
// /auth/google/link and /auth/github/link in src/server.js. Rules in src/identities.js.
"use strict";

const express = require("express");
const identities = require("../identities");

function createIdentitiesRouter({ requireAuthenticatedUser, isTrustedOrigin }) {
  const router = express.Router();
  const me = (req) => req.sessionUser?.username || "";
  const wrap = (fn) => (req, res) =>
    fn(req, res).catch((e) => res.status(e.status || 500).json({ ok: false, error: e.status ? e.message : "Something went wrong" }));

  router.get(
    "/api/account/identities",
    requireAuthenticatedUser,
    wrap(async (req, res) => {
      const u = me(req);
      res.json({
        ok: true,
        identities: await identities.listFor(u),
        ways: await identities.waysIn(u),
        available: { google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET), github: !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) },
      });
    }),
  );

  router.delete(
    "/api/account/identities/:provider",
    requireAuthenticatedUser,
    wrap(async (req, res) => {
      if (!isTrustedOrigin(req)) return res.status(403).json({ ok: false, error: "Untrusted origin" });
      const provider = String(req.params.provider);
      if (!identities.PROVIDERS.includes(provider)) return res.status(404).json({ ok: false, error: "That account isn't connected" });
      res.json({ ok: true, identities: await identities.unlink(me(req), provider) });
    }),
  );

  return router;
}

module.exports = { createIdentitiesRouter };
