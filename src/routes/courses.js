// The Courses tree: subjects, chapters, lessons and their links, laid out at
// build time (scripts/courses/build-tree.mjs → content/courses/_tree.json).
// Served as one cached file; the browser never lays anything out.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");

const TREE = path.join(__dirname, "..", "..", "content", "courses", "_tree.json");

function createCoursesRouter() {
  const router = express.Router();
  let cache = null; // { mtime, body, etag }

  function load() {
    const st = fs.statSync(TREE);
    if (!cache || cache.mtime !== st.mtimeMs) {
      const body = fs.readFileSync(TREE);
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

module.exports = { createCoursesRouter };
