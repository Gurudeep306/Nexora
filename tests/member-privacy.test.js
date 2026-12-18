// Settings → Privacy (docs/redesign/06 E5, src/member-privacy.js): each choice is enforced where
// the data is served. "Show me on leaderboards" is tested in tests/leaderboard-metrics.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers/spawn-server');
const { normalizePrivacySetting } = require('../src/member-privacy');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const Q = 'cse-2023-cs-22';
const stamp = Date.now().toString(36).slice(-5);
const [AMY, BEN] = ['pa', 'pb'].map((p) => `${p}${stamp}`);
let s;
const jar = {};

test.before(async () => {
  s = await startServer('nexora-privacy-');
  for (const u of [AMY, BEN]) jar[u] = await s.signup(u);
  const seen = '2026-12-17T08:00:00.000Z';
  s.sql("UPDATE users SET status = 'online', last_seen = ? WHERE username IN (?, ?)", seen, AMY, BEN);
  s.sql("INSERT INTO friendships(from_user, to_user, status, created_at) VALUES(?, ?, 'accepted', ?)", AMY, BEN, seen);
});
test.after(() => s && s.stop());

test('values are stored in one shape', () => {
  assert.equal(normalizePrivacySetting('show_online', 'off'), '0');
  assert.equal(normalizePrivacySetting('show_online', 'yes'), '1');
  assert.equal(normalizePrivacySetting('show_on_boards', false), '0');
  assert.equal(normalizePrivacySetting('hand_default', 'Shared'), 'public');
  assert.equal(normalizePrivacySetting('hand_default', 'anything'), 'private');
  assert.equal(normalizePrivacySetting('cf_handle', 'tourist'), 'tourist');
});

test('the defaults show in settings until chosen', async () => {
  const r = await s.call('GET', '/api/settings', jar[AMY]);
  assert.equal(r.body.settings.show_online, '1');
  assert.equal(r.body.settings.show_on_boards, '1');
  assert.equal(r.body.settings.hand_default, 'private');
});

test('"Show when I\'m online" off: others see offline and no last seen; you still see yours', async () => {
  const before = await s.call('GET', `/api/user/search?q=${BEN}`, jar[AMY]);
  assert.equal(before.body.users.find((u) => u.username === BEN).status, 'online');

  assert.equal((await s.call('POST', '/api/settings', jar[BEN], { show_online: 'off' })).status, 200);
  assert.equal((await s.call('GET', '/api/settings', jar[BEN])).body.settings.show_online, '0');

  const search = (await s.call('GET', `/api/user/search?q=${BEN}`, jar[AMY])).body.users.find((u) => u.username === BEN);
  assert.equal(search.status, 'offline');
  assert.equal(search.last_seen, null);

  const friends = (await s.call('GET', `/api/friends/${AMY}`, jar[AMY])).body.friends.find((u) => u.username === BEN);
  assert.equal(friends.status, 'offline');
  assert.equal(friends.last_seen, null);

  const profile = await s.call('GET', `/api/profiles/${BEN}`, jar[AMY]);
  assert.equal(profile.status, 200, JSON.stringify(profile.body));
  assert.equal(profile.body.profile.status, 'offline');
  assert.equal(profile.body.profile.last_seen, null);

  const own = (await s.call('GET', `/api/user/search?q=${BEN}`, jar[BEN])).body.users.find((u) => u.username === BEN);
  assert.equal(own.status, 'online', 'you see your own');

  // Amy, who kept the default, still shows.
  const amy = (await s.call('GET', `/api/user/search?q=${AMY}`, jar[BEN])).body.users.find((u) => u.username === AMY);
  assert.equal(amy.status, 'online');
});

test('"Show when I\'m online" off also hides it in chats', async () => {
  const dm = await s.call('POST', '/api/chat/dm', jar[AMY], { username: BEN });
  assert.equal(dm.status, 200, JSON.stringify(dm.body));
  const list = await s.call('GET', '/api/chat/conversations', jar[AMY]);
  assert.equal(list.status, 200, JSON.stringify(list.body));
  const ben = list.body.people[BEN];
  assert.ok(ben, JSON.stringify(list.body));
  assert.equal(ben.status, 'offline');
  assert.equal(ben.last_seen, null);
});

test('new handwritten solutions start private, or shared when chosen', async () => {
  const one = await s.call('POST', '/api/hand/solutions', jar[AMY], { kind: 'gate', target: Q, images: [PNG] });
  assert.equal(one.status, 200, JSON.stringify(one.body));
  assert.equal(one.body.solution.visibility, 'private');
  assert.equal((await s.call('POST', '/api/settings', jar[AMY], { hand_default: 'shared' })).status, 200);
  const two = await s.call('POST', '/api/hand/solutions', jar[AMY], { kind: 'gate', target: Q, images: [PNG] });
  assert.equal(two.status, 200, JSON.stringify(two.body));
  assert.equal(two.body.solution.visibility, 'public');
});
