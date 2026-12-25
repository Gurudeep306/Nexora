'use strict';
// Computer Networks, session and presentation: the rules file against Node's own UTF-8 and byte orders.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const rules = () => import(pathToFileURL(path.join(__dirname, '../client/src/motion/network/rules/present.ts')).href);

test('UTF-8 and byte orders are the real ones', async () => {
  const P = await rules();
  for (let c = 0; c < 0x110000; c += c < 0x3000 ? 1 : 97) if (c < 0xd800 || c > 0xdfff) assert.deepEqual(P.bytesOf(c), [...Buffer.from(String.fromCodePoint(c))]);
  for (const n of [0, 1, 258, 5001, 4294967295]) {
    const b = Buffer.alloc(4);
    b.writeUInt32LE(n);
    assert.deepEqual(P.store(n, 'little'), [...b]);
    assert.equal(P.load([...b], 'big'), b.readUInt32BE());
    assert.equal(P.load(P.store(n, 'big'), 'big'), n);
  }
});

test('a break costs what stands after the last checkpoint, and packing is lossless', async () => {
  const P = await rules();
  for (let b = 1; b < 30; b++) for (let k = 0; k < 8; k++) assert.equal(P.resume(30, b, k).sent, 30 + (k ? b % k : b));
  for (const t of ['AAAAAABBBB', 'NETWORK', 'ABBCCCDDDD']) assert.equal(P.pack(t).replace(/(\d+)(\D)/g, (_, n, c) => c.repeat(n)), t);
  assert.ok(P.lock(P.pack('AAAAAABBBB'), [3, 1, 4, 1, 5]).length < P.pack(P.lock('AAAAAABBBB', [3, 1, 4, 1, 5])).length);
});
