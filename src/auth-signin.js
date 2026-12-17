// What every way of signing in does once the person is known (password, passkey): turn away banned
// and suspended accounts and, while the site is private, everyone without access; then a new
// session id (no session fixation) holding the user. One place, so no sign-in path can skip a check.
"use strict";

const { isSetAvatar, normalizeAvatar } = require("./avatar-set");
const { regenerateSession, sanitizeSessionUser } = require("./middleware/auth");
const { mayEnterPrivateSite } = require("./authz/permissions");
const { getSettings, privateModeActive } = require("./authz/site-settings");
const { banPayload, loadUserAccess, privatePayload } = require("./authz/access");

/**
 * Finish signing `user` in, or answer why not. Returns true when signed in (the response is sent
 * either way). deps: { run, persistSessionUser, remember, extra } (`extra` joins the success answer). `remember: false` ("Stay signed in on this
 * computer" unticked, docs/redesign/06 O10) gives a cookie with no expiry: it ends when the browser
 * closes. Anything else keeps the usual 7 days.
 */
async function finishSignIn(req, res, user, { run, persistSessionUser, remember = true, extra = {} }) {
  const refused = await signInRefusal(user);
  if (refused) {
    res.status(refused.status).json(refused.body);
    return false;
  }
  // Lazy migration: accounts from before the avatar set still hold an old value.
  if (!isSetAvatar(user.avatar)) {
    user.avatar = normalizeAvatar(user.avatar, user.username);
    await run("UPDATE users SET avatar=? WHERE username=?", [user.avatar, user.username]).catch(() => {});
  }
  await regenerateSession(req);
  // express-session: maxAge null drops Expires and Max-Age from the cookie; the choice is kept
  // with the session, so later responses don't bring the 7 days back.
  if (remember === false) req.session.cookie.maxAge = null;
  persistSessionUser(req, user);
  res.json({ ok: true, ...extra, user: sanitizeSessionUser(user) });
  return true;
}

/** Why `user` may not sign in now ({ status, body }), or null. */
async function signInRefusal(user) {
  const access = await loadUserAccess(user.username);
  if (access?.ban) return { status: 403, body: banPayload(access.ban) };
  const site = await getSettings();
  if (privateModeActive(site) && !mayEnterPrivateSite(access)) return { status: 403, body: privatePayload(site) };
  return null;
}

module.exports = { finishSignIn, signInRefusal };
