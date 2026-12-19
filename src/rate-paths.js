"use strict";
/*
  Which requests the global rate limit counts: only the API and sign-in. The
  site's own files (hashed scripts, styles, pictures) are never counted: one
  page load fetches about 240 of them, so counting them locked people out of
  the site after two refreshes (2026-12-19).
*/
function isLimitedPath(p) {
  return p === "/api" || p.startsWith("/api/") || p.startsWith("/auth/");
}

module.exports = { isLimitedPath };
