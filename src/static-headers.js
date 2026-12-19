// Cache rules for the React client's files (client/dist), one place for the
// server and its test (tests/static-headers.test.js).
//   index.html     always checked, so a deploy shows on the next load
//   version.json   never cached: open tabs compare it with their own build
//                  (the update card, docs/redesign/02-shell.md §17)
//   assets/*       content-hashed, never change: cached for a year
"use strict";
const path = require("path");

function clientCacheControl(filePath) {
  if (filePath.endsWith("index.html")) return "no-cache";
  if (filePath.endsWith(`${path.sep}version.json`) || filePath === "version.json") return "no-store";
  if (filePath.includes(`${path.sep}assets${path.sep}`)) return "public, max-age=31536000, immutable";
  return null;
}

module.exports = { clientCacheControl };
