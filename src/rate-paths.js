"use strict";
/*
  Rate-limit rules.

  isLimitedPath: the global limit counts only the API and sign-in. The site's
  own files (hashed scripts, styles, pictures) are never counted: one page
  load fetches about 240 of them, so counting them locked people out of the
  site after two refreshes (2026-12-19).

  limitKey: who a request is counted against. A signed-in member is counted
  as themselves; a visitor by their address. In India many people share one
  address (Jio and Airtel carrier NAT, college Wi-Fi), so counting members by
  address let one busy classroom lock everyone out.

  authKey: sign-in attempts are counted per address and per account typed, so
  guessing one account's password stays limited while classmates on the same
  Wi-Fi can still sign in.
*/
const { ipKeyGenerator } = require("express-rate-limit");

function isLimitedPath(p) {
  return p === "/api" || p.startsWith("/api/") || p.startsWith("/auth/");
}

function limitKey(req) {
  const u = req.session?.user;
  const id = u && (u.id ?? u.username);
  return id != null && id !== "" ? `u:${id}` : `ip:${ipKeyGenerator(String(req.ip || ""))}`;
}

function authKey(req) {
  const b = req.body && typeof req.body === "object" ? req.body : {};
  const who = String(b.username || b.identifier || b.email || "").trim().toLowerCase().slice(0, 120);
  return `ip:${ipKeyGenerator(String(req.ip || ""))}|${who}`;
}

module.exports = { isLimitedPath, limitKey, authKey };
