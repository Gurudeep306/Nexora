// The page in one go (docs/ops/SPEED.md): index.html is sent with the list of
// files its address needs (client/dist/route-preload.json, written by the
// build, client/route-preload.ts) and starts that page's first API calls at
// once, so code and data arrive side by side instead of one after another.
// Without the list (an older build) the page is sent as it is.
"use strict";

const fs = require("fs");
const path = require("path");

/**
 * The first calls each address makes, exactly as the page asks for them: the
 * client takes the answer that is already on its way (client/src/lib/boot.ts).
 * GET only, and only what the first view shows. `{me}` is the signed-in name.
 */
const EVERY_PAGE = ["/api/auth/status", "/api/site/status"];
const EVERY_MEMBER_PAGE = ["/api/stats?username={me}"];
const DATA = [
  [/^\/jobs$/, (q) => (q ? [] : ["/api/jobs/openings?limit=30&offset=0", "/api/jobs/stats"])],
  [/^\/jobs\/(\d+)[^/]*$/, (q, m) => [`/api/jobs/openings/${m[1]}`]],
  [/^\/jobs\/companies\/([a-z0-9-]{1,80})$/, (q, m) => [`/api/jobs/companies/${m[1]}`]],
  [/^\/courses$/, () => ["/api/courses/tree"]],
  [/^\/gate$/, () => ["/api/gate/me/plan", "/api/gate/meta"]],
];

function firstCalls(pathname, search, user) {
  const out = [...EVERY_PAGE];
  if (user) out.push(...EVERY_MEMBER_PAGE.map((u) => u.replace("{me}", encodeURIComponent(user))));
  for (const [re, urls] of DATA) {
    const m = re.exec(pathname);
    if (m) return [...out, ...urls(search, m)];
  }
  return out;
}

const cleanPath = (p) => (p.length > 1 ? p.replace(/\/+$/, "") || "/" : p);

function createRoutePreload(dist) {
  const file = path.join(dist, "route-preload.json");
  let cache = null; // { mtimeMs, rows }
  function rows() {
    let mtimeMs;
    try {
      mtimeMs = fs.statSync(file).mtimeMs;
    } catch {
      return [];
    }
    if (!cache || cache.mtimeMs !== mtimeMs) {
      try {
        cache = { mtimeMs, rows: JSON.parse(fs.readFileSync(file, "utf8")).map((r) => ({ ...r, re: new RegExp(r.path) })) };
      } catch {
        cache = { mtimeMs, rows: [] };
      }
    }
    return cache.rows;
  }

  /** The files this address needs: [] when it is not in the list. */
  function filesFor(pathname, signedIn) {
    const row = rows().find((r) => r.re.test(cleanPath(pathname)));
    return (row && (signedIn ? row.member : row.guest)) || [];
  }

  /** index.html for one request. `user`: the signed-in name, or null. */
  function inject(html, { pathname, search = "", user = null }) {
    const files = filesFor(pathname, !!user);
    const links = files.map((f) =>
      f.endsWith(".css") ? `<link rel="preload" as="style" crossorigin href="/${f}">` : `<link rel="modulepreload" crossorigin href="/${f}">`,
    );
    // JSON inside a script: "<" is written so that nothing can close the tag.
    const urls = JSON.stringify(firstCalls(cleanPath(pathname), search, user)).replace(/</g, "\\u003c");
    const calls = `<script>(function(b){${urls}.forEach(function(u){b[u]={at:Date.now(),res:fetch(u,{credentials:'include'})};b[u].res.catch(function(){})})})(window.__nxBoot={})</script>`;
    // The calls go first in <head>: a script after a stylesheet waits for it to download.
    return html.replace("<head>", () => `<head>${calls}`).replace("</head>", () => `${links.join("")}</head>`);
  }

  return { filesFor, inject };
}

module.exports = { createRoutePreload, firstCalls };
