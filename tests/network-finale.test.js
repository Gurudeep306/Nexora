'use strict';
// Computer Networks, the big final animation: it passes through every item of the syllabus, its panels keep their places, and it ends with the last frame of the run.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/network', f)).href);
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const machine = (name) => read(`content/gate-notes/cn/machines/${name}.json`);

/** Which acts teach an item of the GATE syllabus, and words that must be said in them. */
const ACTS = {
  'cn.concept-of-layering-osi-and-tcp-ip-proto': [['layers'], ['TCP', 'IP', 'Ethernet', 'layers']],
  'cn.basics-of-packet-circuit-and-virtual-cir': [['packets'], ['circuit', 'virtual circuit', 'datagrams']],
  'cn.data-link-layer-framing-error-detection-': [['frames', 'errors', 'collision', 'near'], ['flag', 'remainder', 'collision', 'switch']],
  'cn.routing-protocols-shortest-path-flooding': [['rumours', 'map', 'prefix'], ['Bellman-Ford', 'Flooding', 'Dijkstra', 'OSPF', 'RIP', 'BGP']],
  'cn.fragmentation-and-ip-addressing-ipv4-cid': [['near', 'prefix', 'pieces'], ['mask', '/24', 'offset']],
  'cn.basics-of-ip-support-protocols-arp-dhcp-': [['dhcp', 'near', 'nat', 'reports'], ['ARP', 'DHCP', 'ICMP', 'public address']],
  'cn.transport-layer-flow-control-and-congest': [['names', 'connect', 'windows', 'full'], ['UDP', 'socket', 'window', 'Slow start', 'Go-Back-N', 'Selective Repeat']],
  'cn.application-layer-protocols-dns-smtp-htt': [['names', 'connect', 'others'], ['DNS', 'SMTP', 'HTTP', 'FTP', 'IMAP']],
};

async function lessons() {
  const { viewOf } = await load('spec.ts');
  return machine('cn-13-whole').acts.map((name) => {
    const f = machine(name);
    return { name: name.replace('cn-13-act-', ''), title: f.title, lesson: viewOf(f.view).make(f.data ?? {}, {}) };
  });
}
const said = (l) => l.frames.map((f) => [f.note.title, f.note.text, f.note.result].join(' ')).join(' ');

test('every item of the syllabus has its acts, and they name its parts', async () => {
  const cn = read('content/syllabus/gate-cs.json');
  const items = JSON.stringify(cn).match(/"cn\.[^"]+"/g).map((s) => JSON.parse(s));
  assert.deepEqual([...new Set(items)].sort(), Object.keys(ACTS).sort());
  const all = new Map((await lessons()).map((a) => [a.name, a.lesson]));
  for (const [item, [acts, words]] of Object.entries(ACTS)) {
    const text = acts.map((a) => said(all.get(a))).join(' ').toLowerCase();
    for (const w of words) assert.ok(text.includes(w.toLowerCase()), `${item}: “${w}” is not said in ${acts}`);
  }
});

test('a panel stays where it is through its act', async () => {
  for (const { name, lesson } of await lessons()) {
    const ids = lesson.panels.map((p) => p.map((x) => x.id).join());
    assert.equal(new Set(ids).size, 1, `${name}: ${[...new Set(ids)].join(' | ')}`);
  }
});

test('the last act ends with the last frame, and all 19 packets are in the last two acts', async () => {
  const { journey } = await load('rules/journey.ts');
  const run = journey(3000);
  const [first, second] = (await lessons()).slice(-2).map((a) => a.lesson);
  assert.equal(first.frames.length + second.frames.length, new Set(run.map((s) => s.trip)).size);
  assert.match(second.frames.at(-1).note.text, new RegExp(`Frame ${run.length} of ${run.length}`));
});

test('the first test that fails names the fault', async () => {
  const { PARTS, TESTS, firstFailure, works } = await load('rules/faults.ts');
  for (const part of PARTS) {
    const k = firstFailure(part);
    const fresh = TESTS[k].needs.filter((x) => !(TESTS[k - 1]?.needs ?? []).includes(x));
    assert.ok(fresh.includes(part));
    assert.ok(TESTS.every((t, i) => works(t, part) === i < k));
  }
  assert.equal(firstFailure(undefined), -1);
});
