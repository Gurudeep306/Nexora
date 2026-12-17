// The password rule (NIST SP 800-63B-4 and OWASP): at least 8 characters, at most 200, spaces
// allowed, no composition rules, and never a password that is common or known from a breach.
//
// The breach check uses the free Pwned Passwords range API with k-anonymity: only the first five
// hex characters of the password's SHA-1 leave the server, and the matching is done here. The API
// needs no key and has no rate limit or attribution requirement (haveibeenpwned.com/API/v3, checked
// 2026-12-17). If it is slow or down, the password is allowed (fail open) and one line is logged.
// Used on register, reset and password change; never on sign-in.
"use strict";

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 200;
const TIMEOUT_MS = 1500;
const RANGE_URL = "https://api.pwnedpasswords.com/range/";

let common = null;
function commonPasswords() {
  if (!common) {
    const text = fs.readFileSync(path.join(__dirname, "data", "common-passwords.txt"), "utf8");
    common = new Set(text.split("\n").filter((l) => l && !l.startsWith("#")).map((l) => l.trim().toLowerCase()));
  }
  return common;
}

/** Network check on by default; off inside node --test unless PWNED_CHECK=on. */
function networkEnabled() {
  if (process.env.PWNED_CHECK === "off") return false;
  if (process.env.PWNED_CHECK === "on") return true;
  return !process.env.NODE_TEST_CONTEXT;
}

/** True when the Pwned Passwords range says this password was seen in a breach. Null when unknown. */
async function seenInBreach(password, fetchImpl = globalThis.fetch) {
  const hash = crypto.createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(RANGE_URL + prefix, { headers: { "Add-Padding": "true", "User-Agent": "NexoraGuru-password-check" }, signal: ac.signal });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const body = await res.text();
    for (const line of body.split("\n")) {
      const [s, count] = line.trim().split(":");
      // Padding lines carry a count of 0.
      if (s === suffix && Number(count) > 0) return true;
    }
    return false;
  } catch (e) {
    console.warn(`[pwned] check skipped: ${e && e.name === "AbortError" ? "timed out" : e && e.message}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Why this new password is refused, or null when it is fine.
 * opts.fetch replaces fetch (tests); opts.network forces the breach check on or off.
 */
async function passwordProblem(password, opts = {}) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (password.length > MAX_PASSWORD) return `Use at most ${MAX_PASSWORD} characters.`;
  if (commonPasswords().has(password.toLowerCase())) return "This password is one of the most common ones. Choose another.";
  const network = opts.network ?? networkEnabled();
  if (network && (await seenInBreach(password, opts.fetch)) === true) {
    return "This password has appeared in a data breach. Choose another.";
  }
  return null;
}

module.exports = { passwordProblem, seenInBreach, MIN_PASSWORD, MAX_PASSWORD };
