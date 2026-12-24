'use strict';
// Computer Networks, email and FTP: the rules files agree with content/gate-notes/_checks/cn/ and with real Base64.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/network', f)).href);

test('Base64 is what a real encoder writes, for every length and value of byte', async () => {
  const { base64 } = await load('rules/mail.ts');
  for (let n = 1; n <= 300; n++) {
    const bytes = Array.from({ length: n }, (_, i) => (i * 73 + n * 31) % 256);
    assert.equal(base64(bytes).flatMap((g) => g.six).map((s) => s.letter).join(''), Buffer.from(bytes).toString('base64'));
  }
});

test('mail: the middle leg is SMTP, and POP3 deletes only after QUIT', async () => {
  const { legs, popSession } = await load('rules/mail.ts');
  for (const w of ['program', 'web']) for (const r of ['POP3', 'IMAP', 'web']) {
    const l = legs(w, r);
    assert.deepEqual([l[1].protocol, ...l.map((x) => x.way)], ['SMTP', 'push', 'push', 'pull']);
    assert.ok(l.every((x) => (x.way === 'push' ? ['SMTP', 'HTTP'] : ['POP3', 'IMAP', 'HTTP']).includes(x.protocol)));
  }
  const left = (end) => popSession(3, ['RETR 1', 'DELE 1', 'RETR 2', 'DELE 2'], end).at(-1).server.filter((s) => s !== 'gone').length;
  assert.deepEqual([left('QUIT'), left('cut')], [1, 3]);
});

test('FTP: ports, connections and who gets through the wall, as the check scripts have them', async () => {
  const F = await load('rules/ftp.ts');
  const ports = [0, 20, 255, 256, 1234, 5001, 40000, 65535];
  const lists = [['LIST'], ['LIST', 'RETR', 'RETR', 'STOR'], ['RETR', 'RETR']];
  const r = spawnSync('python3', ['-B', '-c', 'import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cn")\nfrom _libapp import ftp_connections, port_command\np, l = json.loads(sys.argv[1])\nprint(json.dumps([[port_command("192.168.1.10", x) for x in p], [ftp_connections(x) for x in l]]))', JSON.stringify([ports, lists])], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const [commands, counts] = JSON.parse(r.stdout);
  ports.forEach((p, i) => {
    assert.equal(`PORT ${F.sixNumbers('192.168.1.10', p)}`, commands[i]);
    assert.deepEqual(F.readSix(commands[i].slice(5)), { ip: '192.168.1.10', high: p >> 8, low: p & 255, port: p });
  });
  assert.deepEqual(lists.map((l) => F.connections(l).length), counts);
  for (const mode of ['active', 'passive']) for (const wall of [true, false]) {
    const run = F.download('a.txt', mode, wall);
    // The wall stops exactly the connections that come in.
    assert.ok(run.filter((x) => x.what === 'open').every((x) => !!x.lost === (wall && x.from === 'server')));
    assert.equal(run.some((x) => x.what === 'file'), !(mode === 'active' && wall));
  }
  for (const bad of ['1,2,3', '1,2,3,4,5,256', 'a,b,c,d,e,f']) assert.throws(() => F.readSix(bad), /six numbers/);
});
