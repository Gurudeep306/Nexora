// Sending email (password reset links), through a free tier the owner
// connects in Admin → Site → Email: Brevo (300 emails a day free) or Resend
// (100 a day, 3,000 a month free). The API key is sealed at rest
// (src/vault.js) and never sent back to a browser, only its last four
// characters. Stored as one JSON row ('email_config') in site_settings.
const { all, run } = require("./db");
const { seal, open, last4 } = require("./vault");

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

// The templates (src/emails/templates.mjs, React Email) are rendered ahead of time into
// src/emails/rendered by scripts/emails/build.mjs; here their {{tokens}} are filled. In the HTML every
// value is escaped, except tokens ending in _html, which this file builds itself from escaped parts.
const fs = require("fs");
const path = require("path");
const DIST = path.join(__dirname, "emails", "rendered");
const tplCache = new Map();
function template(name, ext) {
  const key = `${name}.${ext}`;
  if (!tplCache.has(key)) tplCache.set(key, fs.readFileSync(path.join(DIST, key), "utf8"));
  return tplCache.get(key);
}
const siteBase = () => String(process.env.PUBLIC_URL || process.env.APP_URL || "https://nexoraguru.in").replace(/\/+$/, "");
function fill(name, vars) {
  const all = { base: siteBase(), ...vars };
  const html = template(name, "html").replace(/\{\{(\w+)\}\}/g, (_m, k) => (k.endsWith("_html") ? String(all[k] ?? "") : escapeHtml(all[k] ?? "")));
  const text = template(name, "txt").replace(/\{\{(\w+)\}\}/g, (_m, k) => String(all[k.endsWith("_html") ? k.replace(/_html$/, "_text") : k] ?? ""));
  return { html, text };
}

/** The reset email: one link, which works once for `minutes`. */
function resetEmail({ username, link, minutes }) {
  return { subject: "Reset your NexoraGuru password", ...fill("ResetPassword", { username, link, minutes }) };
}

/** Admin → Site → Email → Send a test. */
/** Confirms a new address: one link, which works once for `hours`. */
function confirmEmailEmail({ username, email, link, hours }) {
  return { subject: "Confirm your new NexoraGuru email", ...fill("ConfirmEmail", { username, email, link, hours }) };
}

/** Tells the old address that the account's email changed (the new one shown masked). */
function emailChangedEmail({ username, masked }) {
  return { subject: "Your NexoraGuru email was changed", ...fill("EmailChanged", { username, masked }) };
}

function testEmail({ provider = "" } = {}) {
  return { subject: "NexoraGuru email works", ...fill("TestEmail", { provider: PROVIDERS[provider]?.name || provider || "your provider" }) };
}

/**
 * The daily summary (docs/redesign/06 E4): a few counts with links, never code or answers.
 * rows: [{ text, href }] (text is plain; it is escaped here).
 */
function digestEmail({ username, rows }) {
  const base = siteBase();
  const rowsHtml = rows
    .map(
      (r) =>
        `<p style="margin:0 0 8px;font-size:15px;line-height:24px;color:#151922">· <a href="${escapeHtml(base + r.href)}" style="color:#151922">${escapeHtml(r.text)}</a></p>`,
    )
    .join("");
  const rowsText = rows.map((r) => `· ${r.text}: ${base}${r.href}`).join("\n");
  const summary = rows.map((r) => r.text).join(" · ");
  return { subject: `Today on NexoraGuru: ${summary}`, ...fill("Digest", { username, rows_html: rowsHtml, rows_text: rowsText, summary, link: `${base}/` }) };
}

module.exports = { emailSettings, emailConfigured, saveEmailSettings, sendEmail, resetEmail, confirmEmailEmail, emailChangedEmail, testEmail, digestEmail, PROVIDERS };
