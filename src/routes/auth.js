const express = require("express");
const rateLimit = require("express-rate-limit");
const { errMessage } = require("../http-error");
const { persistUpload } = require("../upload-store");
const { isSetAvatar, normalizeAvatar } = require("../avatar-set");
const { regenerateSession, sanitizeSessionUser } = require("../middleware/auth");
const { renameUserEverywhere } = require("../user-rename");
const { isOwnerName } = require("../authz/permissions");
const { getSettings, privateModeActive } = require("../authz/site-settings");
const { banPayload } = require("../authz/access");
const { createResetToken, findResetToken, consumeResetToken, SELF_TTL } = require("../password-reset");
const { passwordProblem } = require("../pwned");
const { notHiddenSql } = require("../members/hidden");
const { finishSignIn, signInRefusal } = require("../auth-signin");
const throttle = require("../login-throttle");
const { emailConfigured, sendEmail, resetEmail, confirmEmailEmail, emailChangedEmail } = require("../email");
const emailChange = require("../email-change");
const { deployConfig } = require("../deploy-config");

// Reset links always point at the site's own address (never the request's
// Host header, which a caller could forge to steal a link).
const siteBase = () => {
  const c = deployConfig();
  return c.publicUrl || c.appUrl;
};

// Columns that must never leave the server, whoever is asking.
const SECRET_USER_FIELDS = ["password_hash", "provider_id"];

/** A users row safe to return to the client. Email is only shown to its owner. */
function publicUserRow(user, { self = false } = {}) {
  if (!user) return null;
  const out = { ...user };
  for (const f of SECRET_USER_FIELDS) delete out[f];
  if (!self) delete out.email;
  return out;
}

