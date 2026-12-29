// The build's hashed files (/assets/*), answered first (docs/ops/SPEED.md).
//
// One page is well over a hundred of these. They are public and never change,
// so they skip the session, access control and body parsers, and the server
// sends the copy that was compressed once at build time
// (scripts/site/precompress.mjs writes <file>.br next to each file) instead of
// compressing it again for every visitor. With no such copy, or a browser that
// does not take Brotli, the plain file goes out and is compressed on the way.
"use strict";

const fs = require("fs");
const path = require("path");
const express = require("express");
const { clientCacheControl } = require("./static-headers");

const NAME = /^\/([\w.~-]+)$/;
const TYPES = {
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  // PostgreSQL's files for the SQL editor (6 MB plain, 1.3 MB compressed).
  ".data": "application/octet-stream",
};

/** Does this Accept-Encoding take Brotli? ("br;q=0" says no.) */
function takesBrotli(header) {
  const m = /(?:^|,)\s*br\s*(?:;\s*q=([\d.]+))?\s*(?:,|$)/i.exec(String(header || ""));
  return !!m && (m[1] === undefined || Number(m[1]) > 0);
}

function createAssets(dist) {
  const dir = path.join(dist, "assets");
  const setHeaders = (res, filePath) => {
    const rule = clientCacheControl(filePath);
    if (rule) res.setHeader("Cache-Control", rule);
  };
  const plain = express.static(dir, { index: false, redirect: false, setHeaders });
  // Which files have a compressed copy: read again only when a deploy changes the folder.
  let known = { mtimeMs: -1, names: new Set() };
  async function compressed() {
    const { mtimeMs } = await fs.promises.stat(dir);
    if (mtimeMs !== known.mtimeMs) {
      const names = (await fs.promises.readdir(dir)).filter((n) => n.endsWith(".br")).map((n) => n.slice(0, -3));
      known = { mtimeMs, names: new Set(names) };
    }
    return known.names;
  }

  return async function assets(req, res, next) {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const name = NAME.exec(req.path)?.[1];
    const type = name && TYPES[path.extname(name).toLowerCase()];
    if (type) {
      res.vary("Accept-Encoding");
      if (takesBrotli(req.headers["accept-encoding"])) {
        const has = await compressed().catch(() => null);
        if (has?.has(name)) {
          res.setHeader("Content-Type", type);
          res.setHeader("Content-Encoding", "br");
          setHeaders(res, path.join(dir, name));
          return res.sendFile(`${name}.br`, { root: dir, cacheControl: false }, (err) => {
            if (!err || res.headersSent) return;
            for (const h of ["Content-Type", "Content-Encoding", "Cache-Control"]) res.removeHeader(h);
            plain(req, res, next);
          });
        }
      }
    }
    return plain(req, res, next);
  };
}

module.exports = { createAssets, takesBrotli };
