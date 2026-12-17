// Open Graph cards (docs/redesign/06 A5). GET /api/og/:kind/:id.png draws the card for a page (the
// title looked up by src/og/lookup.js, never from the request) and keeps the PNG on disk (OG_DIR,
// default data/og, git-ignored) under a hash of its text, so a changed title draws a new one.
// pageMeta() gives the SPA's index.html the page's own og:/twitter: tags.
"use strict";

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const rateLimit = require("express-rate-limit");
const { renderCard } = require("../og/card");
const { cardFor, publicPage, DEFAULT } = require("../og/lookup");

const DIR = process.env.OG_DIR || path.join(__dirname, "..", "..", "data", "og");
const CARD_VERSION = 1; // bump when the card's look changes
const KINDS = new Set(["default", "subject", "lesson", "gate-question", "gate-paper", "problem", "profile", "live"]);

/** The address a card's kind and id stand for (the reverse of cardFor). */
function pageOf(kind, id) {
  switch (kind) {
    case "subject":
    case "lesson":
      return { path: `/courses/${id}`, query: {} };
    case "gate-question":
      return { path: "/gate/practice", query: { ids: id } };
    case "gate-paper":
      return { path: `/gate/cbt/${id}`, query: {} };
    case "problem":
      return { path: `/solve/${id}`, query: {} };
    case "profile":
      return { path: `/u/${id}`, query: {} };
    case "live":
      return { path: "/live/room", query: {} };
    default:
      return null;
  }
}

const hashOf = (card) =>
  crypto.createHash("sha256").update(JSON.stringify([CARD_VERSION, card.kind, card.id, card.crumb, card.title])).digest("hex").slice(0, 32);

/** The card a request may show: the default when the page is private or unknown. */
async function resolve(kind, id, { get, getSettings }) {
  const page = pageOf(kind, id);
  if (!page) return DEFAULT;
  const settings = await getSettings();
  if (!publicPage(page.path, settings)) return DEFAULT;
  const card = await cardFor(page.path, page.query, { get });
  // The id must name exactly this card: /api/og/lesson/<a subject> is the default, not the subject.
  return card.kind === kind && card.id === id ? card : DEFAULT;
}

async function pngFor(card) {
  const file = path.join(DIR, `${hashOf(card)}.png`);
  try {
    return await fs.promises.readFile(file);
  } catch {
    /* not drawn yet */
  }
  const png = await renderCard(card);
  try {
    await fs.promises.mkdir(DIR, { recursive: true });
    await fs.promises.writeFile(`${file}.tmp`, png);
    await fs.promises.rename(`${file}.tmp`, file);
  } catch {
    /* the disk is only a cache */
  }
  return png;
}

function createOgRouter({ get, getSettings = require("../authz/site-settings").getSettings } = {}) {
  const router = express.Router();
  // Drawing a card takes ~50 ms; the disk cache answers repeats.
  const limiter = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });
  router.get("/api/og/:kind/:id.png", limiter, async (req, res) => {
    try {
      const kind = KINDS.has(req.params.kind) ? req.params.kind : "default";
      // A lesson's id has a slash (dl/place-value); in the address it is written with "~", since
      // some proxies refuse an encoded slash in a path.
      const id = String(req.params.id || "").slice(0, 200).replace(/~/g, "/");
      const card = kind === "default" ? DEFAULT : await resolve(kind, id, { get, getSettings });
      const png = await pngFor(card);
      res.set("Content-Type", "image/png");
      res.set("Cache-Control", "public, max-age=86400");
      res.send(png);
    } catch (e) {
      console.error("[og] card failed:", e.message);
      res.status(500).json({ ok: false, error: "Could not draw the card" });
    }
  });
  return router;
}

const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * The SPA's index.html with this page's own card tags. Returns null when the page keeps the
 * defaults already in index.html (unknown, private, or the default card).
 */
async function pageMeta(html, { pathname, query, base, get, getSettings = require("../authz/site-settings").getSettings }) {
  const settings = await getSettings();
  if (!publicPage(pathname, settings)) return null;
  const card = await cardFor(pathname, query, { get });
  if (card.kind === "default") return null;
  const image = `${base}/api/og/${card.kind}/${encodeURIComponent(card.id.replace(/\//g, "~"))}.png`;
  const title = `${card.title} — NexoraGuru`;
  const alt = `${card.crumb ? `${card.crumb}: ` : ""}${card.title}`;
  const url = `${base}${pathname}${card.kind === "gate-question" ? `?ids=${encodeURIComponent(card.id)}` : ""}`;
  const set = (h, attr, key, value) =>
    h.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), (_m, a, b) => `${a}${escAttr(value)}${b}`);
  let out = html;
  out = set(out, "property", "og:url", url);
  out = set(out, "property", "og:title", title);
  out = set(out, "property", "og:description", card.description);
  out = set(out, "property", "og:image", image);
  out = set(out, "property", "og:image:alt", alt);
  out = set(out, "name", "twitter:title", title);
  out = set(out, "name", "twitter:description", card.description);
  out = set(out, "name", "twitter:image", image);
  return out;
}

module.exports = { createOgRouter, pageMeta, pageOf, resolve, hashOf };
