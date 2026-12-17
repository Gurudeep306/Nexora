// Passkeys: sign in with a fingerprint, face or device PIN (WebAuthn), through SimpleWebAuthn
// (@simplewebauthn/server, MIT). Plan: docs/redesign/06-brand-account-admin.md B6.
//
// - The relying party is the site's own address (PUBLIC_URL, else APP_URL), never the Host header.
// - Challenges live in the session for 5 minutes and work once.
// - A passkey sign-in finishes like a password sign-in (src/auth-signin.js): bans, private mode,
//   a new session id. No second factor is asked after a passkey.
// - Removing the last way in (no password and no other passkey) is refused.
"use strict";

const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} = require("@simplewebauthn/server");
const { errMessage } = require("../http-error");
const { deployConfig } = require("../deploy-config");
const { finishSignIn } = require("../auth-signin");

const CHALLENGE_TTL = 5 * 60 * 1000;
const MAX_PASSKEYS = 20;

/** The relying party: the site's own host and origin(s). */
function relyingParty(env = process.env) {
  const c = deployConfig(env);
  const base = new URL(c.publicUrl || c.appUrl);
  // Outside production the dev client (Vite) runs on its own port, so allowed origins count too.
  const origins = new Set([base.origin]);
  if (!c.isProd) for (const o of c.allowedOrigins) origins.add(o);
  return { rpID: base.hostname, rpName: "NexoraGuru", origins: [...origins] };
}

/** A short name for a new passkey from the browser's user agent: "Mac · Chrome". */
function nameFromAgent(ua = "") {
  const os = /iPhone|iPad/.test(ua) ? "iPhone or iPad" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "This device";
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return browser ? `${os} · ${browser}` : os;
}

function takeChallenge(req, kind) {
  const c = req.session?.passkeyChallenge;
  if (req.session) delete req.session.passkeyChallenge;
  if (!c || c.kind !== kind || Date.now() - c.at > CHALLENGE_TTL) return null;
  return c.value;
}

