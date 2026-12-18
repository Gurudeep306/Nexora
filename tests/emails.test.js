// Emails (docs/redesign/06 E4): the React Email templates are rendered ahead of time and kept in
// step (scripts/emails/build.mjs --check); filled values are escaped; and the daily summary is off
// until chosen, arrives at the member's own hour, once a day, only with something to say, only
// counts (never message text or answers), and stays under its daily cap.
process.env.DB_PATH = ':memory:';
process.env.NODE_ENV = 'test';
process.env.PUBLIC_URL = 'https://example.test';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { initDb, initSocialTables, migratePerUser, run, all } = require('../src/db');
const email = require('../src/email');
const digest = require('../src/email-digest');

test.before(async () => {
  await initDb();
  await migratePerUser();
  await initSocialTables();
  await digest.init();
});

test('the rendered templates are up to date with their source', () => {
  execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'emails', 'build.mjs'), '--check'], { stdio: 'pipe' });
});

test('the reset email carries the link and escapes the name', () => {
  const m = email.resetEmail({ username: '<b>amy</b>', link: 'https://example.test/reset/abc', minutes: 30 });
  assert.match(m.subject, /Reset your NexoraGuru password/);
  assert.ok(m.html.includes('https://example.test/reset/abc'));
  assert.ok(!m.html.includes('<b>amy</b>'));
  assert.ok(m.html.includes('&lt;b&gt;amy&lt;/b&gt;'));
  assert.ok(m.text.includes('https://example.test/reset/abc'));
  assert.ok(m.text.includes('30'));
  assert.ok(m.html.includes('https://example.test/brand/email-mark.png'));
});

test('the digest email lists counts with links and escapes them', () => {
  const m = email.digestEmail({ username: 'amy', rows: [{ text: '2 unread <messages>', href: '/social?tab=messages' }] });
  assert.ok(m.html.includes('https://example.test/social?tab=messages'));
  assert.ok(m.html.includes('2 unread &lt;messages&gt;'));
  assert.ok(m.text.includes('· 2 unread <messages>: https://example.test/social?tab=messages'));
  assert.match(m.subject, /^Today on NexoraGuru: /);
});

test('localClock gives the hour and day in a zone, Kolkata for a bad name', () => {
  const t = new Date('2026-12-17T02:40:00Z'); // 08:10 in Kolkata
  assert.deepEqual(digest.localClock('Asia/Kolkata', t), { hour: 8, day: '2026-12-17' });
  assert.deepEqual(digest.localClock('Not/AZone', t), { hour: 8, day: '2026-12-17' });
  assert.deepEqual(digest.localClock('America/Los_Angeles', t), { hour: 18, day: '2026-12-16' });
});

async function member(username, mail, prefs) {
  await run('INSERT OR REPLACE INTO users(username, email, created_at) VALUES(?, ?, ?)', [username, mail, Date.now()]);
  for (const [k, v] of Object.entries(prefs)) await run('INSERT OR REPLACE INTO settings(username, key, value) VALUES(?,?,?)', [username, k, v]);
}
async function notify(username, n) {
  for (let i = 0; i < n; i++)
    await run('INSERT INTO social_notifications(username, actor, type, created_at) VALUES(?,?,?,?)', [username, 'zed', 'like', Date.now()]);
}

test('the summary goes only to members who chose it, at their hour, once a day, with something to say', async () => {
  await member('dg_on', 'on@example.test', { digest: '1', digest_hour: '8', quiet_tz: 'Asia/Kolkata' });
  await member('dg_off', 'off@example.test', {});
  await member('dg_late', 'late@example.test', { digest: '1', digest_hour: '20' });
  await member('dg_quiet', 'quiet@example.test', { digest: '1' }); // nothing to report
  await member('dg_nomail', '', { digest: '1' });
  await notify('dg_on', 3);
  await notify('dg_off', 2);
  await notify('dg_late', 1);
  await notify('dg_nomail', 1);
  await run(
    "INSERT INTO gate_qstate(username, question_id, due, suspended) VALUES('dg_on', 'q1', '2026-12-16', 0), ('dg_on', 'q2', '2026-12-30', 0), ('dg_on', 'q3', '2026-12-01', 1)",
  );

  const sent = [];
  const deps = { now: new Date('2026-12-17T02:40:00Z'), configured: async () => true, banned: async () => false, send: async (m) => sent.push(m) };
  const r = await digest.runDigest(deps);
  assert.equal(r.sent, 1);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'on@example.test');
  assert.ok(sent[0].text.includes('3 new notifications'));
  assert.ok(sent[0].text.includes('1 GATE question due for review'));
  assert.ok(!sent[0].text.includes('message'), 'no message row when nothing is unread');

  // Same hour again: already sent today.
  await digest.runDigest(deps);
  assert.equal(sent.length, 1);

  // Email off: nothing is attempted.
  const off = await digest.runDigest({ ...deps, now: new Date('2026-12-18T02:40:00Z'), configured: async () => false });
  assert.equal(off.sent, 0);

  // A banned member gets nothing.
  const next = await digest.runDigest({ ...deps, now: new Date('2026-12-18T02:40:00Z'), banned: async (u) => u === 'dg_on' });
  assert.equal(next.sent, 0);

  // The quiet member was logged (looked at once) but sent nothing.
  const log = await all("SELECT username FROM email_digest_log WHERE day = '2026-12-17' ORDER BY username");
  assert.deepEqual(log.map((x) => x.username), ['dg_on', 'dg_quiet']);
});

test('the daily cap stops sending', async () => {
  const n = digest.DAILY_CAP;
  const stamp = Date.parse('2026-12-20T00:30:00Z');
  for (let i = 0; i < n; i++) await run('INSERT INTO email_digest_log(username, day, sent_at) VALUES(?,?,?)', [`cap${i}`, '2026-12-20', stamp]);
  await member('dg_cap', 'cap@example.test', { digest: '1', digest_hour: '8' });
  await notify('dg_cap', 1);
  const sent = [];
  await digest.runDigest({ now: new Date('2026-12-20T02:40:00Z'), configured: async () => true, banned: async () => false, send: async (m) => sent.push(m) });
  assert.equal(sent.length, 0);
});

test('old log rows are pruned after 40 days', async () => {
  await run("INSERT INTO email_digest_log(username, day, sent_at) VALUES('old', '2026-01-01', ?)", [Date.parse('2026-01-01T03:00:00Z')]);
  await digest.prune(Date.parse('2026-12-17T00:00:00Z'));
  assert.equal((await all("SELECT 1 FROM email_digest_log WHERE username = 'old'")).length, 0);
});
