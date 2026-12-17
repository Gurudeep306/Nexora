'use strict';
/*
  The password rule (src/pwned.js): at least 8 characters, never one of the 10,000 most common
  passwords, never one seen in a breach. The breach check sends only 5 hex characters of the SHA-1
  and fails open when the service is slow or down.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { passwordProblem, seenInBreach } = require('../src/pwned');

const sha = (p) => crypto.createHash('sha1').update(p).digest('hex').toUpperCase();

test('length: 8 to 200 characters, spaces allowed', async () => {
  assert.match(await passwordProblem('Ab1!xyz', { network: false }), /at least 8/);
  assert.equal(await passwordProblem('a quiet river bank', { network: false }), null);
  assert.match(await passwordProblem('x'.repeat(201), { network: false }), /at most 200/);
});

test('a common password is refused offline', async () => {
  assert.match(await passwordProblem('password1', { network: false }), /most common/);
  assert.match(await passwordProblem('QWERTYUIOP', { network: false }), /most common/);
});

test('a breached password is refused, and only 5 hash characters are sent', async () => {
  const pw = 'correct horse battery staple';
  const h = sha(pw);
  let url = '';
  const fetch = async (u, init) => {
    url = u;
    assert.equal(init.headers['Add-Padding'], 'true');
    return { ok: true, text: async () => `0000000000000000000000000000000000A:0\r\n${h.slice(5)}:42\r\n` };
  };
  assert.match(await passwordProblem(pw, { network: true, fetch }), /breach/);
  assert.equal(url, `https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`);
  assert.ok(!url.includes(h.slice(5)), 'the rest of the hash never leaves');
});

test('padding lines (count 0) never match', async () => {
  const pw = 'a very unusual sentence 42';
  const h = sha(pw);
  const fetch = async () => ({ ok: true, text: async () => `${h.slice(5)}:0\n` });
  assert.equal(await seenInBreach(pw, fetch), false);
});

test('a slow or broken service lets the password through', async () => {
  const hang = (u, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
  const t = Date.now();
  assert.equal(await passwordProblem('a very unusual sentence 43', { network: true, fetch: hang }), null);
  assert.ok(Date.now() - t < 3000, 'gives up within the timeout');
  const down = async () => ({ ok: false, status: 503, text: async () => '' });
  assert.equal(await passwordProblem('a very unusual sentence 44', { network: true, fetch: down }), null);
});
