'use strict';
/*
  Sign-in hand-off to the desktop app (src/app-handoff.js): the pass goes only
  to the app on this computer, works once, and only for two minutes.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const h = require('../src/app-handoff');

const STATE = 'a'.repeat(64);

test('the app target needs a real port and a long random state', () => {
  assert.deepEqual(h.appTarget({ app_port: '47821', app_state: STATE }), { port: 47821, state: STATE });
  assert.equal(h.appTarget({}), null);
  assert.equal(h.appTarget({ app_port: '80', app_state: STATE }), null);
  assert.equal(h.appTarget({ app_port: '70000', app_state: STATE }), null);
  assert.equal(h.appTarget({ app_port: '47821', app_state: 'short' }), null);
  assert.equal(h.appTarget({ app_port: '47821', app_state: `${STATE}"><script>` }), null);
});

test('the pass only ever goes to 127.0.0.1', () => {
  const url = new URL(h.appSigninUrl({ port: 47821, state: STATE }, 'PASS'));
  assert.equal(url.origin, 'http://127.0.0.1:47821');
  assert.equal(url.pathname, '/__nexora-app/signin');
  assert.equal(url.searchParams.get('pass'), 'PASS');
  assert.equal(url.searchParams.get('state'), STATE);
});

test('a pass works once', () => {
  const pass = h.makePass({ kind: 'user', username: 'asha' });
  assert.deepEqual({ ...h.takePass(pass), expires: 0 }, { kind: 'user', username: 'asha', expires: 0 });
  assert.equal(h.takePass(pass), null);
});

test('a pass expires after two minutes', () => {
  const now = Date.now();
  const pass = h.makePass({ kind: 'user', username: 'asha' }, now);
  assert.equal(h.takePass(pass, now + h.TTL_MS + 1), null);
});

test('unknown or malformed passes are refused, and only hashes are kept', () => {
  assert.equal(h.takePass('x'.repeat(43)), null);
  assert.equal(h.takePass(undefined), null);
  assert.equal(h.takePass('short'), null);
  const pass = h.makePass({ kind: 'pending', oauthUser: { provider: 'google' } });
  assert.ok(![...h._passes.keys()].includes(pass));
  h.takePass(pass);
});
