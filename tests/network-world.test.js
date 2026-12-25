'use strict';
// The one network of the Computer Networks course: every address belongs to its link, and the drawings use the same machines as the byte-exact journey.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/network/world.ts')).href);
const num = (ip) => ip.split('.').reduce((a, b) => a * 256 + Number(b), 0);
const net = (p) => `${Math.floor(num(p.ip) / 2 ** (32 - p.bits))}/${p.bits}`;

test('addresses and cards are unique, and neighbours share a network', async () => {
  const { MACHINES } = await load();
  const ports = Object.entries(MACHINES).flatMap(([id, m]) => Object.entries(m.ports).map(([to, p]) => ({ id, to, ...p })));
  for (const k of ['mac', 'ip']) assert.equal(new Set(ports.map((p) => p[k])).size, ports.length, k);
  const port = (a, b) => MACHINES[a].ports[b];
  for (const [a, b] of [[port('home', 'wan'), port('r1', 'home')], [port('r1', 'resolver'), port('resolver', 'lan')], [port('r1', 'r2'), port('r2', 'r1')], [port('r1', 'r3'), port('r3', 'r1')], [port('r3', 'r2'), port('r2', 'r3')], [port('r2', 'lan'), port('server', 'lan')], ...['laptop', 'phone', 'printer'].map((m) => [port(m, 'lan'), port('home', 'lan')])])
    assert.equal(net(a), net(b), `${a.ip} and ${b.ip}`);
  for (const p of ports) assert.ok(![0, 2 ** (32 - p.bits) - 1].includes(num(p.ip) % 2 ** (32 - p.bits)), `${p.ip}/${p.bits} is a network or broadcast address`);
});

test('the map of any part holds only links between its machines', async () => {
  const { world, TO_SERVER } = await load();
  assert.equal(world().nodes.length, 10);
  const part = world({ only: TO_SERVER, packets: [{ id: 'p', at: 'r1' }] });
  assert.equal(part.links.length, TO_SERVER.length - 1);
  assert.deepEqual([...new Set(part.nodes.map((n) => n.at[0]))].sort(), [0, 1, 2, 3, 4, 5]);
});

test('the byte-exact journey uses the same addresses', async (t) => {
  if (!fs.existsSync(path.join(root, 'content/gate-notes/_checks/cn/_libjourney.py'))) return t.skip('the journey is not merged yet');
  const { MACHINES: M } = await load();
  const r = spawnSync('python3', ['-B', '-c', 'import sys, json; sys.path.insert(0, "content/gate-notes/_checks/cn"); import _libjourney as j; print(json.dumps([j.IP, j.LAPTOP, j.HOME_LAN, j.HOME_WAN, j.R1_HOME, j.R1_DNS, j.R1_R2, j.R2_R1, j.R2_LAN, j.RESOLVER, j.SERVER]))'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const [ip, ...macs] = JSON.parse(r.stdout);
  assert.deepEqual(ip, { laptop: M.laptop.ports.lan.ip, home: M.home.ports.lan.ip, public: M.home.ports.wan.ip, r1: M.r1.ports.home.ip, resolver: M.resolver.ports.lan.ip, server: M.server.ports.lan.ip });
  assert.deepEqual(macs, [M.laptop.ports.lan, M.home.ports.lan, M.home.ports.wan, M.r1.ports.home, M.r1.ports.resolver, M.r1.ports.r2, M.r2.ports.r1, M.r2.ports.lan, M.resolver.ports.lan, M.server.ports.lan].map((p) => p.mac));
});