function createAuthRouter(deps) {
  const {
    authLimiter,
    all,
    clearSessionUser,
    get,
    getAuthProviders,
    getSessionUser,
    hashPassword,
    persistSessionUser,
    requireAuthenticatedUser,
    requireSelfOrAdmin,
    run,
    verifyPassword,
    path,
    fs,
    calcLevel,
    calcStreak,
  } = deps;

  const router = express.Router();

  // Brute-force protection. These are separate from the shared authLimiter so
  // the debounced username-availability check can't use up a user's budget.
  // Login only counts failed attempts, so normal sign-ins are never blocked.
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    // The form counts down, so the answer says how long to wait (docs/redesign/06 B).
    handler: (req, res, _next, options) => {
      const reset = req.rateLimit?.resetTime ? new Date(req.rateLimit.resetTime).getTime() : Date.now() + options.windowMs;
      res.status(options.statusCode).json({
        ok: false,
        error: "Too many sign-in attempts — try again in a few minutes.",
        retryAfter: Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
      });
    },
  });
  const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many sign-up attempts — try again later." },
  });

  // Usernames are unique case-insensitively ("GuruDeep" may not shadow
  // "gurudeep"). The PRIMARY KEY is case-sensitive, so check explicitly.
  const findUsernameNoCase = (name) =>
    get("SELECT username FROM users WHERE username = ? COLLATE NOCASE", [name]);

  // Hash compared against when the username doesn't exist, so an unknown user
  // and a wrong password take about the same time.
  let dummyHashPromise = null;
  const dummyHash = () => (dummyHashPromise ||= hashPassword("nexora-dummy-password"));
  const LOGIN_FAILED = "That username or password didn't match.";

  // The per-account wait (src/login-throttle.js): the same 429 shape as loginLimiter.
  const tooMany = (res, seconds) => {
    res.set("Retry-After", String(seconds));
    return res.status(429).json({ ok: false, error: "Too many sign-in attempts — try again in a few minutes.", retryAfter: seconds });
  };

  // Up to two free usernames close to a taken one ("asha" → "asha_cs", "asha7"), for the sign-up form.
  async function usernameSuggestions(name) {
    const base = name.slice(0, 17);
    const tries = [`${base}_cs`, `${base}7`, `${base}_dev`, `${base}_42`, `${base}_io`];
    for (let n = 2; n < 100; n++) tries.push(`${base}${n}`);
    const out = [];
    for (const t of tries) {
      if (out.length >= 2) break;
      if (t.length > 20 || t.toLowerCase() === name.toLowerCase()) continue;
      if (!(await findUsernameNoCase(t))) out.push(t);
    }
    return out;
  }

  router.get("/api/auth/status", (req, res) => {
    const sessionUser = getSessionUser(req);
    if (sessionUser?.username) {
      return res.json({ ok: true, authenticated: true, user: sessionUser });
    }
    // A GitHub/Google login waiting for the user to pick a NexoraGuru username.
    const o = req.session?.oauthUser;
    const oauthPending = o
      ? {
          provider: o.provider,
          displayName: o.displayName || "",
          email: o.email || "",
          suggestedUsername: String(o.username || o.displayName || "")
            .replace(/[^a-zA-Z0-9_]/g, "")
            .slice(0, 20),
        }
      : null;
    res.json({
      ok: true,
      authenticated: false,
      oauthPending,
      // Set when this session belonged to a banned account (just signed out).
      ...(req.accountBan ? { banned: banPayload(req.accountBan).ban } : {}),
    });
  });

  router.get("/api/auth/providers", (_req, res) => {
    res.json({ ok: true, ...getAuthProviders() });
  });

  router.post("/api/auth/logout", (req, res) => {
    clearSessionUser(req);
    req.session?.destroy((err) => {
      res.clearCookie("nx.sid");
      res.json({ ok: !err });
    });
  });

  router.get("/api/user/check-username", authLimiter, async (req, res) => {
    try {
      const username = (req.query.username || "").trim();
      if (!username || username.length < 2 || username.length > 20) {
        return res
          .status(400)
          .json({ ok: false, error: "Username must be 2-20 characters" });
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res
          .status(400)
          .json({
            ok: false,
            error: "Username can only contain letters, numbers, underscores",
          });
      }
      const exists = await findUsernameNoCase(username);
      if (!exists) return res.json({ ok: true, available: true });
      res.json({ ok: true, available: false, suggestions: await usernameSuggestions(username) });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.post("/api/user/register", registerLimiter, async (req, res) => {
    try {
      const {
        username,
        display_name,
        avatar,
        bio,
        provider,
        provider_id,
        email,
        avatar_url,
        password,
      } = req.body;
      if (
        !username ||
        typeof username !== "string" ||
        username.length < 2 ||
        username.length > 20
      ) {
        return res
          .status(400)
          .json({ ok: false, error: "Username must be 2-20 characters" });
      }
      const clean = username.replace(/[^a-zA-Z0-9_]/g, "");
      if (clean !== username) {
        return res
          .status(400)
          .json({
            ok: false,
            error: "Username can only contain letters, numbers, underscores",
          });
      }

      // New accounts are members. Admin comes only from the stored role
      // (granted in the admin panel), never from the chosen name — except
      // the configured owner (OWNER_USERNAME), whose name is reserved.
      const role = isOwnerName(clean) ? "owner" : "member";
      const existing = await findUsernameNoCase(clean);

      // While the site is private (or sign-ups are closed) only the owner and
      // invited people (access_allowlist: username or email) may register.
      const site = await getSettings();
      const isPrivate = privateModeActive(site);
      let invited = false;
      if (!existing && role !== "owner" && (isPrivate || !site.registrations.open)) {
        // Only identities we can vouch for: the chosen username, and the email
        // GitHub/Google returned for this login. An email typed into the form
        // is unverified, so anyone knowing an invited address could claim it.
        const oauthEmail = req.session?.oauthUser?.email || null;
        const candidates = [clean, oauthEmail].filter((v) => typeof v === "string" && v);
        const hit = candidates.length
          ? await get(
              `SELECT entry FROM access_allowlist WHERE entry IN (${candidates.map(() => "?").join(",")}) COLLATE NOCASE LIMIT 1`,
              candidates,
            )
          : null;
        if (!hit) {
          return res.status(403).json(
            isPrivate
              ? { ok: false, code: "site_private", error: "NexoraGuru is invite-only right now" }
              : { ok: false, code: "registrations_closed", error: "Sign-ups are closed right now" },
          );
        }
        invited = true;
      }

      // Registering never touches an existing account (this used to overwrite
      // it and sign the caller in as that user — an account takeover).
      if (existing) {
        return res.status(409).json({ ok: false, error: "That username is already taken" });
      }

      // A pending GitHub/Google login supplies the verified identity; otherwise
      // a password is required.
      const oauth = req.session?.oauthUser || null;
      if (!oauth) {
        const problem = await passwordProblem(password);
        if (problem) return res.status(400).json({ ok: false, error: problem });
      }
      if (oauth) {
        // Its first provider or one connected later (src/identities.js).
        const linked = await require("../identities").findLinked(oauth.provider, oauth.providerId);
        if (linked) {
          return res.status(409).json({ ok: false, error: `This ${oauth.provider} account is already linked to @${linked.username}` });
        }
      }

      let pwHash = null;
      if (password && typeof password === "string" && password.length >= 6) {
        pwHash = await hashPassword(password);
      }

      await run(
        `INSERT INTO users(username,display_name,avatar,bio,status,role,xp_override,solved_override,auth_provider,provider_id,email,avatar_url,password_hash,created_at)
         VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          clean,
          display_name || clean,
          normalizeAvatar(avatar, clean),
          bio || "",
          "online",
          role,
          0,
          0,
          oauth ? oauth.provider : "manual",
          oauth ? String(oauth.providerId) : null,
          email || oauth?.email || null,
          oauth?.avatarUrl || null,
          pwHash,
          new Date().toISOString(),
        ],
      );

      if (invited) {
        // An invite comes with early access to the private site.
        await run(
          `INSERT OR IGNORE INTO user_permissions(username, perm, granted, granted_by, created_at)
           VALUES(?, 'early_access', 1, 'invite', ?)`,
          [clean, Date.now()],
        );
      }

      const user = await get("SELECT * FROM users WHERE username=?", [clean]);
      clearSessionUser(req);
      // New session id on sign-in (prevents session fixation).
      await regenerateSession(req);
      persistSessionUser(req, user);
      res.json({ ok: true, user: sanitizeSessionUser(user), created: true });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.post("/api/user/login", loginLimiter, async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password || typeof username !== "string" || typeof password !== "string") {
        return res
          .status(400)
          .json({ ok: false, error: "Username and password required" });
      }
      // A username, or the email on the account (the sign-in field says "Username or email").
      const byEmail = username.includes("@");
      const clean = byEmail ? username.trim().toLowerCase().slice(0, 254) : username.replace(/[^a-zA-Z0-9_]/g, "");
      // Checked before anything else, for names that exist and names that don't alike.
      const wait = await throttle.waitFor(clean);
      if (wait) return tooMany(res, wait);
      const failed = async () => {
        const secs = await throttle.recordFailure(clean);
        return secs ? tooMany(res, secs) : res.status(401).json({ ok: false, error: LOGIN_FAILED });
      };
      // An email that two accounts share signs neither in (the person uses the username instead).
      const user = byEmail
        ? await all("SELECT * FROM users WHERE lower(email)=? LIMIT 2", [clean]).then((rows) => (rows.length === 1 ? rows[0] : null))
        : await get("SELECT * FROM users WHERE username=?", [clean]);
      // Same answer (and roughly the same time) for an unknown user and a
      // wrong password, so the form can't be used to probe for accounts.
      if (!user) {
        await verifyPassword(password, await dummyHash()).catch(() => false);
        return failed();
      }

      // Accounts created through GitHub/Google have no password: never let
      // anyone in to them with an arbitrary password.
      if (!user.password_hash) {
        return res.status(400).json({
          ok: false,
          error: `This account signs in with ${user.auth_provider === "google" ? "Google" : "GitHub"} — use that button instead`,
        });
      }
      const valid = await verifyPassword(password, user.password_hash);
      if (!valid) return failed();
      await throttle.clearFailures(clean);

      // Banned / suspended accounts, and everyone without access while the
      // site is private, are turned away after the password check (so the
      // answer reveals nothing to someone who doesn't know the password).
      // The same final steps as a passkey sign-in (src/auth-signin.js).
      await finishSignIn(req, res, user, { run, persistSessionUser, remember: req.body.remember !== false });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  /* ── Change email (docs/redesign/06 E2; src/email-change.js) ──────
     The new address and, when the account has one, the current password.
     With email set up the new address confirms through a one-time link
     and the old one is told; without it the change happens at once. */
  const emailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many attempts — try again in a few minutes." },
  });
  const confirmLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many attempts — try again in a few minutes." },
  });
  const tellOldAddress = async (username, oldEmail, newEmail) => {
    if (!oldEmail || oldEmail.toLowerCase() === newEmail || !(await emailConfigured())) return;
    await sendEmail({ to: oldEmail, ...emailChangedEmail({ username, masked: emailChange.maskEmail(newEmail) }) }).catch((e) => console.error("[email change] notice failed:", e.message));
  };

  router.get("/api/user/email", requireAuthenticatedUser, async (req, res) => {
    try {
      const me = getSessionUser(req).username;
      const row = await get("SELECT email, password_hash FROM users WHERE username=?", [me]);
      res.json({ ok: true, email: row?.email || null, hasPassword: !!row?.password_hash, pending: await emailChange.pendingEmailChange(me), emailOn: await emailConfigured() });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.post("/api/user/email", requireAuthenticatedUser, emailLimiter, async (req, res) => {
    try {
      const me = getSessionUser(req).username;
      const email = emailChange.cleanEmail(req.body?.email);
      if (!email) return res.status(400).json({ ok: false, error: "That doesn't look like an email address." });
      const user = await get("SELECT username, email, password_hash FROM users WHERE username=?", [me]);
      if (!user) return res.status(404).json({ ok: false, error: "User not found" });
      if (user.password_hash) {
        const pw = req.body?.currentPassword;
        if (!pw || typeof pw !== "string") return res.status(401).json({ ok: false, error: "Current password is required" });
        if (!(await verifyPassword(pw, user.password_hash))) {
          return res.status(401).json({ ok: false, error: "Current password is incorrect" });
        }
      }
      if ((user.email || "").toLowerCase() === email) return res.status(400).json({ ok: false, error: "That is already your email." });
      if (await emailChange.emailTaken(email, me)) return res.status(409).json({ ok: false, error: "Another account uses that email." });
      if (await emailConfigured()) {
        const { token, expiresAt } = await emailChange.createEmailChange(me, email);
        const link = `${String(siteBase()).replace(/\/+$/, "")}/api/user/email/confirm/${token}`;
        await sendEmail({ to: email, ...confirmEmailEmail({ username: me, email, link, hours: emailChange.TTL / 3600000 }) });
        return res.json({ ok: true, pending: { email, expiresAt } });
      }
      await run("UPDATE users SET email=? WHERE username=?", [email, me]);
      await emailChange.cancelEmailChange(me);
      const fresh = await get("SELECT * FROM users WHERE username=?", [me]);
      if (fresh) persistSessionUser(req, fresh);
      res.json({ ok: true, email, pending: null });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.delete("/api/user/email/pending", requireAuthenticatedUser, async (req, res) => {
    try {
      await emailChange.cancelEmailChange(getSessionUser(req).username);
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  // The link in the confirmation email: the token is the key, so it works on
  // any device, signed in or not (it passes private mode, src/authz/access.js).
  router.get("/api/user/email/confirm/:token", confirmLimiter, async (req, res) => {
    const done = (state) => res.redirect(302, `/settings/profile?email=${state}`);
    try {
      const row = await emailChange.consumeEmailChange(req.params.token);
      if (!row) return done("expired");
      if (await emailChange.emailTaken(row.email, row.username)) return done("taken");
      const before = await get("SELECT email FROM users WHERE username=?", [row.username]);
      if (!before) return done("expired");
      await run("UPDATE users SET email=? WHERE username=?", [row.email, row.username]);
      const me = getSessionUser(req);
      if (me?.username === row.username) {
        const fresh = await get("SELECT * FROM users WHERE username=?", [row.username]);
        if (fresh) persistSessionUser(req, fresh);
      }
      await tellOldAddress(row.username, before.email, row.email);
      done("changed");
    } catch (e) {
      console.error("[email change] confirm failed:", e.message);
      done("expired");
    }
  });

  /* ── Forgot password ──────────────────────────────────────────────
     The answer never says whether an account exists. When email is set up
     (Admin → Site → Email) a one-time link goes to the account's address;
     otherwise the page says so, and staff can make a link in Admin. */
  const forgotLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many requests — try again in a few minutes." },
  });
  const resetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, error: "Too many attempts — try again in a few minutes." },
  });

  router.post("/api/user/forgot", forgotLimiter, async (req, res) => {
    try {
      const login = typeof req.body?.login === "string" ? req.body.login.trim() : "";
      if (!login || login.length > 254) return res.status(400).json({ ok: false, error: "Enter your username or email" });
      const email = await emailConfigured();
      if (!email) return res.json({ ok: true, email: false });
      const user = login.includes("@")
        ? await get("SELECT username, email, password_hash FROM users WHERE email = ? COLLATE NOCASE", [login])
        : await get("SELECT username, email, password_hash FROM users WHERE username = ? COLLATE NOCASE", [login.replace(/^@/, "")]);
      // Only accounts with a password and an address get a link; the reply is the same either way.
      if (user?.email && user.password_hash) {
        const { token } = await createResetToken(user.username, { ttl: SELF_TTL, by: "self" });
        const mail = resetEmail({ username: user.username, link: `${siteBase()}/reset/${token}`, minutes: Math.round(SELF_TTL / 60000) });
        await sendEmail({ to: user.email, ...mail }).catch((e) => console.error("[forgot] email failed:", e.message));
      }
      res.json({ ok: true, email: true });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.get("/api/user/reset/:token", resetLimiter, async (req, res) => {
    try {
      const row = await findResetToken(req.params.token);
      if (!row) return res.json({ ok: true, valid: false });
      res.json({ ok: true, valid: true, username: row.username, expiresAt: row.expires_at });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.post("/api/user/reset", resetLimiter, async (req, res) => {
    try {
      const { token, password } = req.body || {};
      const problem = await passwordProblem(password);
      if (problem) return res.status(400).json({ ok: false, error: problem });
      const row = await findResetToken(token);
      if (!row || !(await consumeResetToken(token))) {
        return res.status(400).json({ ok: false, error: "This link has expired or was already used. Ask for a new one." });
      }
      await run("UPDATE users SET password_hash=? WHERE username=?", [await hashPassword(password), row.username]);
      // Every other device signs in again with the new password.
      await run("DELETE FROM sessions WHERE json_extract(sess, '$.user.username') = ?", [row.username]).catch(() => {});
      // The link proved access, so this device is signed in (docs/redesign/06 B5), through the same
      // checks as any sign-in. A banned account, or anyone without access while the site is private,
      // keeps the new password but is not signed in (signedIn: false).
      const user = await get("SELECT * FROM users WHERE username=?", [row.username]);
      await throttle.clearFailures(row.username);
      if (!user || (await signInRefusal(user))) return res.json({ ok: true, username: row.username, signedIn: false });
      await finishSignIn(req, res, user, { run, persistSessionUser, extra: { username: row.username, signedIn: true } });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.put(
    "/api/user/profile",
    requireAuthenticatedUser,
    requireSelfOrAdmin((req) => req.body.currentUsername),
    async (req, res) => {
      try {
        const {
          currentUsername,
          newUsername,
          displayName,
          bio,
          password,
          currentPassword,
          avatar,
          avatarUrl,
        } = req.body;
        if (!currentUsername)
          return res
            .status(400)
            .json({ ok: false, error: "Current username required" });

        const user = await get("SELECT * FROM users WHERE username=?", [
          currentUsername,
        ]);
        if (!user)
          return res.status(404).json({ ok: false, error: "User not found" });

        if (password && typeof password === "string") {
          const problem = await passwordProblem(password);
          if (problem) return res.status(400).json({ ok: false, error: problem });
          if (user.password_hash) {
            if (!currentPassword) {
              return res
                .status(401)
                .json({ ok: false, error: "Current password is required" });
            }
            const valid = await verifyPassword(
              currentPassword,
              user.password_hash,
            );
            if (!valid) {
              return res
                .status(401)
                .json({ ok: false, error: "Current password is incorrect" });
            }
          }
          const newHash = await hashPassword(password);
          await run("UPDATE users SET password_hash=? WHERE username=?", [
            newHash,
            currentUsername,
          ]);
        }

        let finalUsername = currentUsername;
        if (newUsername && newUsername !== currentUsername) {
          const cleanNew = newUsername.replace(/[^a-zA-Z0-9_]/g, "");
          if (
            cleanNew !== newUsername ||
            cleanNew.length < 2 ||
            cleanNew.length > 20
          ) {
            return res
              .status(400)
              .json({ ok: false, error: "Invalid new username" });
          }
          // The owner's name is reserved: whoever holds it IS the owner
          // (effectiveRole), so nobody may rename onto it.
          if (isOwnerName(cleanNew) && !isOwnerName(currentUsername)) {
            return res.status(400).json({ ok: false, error: "That username is reserved" });
          }
          const taken = await findUsernameNoCase(cleanNew);
          // A case-only rename of your own account ("bob" -> "Bob") is fine.
          if (taken && taken.username !== currentUsername)
            return res
              .status(400)
              .json({ ok: false, error: "Username already taken" });
          await run("UPDATE users SET username=? WHERE username=?", [
            cleanNew,
            currentUsername,
          ]);
          // Every row that names the user moves with them (see src/user-rename.js),
          // so nothing is left for whoever registers the old name next.
          await renameUserEverywhere(currentUsername, cleanNew);
          finalUsername = cleanNew;
        }

        // Avatar: one of the avatar set ("set:<id>"); "" leaves it unchanged.
        if (avatar !== undefined && avatar !== "" && !isSetAvatar(avatar)) {
          return res.status(400).json({ ok: false, error: "Invalid avatar" });
        }
        if (
          displayName !== undefined ||
          bio !== undefined ||
          avatar ||
          avatarUrl !== undefined
        ) {
          const current = await get("SELECT * FROM users WHERE username=?", [
            finalUsername,
          ]);
          await run(
            "UPDATE users SET display_name=?, bio=?, avatar=?, avatar_url=? WHERE username=?",
            [
              displayName !== undefined ? displayName : current.display_name,
              bio !== undefined ? bio : current.bio,
              avatar || current.avatar,
              avatarUrl !== undefined ? avatarUrl || null : current.avatar_url,
              finalUsername,
            ],
          );
        }

        const updated = await get("SELECT * FROM users WHERE username=?", [
          finalUsername,
        ]);
        // Only switch the session when you edited your own account — an admin
        // editing someone else must stay signed in as themselves.
        const editingSelf = req.sessionUser?.username === currentUsername;
        if (editingSelf) persistSessionUser(req, updated);
        res.json({
          ok: true,
          user: publicUserRow(updated, { self: editingSelf }),
          usernameChanged: finalUsername !== currentUsername,
        });
      } catch (e) {
        res.status(500).json({ ok: false, error: errMessage(e) });
      }
    },
  );

  router.post(
    "/api/user/avatar",
    requireAuthenticatedUser,
    requireSelfOrAdmin((req) => req.body.username),
    async (req, res) => {
      try {
        // stage: store the photo and return its address without using it yet
        // (Edit profile and "Make it yours" save it with the rest of the form).
        const { username, image, stage } = req.body;
        if (!username || !image) {
          return res
            .status(400)
            .json({ ok: false, error: "Username and image required" });
        }
        const user = await get("SELECT * FROM users WHERE username=?", [
          username,
        ]);
        if (!user)
          return res.status(404).json({ ok: false, error: "User not found" });

        const match = image.match(/^data:image\/(png|jpe?g|webp);base64,(.+)$/);
        if (!match) {
          return res
            .status(400)
            .json({
              ok: false,
              error: "Invalid image format. Use PNG, JPG, or WebP.",
            });
        }
        const ext = match[1] === "jpeg" ? "jpg" : match[1];
        const data = Buffer.from(match[2], "base64");
        if (data.length > 2 * 1024 * 1024) {
          return res
            .status(400)
            .json({ ok: false, error: "Image too large (max 2MB)" });
        }

        const filename = `${username}_${Date.now()}.${ext}`;
        const uploadDir = path.join(__dirname, "..", "..", "public", "uploads");
        if (!fs.existsSync(uploadDir))
          fs.mkdirSync(uploadDir, { recursive: true });
        fs.writeFileSync(path.join(uploadDir, filename), data);

        const avatarUrl = `/uploads/${filename}`;
        await persistUpload(avatarUrl, path.join(uploadDir, filename));
        if (stage === true) return res.json({ ok: true, avatar_url: avatarUrl, staged: true });
        await run("UPDATE users SET avatar_url=? WHERE username=?", [
          avatarUrl,
          username,
        ]);
        const updated = await get("SELECT * FROM users WHERE username=?", [
          username,
        ]);
        if (req.sessionUser?.username === username) persistSessionUser(req, updated);
        res.json({ ok: true, avatar_url: avatarUrl });
      } catch (e) {
        res.status(500).json({ ok: false, error: errMessage(e) });
      }
    },
  );

  router.get("/api/user/search", async (req, res) => {
    try {
      const q = (req.query.q || "").trim();
      if (!q || q.length < 2) return res.json({ ok: true, users: [] });
      const users = await all(
        // The deleted-member placeholder is not a person and is never found (src/members/hidden.js).
        `SELECT username, display_name, avatar, avatar_url, role, status, last_seen FROM users
         WHERE (username LIKE ? OR display_name LIKE ?) AND ${notHiddenSql("username")} LIMIT 20`,
        [`%${q}%`, `%${q}%`],
      );
      res.json({ ok: true, users: await require("../member-privacy").scrubPresence(users, getSessionUser(req)?.username || null) });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  router.get("/api/user/profile/:username", async (req, res) => {
    try {
      const user = await get("SELECT * FROM users WHERE username=?", [
        req.params.username,
      ]);
      if (!user)
        return res.status(404).json({ ok: false, error: "User not found" });

      const baseSolved =
        (await get("SELECT COUNT(*) as c FROM progress WHERE username=? AND status='solved'", [user.username]))
          ?.c || 0;
      const baseXp =
        (await get("SELECT COALESCE(SUM(xp_earned),0) as s FROM progress WHERE username=?", [user.username]))
          ?.s || 0;
      const stats = {
        solved: baseSolved + (user.solved_override || 0),
        totalXp: baseXp + (user.xp_override || 0),
      };
      const level = calcLevel(stats.totalXp, stats.solved);
      const streak = await calcStreak(user.username);

      let friendStatus = "none";
      const viewer = req.query.viewer;
      if (viewer && viewer !== req.params.username) {
        const f = await get(
          `SELECT * FROM friendships WHERE
           (from_user=? AND to_user=?) OR (from_user=? AND to_user=?)`,
          [viewer, req.params.username, req.params.username, viewer],
        );
        if (f) {
          if (f.status === "accepted") friendStatus = "friends";
          else if (f.from_user === viewer) friendStatus = "pending_sent";
          else friendStatus = "pending_received";
        }
      }

      const friendCount =
        (
          await get(
            `SELECT COUNT(*) as c FROM friendships WHERE (from_user=? OR to_user=?) AND status='accepted'`,
            [req.params.username, req.params.username],
          )
        )?.c || 0;
      const activity = await all(
        `SELECT * FROM activity_feed WHERE username=? ORDER BY created_at DESC LIMIT 10`,
        [req.params.username],
      );
      const memberSince = user.created_at;

      res.json({
        ok: true,
        user: {
          ...user,
          email: undefined,
          provider_id: undefined,
          password_hash: undefined,
        },
        stats,
        level,
        streak: streak.current || 0,
        friendStatus,
        friendCount,
        activity,
        memberSince,
      });
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  });

  // Role changes and the user list live in src/routes/admin.js
  // (/api/admin/set-role and /api/admin/users keep working there).

  return router;
}

module.exports = { createAuthRouter };
