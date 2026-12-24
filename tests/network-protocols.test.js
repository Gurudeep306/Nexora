'use strict';
// Computer Networks, application protocols: the rules file agrees with content/gate-notes/_checks/cn/ch11_protocols.py's facts.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '../client/src/motion/network/rules/apps.ts')).href);

test('what each protocol is: transport, memory and connections as past papers have them', async () => {
  const { PROTOCOLS, WORDS } = await load();
  const names = (f) => PROTOCOLS.filter(f).map((p) => p.name);
  assert.deepEqual(names((p) => p.transport === 'UDP'), ['DNS']); // cse-2007-cs-20
  assert.deepEqual(names((p) => !p.state), ['HTTP', 'DNS']); // cse-2016-1-cs-25
  assert.deepEqual(names((p) => p.many), ['HTTP', 'FTP']); // cse-2015-1-cs-17
  assert.deepEqual(['PROMPT', 'HEAD', 'RCPT TO', 'HELO', 'PORT …'].map((w) => WORDS[w][0]), ['FTP', 'HTTP', 'SMTP', 'SMTP', 'FTP']);
});

test('giving out a file: nobody is asked for more than it can do, and one of them is busy all the time', async () => {
  const { giveOut } = await load();
  for (const n of [1, 2, 7, 32, 500]) for (const [f, s, u, d] of [[600, 30, 3, 60], [600, 100, 10, 12], [500, 2, 5, 9]]) for (const peers of [false, true]) {
    const { time } = giveOut(n, f, s, u, d, peers);
    const load = [f / (d * time), (peers ? f : n * f) / (s * time), ...(peers ? [(n * f) / ((s + n * u) * time)] : [])];
    assert.ok(Math.abs(Math.max(...load) - 1) < 1e-9, JSON.stringify([n, f, peers, load]));
  }
  assert.equal(giveOut(10, 600, 30, 3, 60, false).time, 200);
  assert.equal(giveOut(10, 600, 30, 3, 60, true).time, 100);
});

test('NTP: the offset is right for equal ways, and wrong by half the difference otherwise', async () => {
  const { askTime } = await load();
  for (let there = 1; there <= 40; there += 3) for (let back = 1; back <= 40; back += 3) {
    const r = askTime(100, 50, there, back, 4);
    assert.equal(r.delay, there + back);
    assert.equal(r.offset - 50, (there - back) / 2);
  }
});
