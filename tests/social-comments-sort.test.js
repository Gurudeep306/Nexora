// A post's replies sorted (docs/redesign/05, post page): ?sort=top (most liked first) or
// ?sort=new (newest first); replies to a reply stay right under it, in order; no ?sort keeps
// oldest first.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers/spawn-server');

const stamp = Date.now().toString(36).slice(-5);
const [ANN, BOB, CAT] = ['ca', 'cb', 'cc'].map((p) => `${p}${stamp}`);
let s, post;
const jar = {};
const ids = {};

test.before(async () => {
  s = await startServer('nexora-csort-');
  for (const u of [ANN, BOB, CAT]) jar[u] = await s.signup(u);
  const p = await s.call('POST', '/api/social/posts', jar[ANN], { body: 'Is BFS always shortest on unweighted graphs?' });
  assert.equal(p.status, 200, JSON.stringify(p.body));
  post = p.body.post?.id ?? p.body.id;
  const reply = async (who, body, parent_id) => {
    const r = await s.call('POST', `/api/social/posts/${post}/comments`, jar[who], { body, ...(parent_id ? { parent_id } : {}) });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    return r.body.comment?.id ?? r.body.id;
  };
  ids.first = await reply(BOB, 'Yes, each edge counts as one.');
  ids.second = await reply(CAT, 'Only from the source you start at.');
  ids.underFirst = await reply(ANN, 'Thanks!', ids.first);
  ids.third = await reply(ANN, 'And on a grid too.');
  for (const who of [ANN, BOB]) {
    const l = await s.call('PUT', `/api/social/comments/${ids.second}/like`, jar[who]);
    assert.equal(l.status, 200, JSON.stringify(l.body));
  }
  assert.equal((await s.call('PUT', `/api/social/comments/${ids.third}/like`, jar[CAT])).status, 200);
});
test.after(() => s && s.stop());

const order = async (q) => {
  const r = await s.call('GET', `/api/social/posts/${post}/comments${q}`, jar[ANN]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body.comments.map((c) => c.id);
};

test('no sort keeps oldest first', async () => {
  assert.deepEqual(await order(''), [ids.first, ids.second, ids.underFirst, ids.third]);
});

test('top: most liked first, each reply run under its parent', async () => {
  assert.deepEqual(await order('?sort=top'), [ids.second, ids.third, ids.first, ids.underFirst]);
});

test('new: newest first, each reply run under its parent', async () => {
  assert.deepEqual(await order('?sort=new'), [ids.third, ids.second, ids.first, ids.underFirst]);
});

test('an unknown sort is ignored', async () => {
  assert.deepEqual(await order('?sort=loudest'), [ids.first, ids.second, ids.underFirst, ids.third]);
});
