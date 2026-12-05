// Sending email (password reset links), through a free tier the owner
// connects in Admin → Site → Email: Brevo (300 emails a day free) or Resend
// (100 a day, 3,000 a month free). The API key is sealed at rest
// (src/hive/vault.js) and never sent back to a browser, only its last four
// characters. Stored as one JSON row ('email_config') in site_settings.
const { all, run } = require("./db");
const { seal, open, last4 } = require("./hive/vault");

const KEY = "email_config";
const PROVIDERS = {
  brevo: { name: "Brevo", url: "https://api.brevo.com/v3/smtp/email", free: "300 emails a day" },
  resend: { name: "Resend", url: "https://api.resend.com/emails", free: "100 emails a day, 3,000 a month" },
};
const EMAIL_RE = /^[^\s@<>]{1,64}@[^\s@<>]{1,190}\.[A-Za-z]{2,}$/;

async function readRaw() {
  const rows = await all("SELECT value FROM site_settings WHERE key = ?", [KEY]).catch(() => []);
  try {
    return rows[0] ? JSON.parse(rows[0].value) || {} : {};
  } catch {
    return {};
  }
}

/** What the admin page may see: never the key itself. */
async function emailSettings() {
  const c = await readRaw();
  return {
    provider: PROVIDERS[c.provider] ? c.provider : null,
    fromEmail: c.fromEmail || "",
    fromName: c.fromName || "NexoraGuru",
    keyLast4: c.keyLast4 || "",
    configured: !!(PROVIDERS[c.provider] && c.key && c.fromEmail),
    providers: Object.entries(PROVIDERS).map(([id, p]) => ({ id, name: p.name, free: p.free })),
  };
}

async function emailConfigured() {
  return (await emailSettings()).configured;
}

/** Saves provider, sender and (when given) a new key. An empty provider turns email off. */
async function saveEmailSettings({ provider, fromEmail, fromName, apiKey }, by = null) {
  const prev = await readRaw();
  if (provider && !PROVIDERS[provider]) throw Object.assign(new Error("Choose Brevo or Resend"), { status: 400 });
  const from = String(fromEmail || "").trim();
  if (provider && !EMAIL_RE.test(from)) throw Object.assign(new Error("Enter the sender address you verified with the provider"), { status: 400 });
  const next = {
    provider: provider || null,
    fromEmail: from.slice(0, 254),
    fromName: String(fromName || "NexoraGuru").replace(/[\r\n<>"]/g, "").trim().slice(0, 60) || "NexoraGuru",
    key: prev.key || "",
    keyLast4: prev.keyLast4 || "",
  };
  const k = typeof apiKey === "string" ? apiKey.trim() : "";
  if (k) {
    next.key = seal(k);
    next.keyLast4 = last4(k);
  }
  if (!provider) {
    next.key = "";
    next.keyLast4 = "";
  }
  await run(
    `INSERT INTO site_settings(key, value, updated_by, updated_at) VALUES(?,?,?,?)
     ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_by=excluded.updated_by, updated_at=excluded.updated_at`,
    [KEY, JSON.stringify(next), by, Date.now()],
  );
  return emailSettings();
}

/** Sends one email. Throws with a plain message when it can't. */
async function sendEmail({ to, subject, text, html }, { fetchImpl = globalThis.fetch } = {}) {
  const c = await readRaw();
  const p = PROVIDERS[c.provider];
  if (!p || !c.key || !c.fromEmail) throw new Error("Email is not set up");
  if (!EMAIL_RE.test(String(to || ""))) throw new Error("No valid address to send to");
  const key = open(c.key);
  const body =
    c.provider === "brevo"
      ? { sender: { name: c.fromName || "NexoraGuru", email: c.fromEmail }, to: [{ email: to }], subject, textContent: text, htmlContent: html }
      : { from: `${c.fromName || "NexoraGuru"} <${c.fromEmail}>`, to: [to], subject, text, html };
  const headers = { "content-type": "application/json", accept: "application/json" };
  if (c.provider === "brevo") headers["api-key"] = key;
  else headers.authorization = `Bearer ${key}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetchImpl(p.url, { method: "POST", headers, body: JSON.stringify(body), signal: ctrl.signal });
    if (!r.ok) {
      const detail = await r.text().catch(() => "");
      throw new Error(`${p.name} refused the email (${r.status}${detail ? `: ${detail.slice(0, 160)}` : ""})`);
    }
    return true;
  } finally {
    clearTimeout(timer);
  }
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

/** The reset email: plain, short, one link. */
function resetEmail({ username, link, minutes }) {
  const subject = "Reset your NexoraGuru password";
  const text = `Hi ${username},\n\nSomeone (hopefully you) asked to reset the password for your NexoraGuru account.\n\nChoose a new password here (the link works once, for ${minutes} minutes):\n${link}\n\nIf you didn't ask, ignore this email; your password stays the same.\n\nNexoraGuru`;
  const html = `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#f6f7f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1c2024">
<table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;box-shadow:0 1px 2px rgba(0,0,0,.06),0 0 0 1px rgba(0,0,0,.05)"><tr><td>
<p style="margin:0 0 24px;font-size:15px;font-weight:600">NexoraGuru</p>
<h1 style="margin:0 0 12px;font-size:22px;font-weight:600;letter-spacing:-.01em">Reset your password</h1>
<p style="margin:0 0 24px;font-size:15px;line-height:1.55;color:#60646c">Hi ${escapeHtml(username)}, someone (hopefully you) asked to reset the password for your account. The link works once, for ${minutes} minutes.</p>
<p style="margin:0 0 24px"><a href="${escapeHtml(link)}" style="display:inline-block;background:#1c2024;color:#ffffff;text-decoration:none;font-weight:500;font-size:15px;padding:12px 20px;border-radius:10px">Choose a new password</a></p>
<p style="margin:0;font-size:13px;line-height:1.5;color:#80838d">If you didn't ask, ignore this email; your password stays the same.</p>
</td></tr></table></body></html>`;
  return { subject, text, html };
}

module.exports = { emailSettings, emailConfigured, saveEmailSettings, sendEmail, resetEmail, PROVIDERS };