function createPasskeysRouter({ get, all, run, getSessionUser, persistSessionUser, requireAuthenticatedUser }) {
  const router = express.Router();
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false });
  const h = (fn) => async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  };
  const signedIn = (req) => getSessionUser(req)?.username || null;

  async function audit(req, username, action, target) {
    await run(
      `INSERT INTO audit_log(actor, actor_role, action, target_type, target, before, after, ip, created_at) VALUES(?,?,?,?,?,?,?,?,?)`,
      [username, null, action, "passkey", target, null, null, req.ip || null, Date.now()],
    ).catch(() => {});
  }

  /* ── Sign in ─────────────────────────────────────────────────────── */

  router.post("/api/passkeys/login/options", limiter, h(async (req, res) => {
    const { rpID } = relyingParty();
    // allowCredentials empty: the browser offers the passkeys it holds for this site (autofill).
    const options = await generateAuthenticationOptions({ rpID, userVerification: "preferred", allowCredentials: [] });
    req.session.passkeyChallenge = { kind: "login", value: options.challenge, at: Date.now() };
    res.json({ ok: true, options });
  }));

  router.post("/api/passkeys/login/verify", limiter, h(async (req, res) => {
    const response = req.body?.response;
    const expectedChallenge = takeChallenge(req, "login");
    if (!expectedChallenge) return res.status(400).json({ ok: false, error: "This sign-in took too long. Try again." });
    if (!response || typeof response.id !== "string") return res.status(400).json({ ok: false, error: "No passkey was sent." });
    const row = await get("SELECT * FROM passkeys WHERE id=?", [response.id]);
    if (!row) return res.status(404).json({ ok: false, unknownCredential: true, error: "This passkey isn't on any account here." });
    const { rpID, origins } = relyingParty();
    let verification;
    try {
      verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge,
        expectedOrigin: origins,
        expectedRPID: rpID,
        credential: {
          id: row.id,
          publicKey: new Uint8Array(row.public_key),
          counter: Number(row.counter) || 0,
          transports: row.transports ? JSON.parse(row.transports) : undefined,
        },
        requireUserVerification: false,
      });
    } catch (e) {
      return res.status(400).json({ ok: false, error: "That passkey could not be checked." });
    }
    if (!verification.verified) return res.status(400).json({ ok: false, error: "That passkey could not be checked." });
    await run("UPDATE passkeys SET counter=?, last_used_at=? WHERE id=?", [verification.authenticationInfo.newCounter, Date.now(), row.id]);
    const user = await get("SELECT * FROM users WHERE username=?", [row.username]);
    if (!user) return res.status(404).json({ ok: false, unknownCredential: true, error: "This passkey isn't on any account here." });
    await finishSignIn(req, res, user, { run, persistSessionUser, remember: req.body?.remember !== false });
  }));

  /* ── Add a passkey (signed in) ───────────────────────────────────── */

  router.post("/api/passkeys/register/options", limiter, requireAuthenticatedUser, h(async (req, res) => {
    const username = signedIn(req);
    const mine = await all("SELECT id, transports FROM passkeys WHERE username=?", [username]);
    if (mine.length >= MAX_PASSKEYS) return res.status(400).json({ ok: false, error: `You can keep up to ${MAX_PASSKEYS} passkeys.` });
    const user = await get("SELECT username, display_name FROM users WHERE username=?", [username]);
    const { rpID, rpName } = relyingParty();
    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: user.username,
      userDisplayName: user.display_name || user.username,
      attestationType: "none",
      excludeCredentials: mine.map((m) => ({ id: m.id, transports: m.transports ? JSON.parse(m.transports) : undefined })),
      authenticatorSelection: { residentKey: "required", userVerification: "preferred" },
    });
    req.session.passkeyChallenge = { kind: "register", value: options.challenge, at: Date.now(), userId: options.user.id };
    res.json({ ok: true, options });
  }));

  router.post("/api/passkeys/register/verify", limiter, requireAuthenticatedUser, h(async (req, res) => {
    const username = signedIn(req);
    const expectedChallenge = takeChallenge(req, "register");
    if (!expectedChallenge) return res.status(400).json({ ok: false, error: "This took too long. Try again." });
    const { rpID, origins } = relyingParty();
    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response: req.body?.response,
        expectedChallenge,
        expectedOrigin: origins,
        expectedRPID: rpID,
        requireUserVerification: false,
      });
    } catch (e) {
      return res.status(400).json({ ok: false, error: "That passkey could not be added." });
    }
    if (!verification.verified || !verification.registrationInfo) return res.status(400).json({ ok: false, error: "That passkey could not be added." });
    const { credential, aaguid, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    const taken = await get("SELECT username FROM passkeys WHERE id=?", [credential.id]);
    if (taken) return res.status(409).json({ ok: false, error: "This passkey is already added." });
    const name = String(req.body?.name || nameFromAgent(req.get("user-agent"))).slice(0, 60);
    await run(
      `INSERT INTO passkeys(id, username, public_key, counter, transports, aaguid, device_type, backed_up, name, created_at) VALUES(?,?,?,?,?,?,?,?,?,?)`,
      [credential.id, username, Buffer.from(credential.publicKey), credential.counter || 0, JSON.stringify(credential.transports || req.body?.response?.response?.transports || []), aaguid || null, credentialDeviceType || null, credentialBackedUp ? 1 : 0, name, Date.now()],
    );
    await audit(req, username, "passkey.add", credential.id);
    res.json({ ok: true, passkey: { id: credential.id, name } });
  }));

  /* ── The member's passkeys ───────────────────────────────────────── */

  router.get("/api/me/passkeys", requireAuthenticatedUser, h(async (req, res) => {
    const rows = await all("SELECT id, name, device_type, backed_up, created_at, last_used_at FROM passkeys WHERE username=? ORDER BY created_at", [signedIn(req)]);
    res.json({ ok: true, passkeys: rows.map((r) => ({ id: r.id, name: r.name, synced: !!r.backed_up, createdAt: r.created_at, lastUsedAt: r.last_used_at })) });
  }));

  router.patch("/api/me/passkeys/:id", requireAuthenticatedUser, h(async (req, res) => {
    const name = String(req.body?.name || "").trim().slice(0, 60);
    if (!name) return res.status(400).json({ ok: false, error: "Give the passkey a name." });
    const r = await run("UPDATE passkeys SET name=? WHERE id=? AND username=?", [name, req.params.id, signedIn(req)]);
    if (!r?.changes) return res.status(404).json({ ok: false, error: "No such passkey." });
    res.json({ ok: true });
  }));

  router.delete("/api/me/passkeys/:id", requireAuthenticatedUser, h(async (req, res) => {
    const username = signedIn(req);
    const row = await get("SELECT id FROM passkeys WHERE id=? AND username=?", [req.params.id, username]);
    if (!row) return res.status(404).json({ ok: false, error: "No such passkey." });
    const user = await get("SELECT password_hash, auth_provider FROM users WHERE username=?", [username]);
    const others = await get("SELECT COUNT(*) AS n FROM passkeys WHERE username=? AND id<>?", [username, row.id]);
    const otherWay = !!user?.password_hash || (user?.auth_provider && user.auth_provider !== "manual") || Number(others?.n) > 0;
    if (!otherWay) return res.status(409).json({ ok: false, lastWayIn: true, error: "This is your only way to sign in. Set a password or add another passkey first." });
    await run("DELETE FROM passkeys WHERE id=? AND username=?", [row.id, username]);
    await audit(req, username, "passkey.remove", row.id);
    res.json({ ok: true });
  }));

  return router;
}

module.exports = { createPasskeysRouter, relyingParty, nameFromAgent };
