// Real-user speed (src/vitals.js): POST /api/vitals from the browser (no sign-in, rate-limited, sent
// with navigator.sendBeacon, so the body may arrive as text/plain), and GET /api/admin/vitals for
// Admin → Server health.
"use strict";

const express = require("express");
const rateLimit = require("express-rate-limit");
const vitals = require("../vitals");
const P = require("../authz/permissions");
const { errMessage } = require("../http-error");

function createVitalsRouter() {
  const router = express.Router();
  const limiter = rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
  const body = express.json({ type: ["application/json", "text/plain"], limit: "4kb" });

  let lastPrune = 0;
  router.post("/api/vitals", limiter, body, async (req, res) => {
    try {
      const rows = vitals.parseReport(req.body);
      if (!rows) return res.status(400).json({ ok: false, error: "Not a speed report" });
      await vitals.store(rows);
      if (Date.now() - lastPrune > 6 * 3600 * 1000) {
        lastPrune = Date.now();
        vitals.prune().catch(() => {});
      }
      res.status(204).end();
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.get("/api/admin/vitals", P.requirePerm("analytics.view"), async (req, res) => {
    try {
      const days = Math.min(30, Math.max(1, Number.parseInt(req.query.days, 10) || 7));
      res.json({ ok: true, ...(await vitals.summary({ days })) });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  return router;
}

module.exports = { createVitalsRouter };
