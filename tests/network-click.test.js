'use strict';
// Computer Networks, one click: the order of the packets against every other order, and the pieces of the time.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const rules = () => import(pathToFileURL(path.join(__dirname, '../client/src/motion/network/rules/click.ts')).href);
const mix = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => mix([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

test('exactly one order lets every packet leave with what it needs', async () => {
  const { leaves } = await rules();
  for (const image of ['same', 'other', 'none']) for (const known of [[], ['address', 'gateway'], ['address', 'gateway', 'name'], ['connection']]) {
    const run = leaves(known, image);
    const start = known.includes('connection') ? ['address', 'gateway', 'name', 'connection'] : known;
    const works = mix(run).filter((o) => {
      const have = new Set(start);
      return o.every((s) => s.needs.every((x) => have.has(x)) && have.add(s.brings));
    });
    assert.deepEqual(works.map((o) => o.map((s) => s.id)), [run.map((s) => s.id)]);
  }
  assert.deepEqual(leaves([]).map((s) => s.says), ['DHCP', 'ARP', 'DNS query', 'TCP SYN', 'GET page', 'GET image']);
});

test('the pieces of the time add up', async () => {
  const { budget } = await rules();
  assert.equal(budget({ dns: [5, 30, 40], rtt: 60, tls: 0, kbytes: 50, mbps: 10 }).total, 235);
  assert.equal(budget({ dns: [4, 26, 50], rtt: 80, tls: 1, kbytes: 100, mbps: 8 }).total, 420);
});
