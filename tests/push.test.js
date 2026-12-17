/*
  Web Push alerts (src/push.js): a device's subscription is kept, an alert is
  sent only to someone with no tab open, message text never carries code,
  and dead subscriptions are dropped.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-push-'));
process.env.DB_PATH = path.join(tmp, 'push.db');
process.env.NODE_ENV = 'test';

const db = require('../src/db');
const webpush = require('web-push');
const push = require('../src/push');

const sub = (n) => ({ endpoint: `https://push.example.test/${n}`, keys: { p256dh: 'BKey' + n, auth: 'auth' + n } });

test('subscribe, then alerts reach only people without an open tab', async (t) => {
  await db.run('CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT, updated_by TEXT, updated_at TEXT)');
  const key = await push.publicKey();
  assert.ok(typeof key === 'string' && key.length > 40, 'a VAPID public key is made once');
  assert.equal(await push.publicKey(), key, 'and kept');

  await push.subscribe('asha', sub(1));
  await push.subscribe('asha', sub(2));
  await assert.rejects(() => push.subscribe('asha', { endpoint: 'http://not-https', keys: {} }));

  const sent = [];
  t.mock.method(webpush, 'sendNotification', async (s, body) => {
    sent.push({ endpoint: s.endpoint, body: JSON.parse(body) });
    if (s.endpoint.endsWith('/2')) throw Object.assign(new Error('gone'), { statusCode: 410 });
    return {};
  });

  push.setOnline(() => ['ravi']);
  assert.equal(await push.notifyMessage('ravi', { from: { name: 'Asha' }, body: 'hi' }), 0, 'online: the page shows it');

  const n = await push.notifyMessage('asha', { from: { username: 'ravi', name: 'Ravi' }, body: 'Try this:\n```cpp\nint main(){}\n```\nworks?', url: '/messages?c=3', tag: 'chat-3' });
  assert.equal(n, 1);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].body.title, 'Ravi');
  assert.match(sent[0].body.body, /\[code\]/);
  assert.doesNotMatch(sent[0].body.body, /int main/);
  assert.equal(sent[0].body.url, '/messages?c=3');

  // The dead device (410) was removed: only one is tried next time.
  sent.length = 0;
  await push.notifyCall('asha', { from: { name: 'Ravi' }, title: 'DP', code: 'abc-defg-hij', mode: 'video' });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].body.call, true);
  assert.equal(sent[0].body.url, '/live/abc-defg-hij?answer=1');
});

/* Settings → Notifications (docs/redesign/06 E4; src/notify-prefs.js). */
const prefs = require('../src/notify-prefs');

test('choices: calls and messages push by default; a muted type is not pushed', () => {
  assert.equal(prefs.mayPush({}, 'message'), true);
  assert.equal(prefs.mayPush({}, 'call'), true);
  assert.equal(prefs.mayPush({}, 'mention'), false, 'other kinds wait for the member to turn them on');
  assert.equal(prefs.mayPush({ notify_mention_push: '1' }, 'mention'), true);
  assert.equal(prefs.mayPush({ notify_message_push: '0' }, 'message'), false);
});

test('quiet hours cross midnight, use the saved time zone and let friends call', () => {
  const s = { quiet_on: '1', quiet_from: '22:00', quiet_to: '07:00', quiet_tz: 'Asia/Kolkata' };
  const at = (iso) => new Date(iso);
  assert.equal(prefs.inQuietHours(s, at('2026-12-17T17:00:00Z')), true, '22:30 in India');
  assert.equal(prefs.inQuietHours(s, at('2026-12-17T01:00:00Z')), true, '06:30 in India');
  assert.equal(prefs.inQuietHours(s, at('2026-12-17T02:00:00Z')), false, '07:30 in India');
  assert.equal(prefs.inQuietHours({ ...s, quiet_on: '0' }, at('2026-12-17T17:00:00Z')), false, 'off unless switched on');
  assert.equal(prefs.inQuietHours({ ...s, quiet_tz: 'Europe/London' }, at('2026-12-17T17:00:00Z')), false, '17:00 in London');
  const night = { now: at('2026-12-17T17:00:00Z') };
  assert.equal(prefs.mayPush(s, 'message', night), false);
  assert.equal(prefs.mayPush(s, 'call', night), false, 'a call from someone who is not a friend waits');
  assert.equal(prefs.mayPush(s, 'call', { ...night, friendCall: true }), true, 'calls from friends still ring');
});

test('the sender checks the member\'s saved choices', async (t) => {
  const cols = (await db.all("PRAGMA table_info(settings)").catch(() => [])).map((c) => c.name);
  if (!cols.includes('username')) {
    await db.run('DROP TABLE IF EXISTS settings');
    await db.run('CREATE TABLE settings (username TEXT NOT NULL DEFAULT \'\', key TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (username, key))');
  }
  await db.run('CREATE TABLE IF NOT EXISTS friendships (id INTEGER PRIMARY KEY, from_user TEXT, to_user TEXT, status TEXT)');
  await push.subscribe('meera', sub(7));
  const sent = [];
  t.mock.method(webpush, 'sendNotification', async (s, body) => { sent.push(JSON.parse(body)); return {}; });
  push.setOnline(() => []);
  const set = (k, v) => db.run('INSERT OR REPLACE INTO settings(username, key, value) VALUES(?,?,?)', ['meera', k, v]);

  await set('notify_message_push', '0');
  assert.equal(await push.notifyMessage('meera', { from: { username: 'ravi', name: 'Ravi' }, body: 'hi' }), 0, 'messages muted');
  await set('notify_message_push', '1');
  assert.equal(await push.notifyMessage('meera', { from: { username: 'ravi', name: 'Ravi' }, body: 'hi' }), 1);

  // Quiet hours around now, in UTC.
  const hhmm = (d) => d.toISOString().slice(11, 16);
  await set('quiet_on', '1');
  await set('quiet_from', hhmm(new Date(Date.now() - 3600_000)));
  await set('quiet_to', hhmm(new Date(Date.now() + 3600_000)));
  await set('quiet_tz', 'UTC');
  sent.length = 0;
  assert.equal(await push.notifyMessage('meera', { from: { username: 'ravi', name: 'Ravi' }, body: 'late?' }), 0, 'quiet hours');
  assert.equal(await push.notifyCall('meera', { from: { username: 'ravi', name: 'Ravi' }, title: 'DP', code: 'abc-defg-hij', mode: 'voice' }), 0, 'not a friend yet');
  await db.run("INSERT INTO friendships(from_user, to_user, status) VALUES('ravi','meera','accepted')");
  assert.equal(await push.notifyCall('meera', { from: { username: 'ravi', name: 'Ravi' }, title: 'DP', code: 'abc-defg-hij', mode: 'voice' }), 1, 'a friend rings through');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].call, true);
});
