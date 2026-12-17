// Connected sign-in (docs/redesign/06 E3 "Connected sign-in"): a member can sign in with Google or
// GitHub as well as their password or passkeys. An account's first provider stays where it always
// was (users.auth_provider + users.provider_id); every identity connected later is a row here. One
// identity belongs to one account. Disconnecting is refused when it would leave no way in.
"use strict";

const { all, get, run } = require("./db");

const PROVIDERS = ["google", "github"];
const NAMES = { google: "Google", github: "GitHub" };

let ready = null;
function init() {
  ready ||= (async () => {
    await run(`CREATE TABLE IF NOT EXISTS user_identities (
      provider TEXT NOT NULL,
      provider_id TEXT NOT NULL,
      username TEXT NOT NULL,
      email TEXT,
      linked_at INTEGER NOT NULL,
      PRIMARY KEY (provider, provider_id)
    )`);
    await run("CREATE UNIQUE INDEX IF NOT EXISTS idx_user_identities_user ON user_identities(username, provider)");
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

const fail = (status, message) => Object.assign(new Error(message), { status });

/** The account signed in by this provider identity, or null. */
async function findLinked(provider, providerId) {
  await init();
  const id = String(providerId);
  const primary = await get("SELECT * FROM users WHERE auth_provider = ? AND provider_id = ?", [provider, id]);
  if (primary) return primary;
  const row = await get("SELECT username FROM user_identities WHERE provider = ? AND provider_id = ?", [provider, id]);
  return row ? get("SELECT * FROM users WHERE username = ?", [row.username]) : null;
}

/** A member's connected identities: [{ provider, name, email, primary }]. */
async function listFor(username) {
  await init();
  const user = await get("SELECT auth_provider, provider_id, email FROM users WHERE username = ?", [username]);
  const out = [];
  if (user && PROVIDERS.includes(user.auth_provider) && user.provider_id) out.push({ provider: user.auth_provider, name: NAMES[user.auth_provider], email: user.email || null, primary: true });
  for (const r of await all("SELECT provider, email FROM user_identities WHERE username = ? ORDER BY linked_at", [username])) {
    if (!out.some((o) => o.provider === r.provider)) out.push({ provider: r.provider, name: NAMES[r.provider] || r.provider, email: r.email || null, primary: false });
  }
  return out;
}

/** How many ways in a member has: a password, each passkey, each connected identity. */
async function waysIn(username) {
  const user = await get("SELECT password_hash FROM users WHERE username = ?", [username]);
  const keys = await get("SELECT COUNT(*) AS n FROM passkeys WHERE username = ?", [username]).catch(() => ({ n: 0 }));
  return (user?.password_hash ? 1 : 0) + Number(keys?.n || 0) + (await listFor(username)).length;
}

/** Connect an identity to a signed-in member. Refused when it already signs in another account. */
async function link(username, provider, providerId, email = null) {
  await init();
  if (!PROVIDERS.includes(provider)) throw fail(400, "Unknown provider");
  const id = String(providerId || "");
  if (!id) throw fail(400, `${NAMES[provider]} did not confirm the account`);
  const owner = await findLinked(provider, id);
  if (owner && owner.username !== username) throw fail(409, `That ${NAMES[provider]} account already signs in to another NexoraGuru account`);
  if (owner) return listFor(username); // already this member's
  const mine = (await listFor(username)).find((x) => x.provider === provider);
  if (mine) throw fail(409, `Another ${NAMES[provider]} account is already connected. Disconnect it first.`);
  await run("INSERT INTO user_identities(provider, provider_id, username, email, linked_at) VALUES(?,?,?,?,?)", [
    provider,
    id,
    username,
    email ? String(email).slice(0, 254) : null,
    Date.now(),
  ]);
  return listFor(username);
}

/** Disconnect a provider from a member, unless it is their last way in. */
async function unlink(username, provider) {
  await init();
  const mine = (await listFor(username)).find((x) => x.provider === provider);
  if (!mine) throw fail(404, "That account isn't connected");
  if ((await waysIn(username)) <= 1) throw fail(409, "Add a password or passkey first.");
  if (mine.primary) await run("UPDATE users SET auth_provider = 'manual', provider_id = NULL WHERE username = ?", [username]);
  else await run("DELETE FROM user_identities WHERE username = ? AND provider = ?", [username, provider]);
  return listFor(username);
}

/** Google's consent page for connecting (not signing in): our own state, the registered callback. */
function googleAuthorizeUrl({ clientId, redirectUri, state }) {
  const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile", state, prompt: "select_account" });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

/** Swap Google's code for the account's id and email (the token is used once and dropped). */
async function googleIdentity({ code, clientId, clientSecret, redirectUri }, fetchImpl = globalThis.fetch) {
  const tr = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }).toString(),
    signal: AbortSignal.timeout(10000),
  });
  const tok = await tr.json().catch(() => ({}));
  if (!tr.ok || !tok.access_token) throw fail(400, "Google did not confirm the account");
  const ur = await fetchImpl("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${tok.access_token}` }, signal: AbortSignal.timeout(10000) });
  const u = await ur.json().catch(() => ({}));
  if (!ur.ok || !u.sub) throw fail(400, "Google did not confirm the account");
  return { providerId: String(u.sub), email: u.email_verified === false ? null : u.email || null };
}

module.exports = { init, PROVIDERS, findLinked, listFor, waysIn, link, unlink, googleAuthorizeUrl, googleIdentity };
