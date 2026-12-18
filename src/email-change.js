// Changing an account's email (docs/redesign/06 E2).
//
// The member gives the new address and, when the account has a password,
// the current one. When email is set up, the new address gets a link
// (only its SHA-256 is stored, in email_changes): it works once, for 24
// hours, and a newer request retires older links. The change happens when
// the link is opened, and the old address is told. When email is not set
// up there is no way to send the link, so the change happens at once (the
// password already proved it is the member).
//
// An address another account already uses is refused: two accounts sharing
// one email sign neither in by email (src/routes/auth.js).
const crypto = require("crypto");
const { get, run } = require("./db");

const TTL = 24 * 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

const hashToken = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const looksLikeToken = (t) => typeof t === "string" && /^[A-Za-z0-9_-]{40,64}$/.test(t);

/** The address as stored (trimmed, lower case), or null when it isn't one. */
function cleanEmail(v) {
  const e = String(v ?? "").trim().toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
}

/** "a•••@gmail.com": enough to recognise, not enough to copy. */
function maskEmail(e) {
  const [user, domain] = String(e).split("@");
  if (!domain) return "•••";
  return `${user.slice(0, 1)}•••@${domain}`;
}

/** Another account already uses this address. */
async function emailTaken(email, username) {
  const row = await get("SELECT username FROM users WHERE lower(email) = ? AND username <> ? LIMIT 1", [email, username]);
  return !!row;
}

/** A new link for `username` to use `email`; returns the raw token (never stored). */
async function createEmailChange(username, email) {
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  await run("UPDATE email_changes SET used_at=? WHERE username=? AND used_at IS NULL", [now, username]);
  await run("INSERT INTO email_changes(token_hash, username, email, created_at, expires_at) VALUES(?,?,?,?,?)", [hashToken(token), username, email, now, now + TTL]);
  await run("DELETE FROM email_changes WHERE expires_at < ?", [now - 7 * 24 * 60 * 60 * 1000]).catch(() => {});
  return { token, expiresAt: now + TTL };
}

/** Uses a link once: the row when this caller won it, else null (unknown, used or expired). */
async function consumeEmailChange(token) {
  if (!looksLikeToken(token)) return null;
  const h = hashToken(token);
  const row = await get("SELECT username, email, expires_at, used_at FROM email_changes WHERE token_hash=?", [h]);
  if (!row || row.used_at || row.expires_at < Date.now()) return null;
  const r = await run("UPDATE email_changes SET used_at=? WHERE token_hash=? AND used_at IS NULL", [Date.now(), h]);
  return (r?.changes ?? r?.rowsAffected ?? 0) > 0 ? row : null;
}

/** The member's waiting change, if any: { email, expiresAt }. */
async function pendingEmailChange(username) {
  const row = await get("SELECT email, expires_at FROM email_changes WHERE username=? AND used_at IS NULL AND expires_at >= ? ORDER BY created_at DESC LIMIT 1", [username, Date.now()]);
  return row ? { email: row.email, expiresAt: row.expires_at } : null;
}

/** Cancels the member's waiting change. */
async function cancelEmailChange(username) {
  await run("UPDATE email_changes SET used_at=? WHERE username=? AND used_at IS NULL", [Date.now(), username]);
}

module.exports = { TTL, cleanEmail, maskEmail, emailTaken, createEmailChange, consumeEmailChange, pendingEmailChange, cancelEmailChange, hashToken };
