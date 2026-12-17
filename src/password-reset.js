// Password reset links.
//
// A link carries a random 32-byte token; only its SHA-256 is stored
// (table password_resets), so a database copy can't be used to reset
// anyone's password. A link works once, expires (30 minutes when a member
// asks by email, 24 hours when staff make one in Admin), and making a new one
// retires the member's older links.
const crypto = require("crypto");
const { get, run } = require("./db");

const SELF_TTL = 30 * 60 * 1000;
const STAFF_TTL = 24 * 60 * 60 * 1000;
const { MIN_PASSWORD } = require("./pwned");

const hashToken = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const looksLikeToken = (t) => typeof t === "string" && /^[A-Za-z0-9_-]{40,64}$/.test(t);

/** A new link for `username`; returns the raw token (never stored). */
async function createResetToken(username, { ttl = SELF_TTL, by = null } = {}) {
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  // Older unused links for this member stop working.
  await run("UPDATE password_resets SET used_at=? WHERE username=? AND used_at IS NULL", [now, username]);
  await run("INSERT INTO password_resets(token_hash, username, created_by, created_at, expires_at) VALUES(?,?,?,?,?)", [
    hashToken(token),
    username,
    by,
    now,
    now + ttl,
  ]);
  // Old rows are only clutter.
  await run("DELETE FROM password_resets WHERE expires_at < ?", [now - 7 * 24 * 60 * 60 * 1000]).catch(() => {});
  return { token, expiresAt: now + ttl };
}

/** The live link for a token, or null when it is unknown, used or expired. */
async function findResetToken(token) {
  if (!looksLikeToken(token)) return null;
  const row = await get("SELECT username, expires_at, used_at FROM password_resets WHERE token_hash=?", [hashToken(token)]);
  if (!row || row.used_at || row.expires_at < Date.now()) return null;
  return row;
}

/** Marks the link used; true only for the one caller that wins a race. */
async function consumeResetToken(token) {
  const r = await run("UPDATE password_resets SET used_at=? WHERE token_hash=? AND used_at IS NULL AND expires_at >= ?", [
    Date.now(),
    hashToken(token),
    Date.now(),
  ]);
  return (r?.changes ?? r?.rowsAffected ?? 0) > 0;
}

module.exports = { createResetToken, findResetToken, consumeResetToken, hashToken, SELF_TTL, STAFF_TTL, MIN_PASSWORD };
