// The Courses tree: subjects, chapters, lessons and their links, laid out at
// build time (scripts/courses/build-tree.mjs → content/courses/_tree.json).
// Served as one cached file; the browser never lays anything out.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");

const TREE = path.join(__dirname, "..", "..", "content", "courses", "_tree.json");

/**
 * A subject with no written lesson yet is served as "coming soon" with no
 * chapters or lessons (owner, 2026-12-18: "which subjects are not written,
 * just put there coming soon, no fake chapters, nothing"). Its past GATE
 * questions (real) stay. The DSA course counts as written. A ready subject
 * keeps only its written chapters.
 */
function onlyWritten(tree) {
  for (const s of tree.subjects || []) {
    if (s.id === "dsa" || s.written > 0) {
      // A ready subject shows only its written chapters; the rest are still being written.
      if (s.id !== "dsa") {
        s.chapters = (s.chapters || []).filter((c) => c.written);
        s.lessons = s.chapters.reduce((n, c) => n + (c.lessons || []).length, 0);
      }
      continue;
    }
    s.soon = true;
    s.chapters = [];
    s.lessons = 0;
  }
  return tree;
}

function createCoursesRouter() {
  const router = express.Router();
  let cache = null; // { mtime, body, etag }

  function load() {
    const st = fs.statSync(TREE);
    if (!cache || cache.mtime !== st.mtimeMs) {
      const body = Buffer.from(JSON.stringify(onlyWritten(JSON.parse(fs.readFileSync(TREE, "utf8")))));
      cache = { mtime: st.mtimeMs, body, etag: `"${crypto.createHash("sha1").update(body).digest("hex").slice(0, 16)}"` };
    }
    return cache;
  }

  router.get("/api/courses/tree", (req, res) => {
    let c;
    try {
      c = load();
    } catch {
      return res.status(503).json({ error: "The courses tree is not built yet" });
    }
    res.set("ETag", c.etag);
    res.set("Cache-Control", "public, max-age=300");
    if (req.headers["if-none-match"] === c.etag) return res.status(304).end();
    res.type("application/json").send(c.body);
  });

  return router;
}

module.exports = { createCoursesRouter, onlyWritten };
