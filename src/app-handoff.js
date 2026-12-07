"use strict";
/*
  Sign-in hand-off to the NexoraGuru desktop app (desktop/).

  Google refuses to show its sign-in inside an app's web view, so the app
  opens Google sign-in in the person's browser: /auth/google?app_port=…&app_state=…
  When Google answers, instead of signing the browser in, the server makes a
  one-time pass and sends the browser to the app's own server on this computer:
    http://127.0.0.1:<app_port>/__nexora-app/signin?pass=…&state=…
  The app checks the state is the one it just made, then swaps the pass for a
  session of its own (POST /auth/app-pass). A pass:
  - is 32 random bytes; only its hash is kept, in memory;
  - works once and only for 2 minutes;
  - goes only to 127.0.0.1 (the person's own computer), never to another host.
*/
const crypto = require("crypto");

const TTL_MS = 2 * 60 * 1000;
const MAX_PASSES = 5000;
const passes = new Map(); // sha256(pass) -> { kind, username?, oauthUser?, expires }

const hash = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");

function sweep(now = Date.now()) {
  for (const [k, p] of passes) if (p.expires <= now) passes.delete(k);
  // Never let the map grow without bound: drop the oldest beyond the cap.
  while (passes.size > MAX_PASSES) passes.delete(passes.keys().next().value);
}

/**
  Where the app is waiting, from /auth/google's query, or null. The port is
  where the app's own server listens; the state is the app's random value.
*/
function appTarget(query = {}) {
  const port = Number(query.app_port);
  const state = String(query.app_state || "");
  if (!Number.isInteger(port) || port < 1024 || port > 65535) return null;
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(state)) return null;
  return { port, state };
}

/** A one-time pass for a finished sign-in: `{ kind: "user", username }` or `{ kind: "pending", oauthUser }`. */
function makePass(payload, now = Date.now()) {
  sweep(now);
  const pass = crypto.randomBytes(32).toString("base64url");
  passes.set(hash(pass), { ...payload, expires: now + TTL_MS });
  return pass;
}

/** The pass's sign-in, once; null when unknown, used or expired. */
function takePass(pass, now = Date.now()) {
  if (typeof pass !== "string" || pass.length < 20 || pass.length > 200) return null;
  const key = hash(pass);
  const p = passes.get(key);
  passes.delete(key);
  if (!p || p.expires <= now) return null;
  return p;
}

/** Where the browser goes with the pass: only ever the app on this computer. */
function appSigninUrl(target, pass) {
  const q = new URLSearchParams({ pass, state: target.state });
  return `http://127.0.0.1:${target.port}/__nexora-app/signin?${q}`;
}

module.exports = { appTarget, makePass, takePass, appSigninUrl, TTL_MS, _passes: passes };
