'use strict';
// Computer Networks, security: the rules files against Node's big integers and other ways of counting.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const rules = (f) => import(pathToFileURL(path.join(__dirname, '../client/src/motion/network/rules', f)).href);
const pow = (b, e, n) => Number(BigInt(b) ** BigInt(e) % BigInt(n));

test('RSA and Diffie-Hellman agree with exact powers', async () => {
  const K = await rules('keys.ts');
  for (const [p, q] of [[3, 11], [5, 11], [7, 13], [5, 7]]) for (let e = 2; e < (p - 1) * (q - 1); e++) {
    if (K.gcd(e, (p - 1) * (q - 1)) !== 1) {
      assert.throws(() => K.inverse(e, (p - 1) * (q - 1)));
      continue;
    }
    for (let m = 0; m < p * q; m++) {
      const r = K.rsa(p, q, e, m);
      assert.equal(r.c, pow(m, e, p * q));
      assert.equal(r.back, m);
      assert.equal((e * r.d) % r.phi, 1);
    }
    const f = K.factors(p * q, (p - 1) * (q - 1));
    assert.deepEqual([f.p, f.q], [q, p]);
  }
  for (let a = 1; a < 23; a++) for (let b = 1; b < 23; b++) {
    const r = K.diffieHellman(23, 5, a, b);
    assert.equal(r.key, pow(5, a * b, 23));
    assert.equal(r.same, r.key);
  }
  for (let n = 1; n < 12; n++) assert.equal(K.pairKeys(n), Array.from({ length: n }, (_, i) => i).reduce((x, y) => x + y, 0));
});

test('the birthday numbers are the known ones, and the short formula is close', async () => {
  const G = await rules('guard.ts');
  assert.equal(G.half(365), 23);
  assert.equal(G.clash(1, 365), 0);
  assert.equal(G.clash(366, 365), 1);
  for (const N of [256, 365, 4096]) {
    assert.ok(Math.abs(G.half(N) - 1.18 * Math.sqrt(N)) < 1.5);
    for (let k = 2; k < 3 * Math.sqrt(N); k++) assert.ok(Math.abs(G.clash(k, N) - G.nearly(k, N)) < 0.03);
  }
});

test('a signature fits its message and signer only', async () => {
  const G = await rules('guard.ts');
  assert.deepEqual(G.check('Pay 100', G.sign('Pay 100', G.ASHA), G.ASHA), { opened: 27, mine: 27, good: true });
  assert.equal(G.check('Pay 900', G.sign('Pay 100', G.ASHA), G.ASHA).good, false);
  assert.equal(G.check('Pay 900', G.sign('Pay 900', G.EVE), G.ASHA).good, false);
  assert.equal(G.check('Pay 010', G.sign('Pay 100', G.ASHA), G.ASHA).good, true);
});

test('firewalls, rules and locks', async () => {
  const G = await rules('guard.ts');
  const eve = [{ from: 'in', peer: 'S', flag: 'SYN' }, { from: 'out', peer: 'S', flag: 'SYN, ACK' }, { from: 'out', peer: 'Eve', flag: 'SYN' }, { from: 'out', peer: 'Eve', flag: 'ACK' }];
  assert.deepEqual(G.guard(eve, true).map((x) => x.pass), [true, true, false, false]);
  assert.deepEqual(G.guard(eve, false).map((x) => x.pass), [true, true, false, true]);
  const list = [{ act: 'allow', port: 80 }, { act: 'deny', src: 'Eve' }];
  assert.equal(G.first(list, { name: '', way: 'in', proto: 'TCP', src: 'Eve', port: 80 }), 0);
  assert.equal(G.first(list, { name: '', way: 'in', proto: 'TCP', src: 'Eve', port: 25 }), 1);
  for (const lock of ['none', 'tls', 'transport', 'tunnel']) {
    const wire = G.onWire(lock);
    assert.ok(!wire[0].locked && wire[0].layer === 'network');
    const from = wire.findIndex((h) => h.locked);
    assert.ok(from < 0 || wire.slice(from).every((h) => h.locked));
  }
  assert.deepEqual([G.httpsTrips('1.3'), G.httpsTrips('1.2'), G.inner(1500, 36)], [3, 4, 1444]);
});
