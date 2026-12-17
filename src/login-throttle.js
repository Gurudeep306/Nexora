// Per-account sign-in throttle (docs/redesign/06 B1.7; OWASP authentication cheat sheet).
// Failed password sign-ins are counted per lower-cased username, whether or not the account exists,
// so the answer can't be used to probe for accounts. After 5 failures within 15 minutes the name waits
// 30 seconds, doubling with each further failure to at most 15 minutes. Only the password form uses
// it: a passkey or a reset link never waits, so nobody can lock a member out by guessing.
// The counts live in the cache store (`login_fail`): losing them only resets the waits.
"use strict";

const { run, get } = require("./db");

const WINDOW_MS = 15 * 60 * 1000;
const FREE_FAILS = 5;
const FIRST_WAIT_MS = 30 * 1000;
const MAX_WAIT_MS = 15 * 60 * 1000;

let ready = null;
const ensure = () =>
  (ready ||= run(
    "CREATE TABLE IF NOT EXISTS login_fail (username TEXT PRIMARY KEY, count INTEGER NOT NULL, first_at INTEGER NOT NULL, until INTEGER NOT NULL DEFAULT 0)",
  ).catch((e) => {
    ready = null;
    throw e;
  }));

const key = (name) => String(name || "").toLowerCase().slice(0, 64);

/** Seconds this name must still wait before trying a password again (0 = may try now). */
async function waitFor(name, now = Date.now()) {
  await ensure();
  const row = await get("SELECT until FROM login_fail WHERE username = ?", [key(name)]);
  return row && row.until > now ? Math.ceil((row.until - now) / 1000) : 0;
}

/** Wait after the n-th failure in the window (n counts from 1). */
function waitAfter(n) {
  if (n < FREE_FAILS) return 0;
  return Math.min(MAX_WAIT_MS, FIRST_WAIT_MS * 2 ** (n - FREE_FAILS));
}

/** Count one failure; returns the seconds to wait now (0 if none). */
async function recordFailure(name, now = Date.now()) {
  await ensure();
  const k = key(name);
  const row = await get("SELECT count, first_at FROM login_fail WHERE username = ?", [k]);
  const fresh = !row || now - row.first_at > WINDOW_MS;
  const count = fresh ? 1 : row.count + 1;
  const first = fresh ? now : row.first_at;
  const wait = waitAfter(count);
  await run(
    "INSERT INTO login_fail(username, count, first_at, until) VALUES(?,?,?,?) ON CONFLICT(username) DO UPDATE SET count = excluded.count, first_at = excluded.first_at, until = excluded.until",
    [k, count, first, wait ? now + wait : 0],
  );
  return Math.ceil(wait / 1000);
}

/** A right password clears the count. */
async function clearFailures(name) {
  await ensure();
  await run("DELETE FROM login_fail WHERE username = ?", [key(name)]);
}

module.exports = { waitFor, recordFailure, clearFailures, waitAfter, FREE_FAILS, WINDOW_MS };
