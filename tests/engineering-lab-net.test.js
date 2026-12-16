'use strict';
/*
  The live DNS probe (phase P29; docs/engineering/ENGINES.md §4, RISKS.md
  R25): our DNS message parser and builder, the iterative resolver (walked
  through a fake world of name servers), its limits and refusals, the real
  UDP and TCP transports against servers on this machine, and the /lab/net
  router (Server-Sent Events, CORS, timing headers, rate limits).
  Real captured messages are in engineering-lab-net-captures.test.js.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const dgram = require('node:dgram');
const http = require('node:http');
const net = require('node:net');
const express = require('express');
const { freePort } = require('./helpers/free-port');
const { buildResponse, fakeWorld } = require('./helpers/fake-dns');
const dnsm = require('../src/engineering/dns-message');
const { resolve, createLabNet, isPublicAddress, udpExchange, tcpExchange, PROBE_HOST } = require('../src/engineering/lab-net');

/* ---------------------------------------------------------------- the world */

const ROOT = { name: 'a.root.test', ip: '5.0.0.1' };
const ROOT2 = { name: 'b.root.test', ip: '5.0.0.2' };
const IN = '5.0.1.1';
const IN2 = '5.0.1.2';
const SITE = '5.0.2.1';
const CDN = '5.0.3.1';
const COM = '5.0.4.1';

function world(over = {}) {
  const rootZone = [
    { type: 'SOA', name: '.', data: { mname: 'a.root.test', rname: 'nstld.test', serial: 1 } },
    { type: 'NS', name: 'in', data: 'ns1.registry.in' },
    { type: 'NS', name: 'in', data: 'ns2.registry.in' },
    { type: 'A', name: 'ns1.registry.in', data: IN },
    { type: 'A', name: 'ns2.registry.in', data: IN2 },
    { type: 'NS', name: 'com', data: 'a.gtld.com' },
    { type: 'A', name: 'a.gtld.com', data: COM },
  ];
  const inZone = [
    { type: 'SOA', name: 'in', data: { mname: 'ns1.registry.in', rname: 'admin.registry.in', serial: 2 } },
    { type: 'NS', name: 'nexoraguru.in', data: 'ns1.nexoraguru.in' },
    { type: 'A', name: 'ns1.nexoraguru.in', data: SITE },
    // a delegation with no glue: the name server lives under .com
    { type: 'NS', name: 'noglue.in', data: 'ns.cdn.com' },
  ];
  const site = [
    { type: 'SOA', name: 'nexoraguru.in', data: { mname: 'ns1.nexoraguru.in', rname: 'admin.nexoraguru.in', serial: 3 } },
    { type: 'A', name: 'nexoraguru.in', data: '20.0.0.10', ttl: 300 },
    { type: 'AAAA', name: 'nexoraguru.in', data: '2001:4860::10' },
    { type: 'CNAME', name: 'www.nexoraguru.in', data: 'nexoraguru.in' },
    { type: 'CNAME', name: 'static.nexoraguru.in', data: 'edge.cdn.com' },
    { type: 'TXT', name: 'nexoraguru.in', data: ['v=spf1 -all'] },
  ];
  const com = [
    { type: 'SOA', name: 'com', data: { mname: 'a.gtld.com', rname: 'admin.gtld.com', serial: 4 } },
    { type: 'NS', name: 'cdn.com', data: 'ns.cdn.com' },
    { type: 'A', name: 'ns.cdn.com', data: CDN },
  ];
  const cdn = [
    { type: 'SOA', name: 'cdn.com', data: { mname: 'ns.cdn.com', rname: 'admin.cdn.com', serial: 5 } },
    { type: 'A', name: 'ns.cdn.com', data: CDN },
    { type: 'A', name: 'edge.cdn.com', data: '20.0.0.99' },
  ];
  const noglue = [
    { type: 'SOA', name: 'noglue.in', data: { mname: 'ns.cdn.com', rname: 'a.noglue.in', serial: 6 } },
    { type: 'A', name: 'noglue.in', data: '20.0.0.77' },
  ];
  return {
    servers: {
      [ROOT.ip]: { zones: { '.': rootZone } },
      [ROOT2.ip]: { zones: { '.': rootZone } },
      [IN]: { zones: { in: inZone } },
      [IN2]: { zones: { in: inZone } },
      [SITE]: { zones: { 'nexoraguru.in': site } },
      [COM]: { zones: { com } },
      [CDN]: { zones: { 'cdn.com': cdn, 'noglue.in': noglue } },
      ...over,
    },
  };
}

const firstIsA = () => 0.999999; // the shuffle keeps the order: a root first, ns1 before ns2

async function run(name, type, w = world(), opts = {}) {
  const { transport, log } = fakeWorld(w);
  const events = [];
  const done = await resolve(name, type, { transport, roots: [ROOT, ROOT2], rand: firstIsA, emit: (e) => events.push(e), ...opts });
  return { done, events, log };
}

/* ------------------------------------------------------------ the messages */

test('a query is built as RFC 1035 writes it: header, question, EDNS OPT record', () => {
  const q = dnsm.buildQuery({ id: 0xbeef, name: 'NexoraGuru.in', type: 'AAAA', rd: false, edns: 1232 });
  assert.equal(q.toString('hex'), 'beef' + '0000' + '0001' + '0000' + '0000' + '0001' + '0a4e65786f72614775727502696e00' + '001c0001' + '00' + '0029' + '04d0' + '00000000' + '0000');
  const m = dnsm.parseMessage(q);
  assert.equal(m.id, 0xbeef);
  assert.equal(m.flags.qr, false);
  assert.equal(m.flags.rd, false);
  assert.deepEqual(m.questions.map(({ name, type, class: c }) => [name, type, c]), [['NexoraGuru.in', 'AAAA', 'IN']]);
  assert.equal(m.edns.udpSize, 1232);
  assert.deepEqual(m.questions[0].at, [12, 31]);
  // recursion desired, no EDNS
  const r = dnsm.buildQuery({ id: 1, name: '.', type: 'NS', rd: true, edns: 0 });
  assert.equal(r.toString('hex'), '000101000001000000000000' + '00' + '00020001');
});

test('compressed names, every record type a lookup meets, and their byte ranges', () => {
  const msg = buildResponse({
    id: 7,
    question: { name: 'nexoraguru.in', type: 'A' },
    flags: { aa: true },
    answers: [
      { type: 'CNAME', name: 'www.nexoraguru.in', data: 'nexoraguru.in' },
      { type: 'A', name: 'nexoraguru.in', data: '20.0.0.10', ttl: 300 },
      { type: 'AAAA', name: 'nexoraguru.in', data: '2001:db8::1' },
      { type: 'TXT', name: 'nexoraguru.in', data: ['hello', 'world'] },
    ],
    authority: [{ type: 'SOA', name: 'nexoraguru.in', data: { mname: 'ns1.nexoraguru.in', rname: 'admin.nexoraguru.in', serial: 2026121601 } }],
  });
  const m = dnsm.parseMessage(msg);
  assert.equal(m.flags.aa, true);
  assert.equal(m.rcode, 'NOERROR');
  assert.deepEqual(m.answers.map((r) => [r.name, r.type, r.data]), [
    ['www.nexoraguru.in', 'CNAME', { target: 'nexoraguru.in' }],
    ['nexoraguru.in', 'A', { address: '20.0.0.10' }],
    ['nexoraguru.in', 'AAAA', { address: '2001:db8::1' }],
    ['nexoraguru.in', 'TXT', { strings: ['hello', 'world'] }],
  ]);
  assert.equal(m.answers[1].ttl, 300);
  assert.deepEqual(m.authority[0].data, { mname: 'ns1.nexoraguru.in', rname: 'admin.nexoraguru.in', serial: 2026121601, refresh: 7200, retry: 3600, expire: 1209600, minimum: 300 });
  // the A record's 4 data bytes are where dataAt says
  assert.equal(msg.subarray(...m.answers[1].dataAt).toString('hex'), '1400000a');
  // the name of the A record was written as a pointer (two bytes)
  const [s] = m.answers[1].at;
  assert.equal(msg[s] & 0xc0, 0xc0);
  assert.equal(m.size, msg.length);
  assert.equal(m.trailing, undefined);
});

test('hostile messages are refused with a clear error, never a crash or a loop', () => {
  const header = (qd) => Buffer.from(`00010000${qd}000000000000`, 'hex');
  const bad = {
    short: Buffer.from('0001', 'hex'),
    'pointer to itself': Buffer.concat([header('0001'), Buffer.from('c00c00010001', 'hex')]),
    'pointer forwards': Buffer.concat([header('0001'), Buffer.from('c01000010001', 'hex')]),
    'label past end': Buffer.concat([header('0001'), Buffer.from('3f6162', 'hex')]),
    'question past end': Buffer.concat([header('0001'), Buffer.from('00', 'hex')]),
    'bad label type': Buffer.concat([header('0001'), Buffer.from('80', 'hex')]),
    'record past end': Buffer.concat([Buffer.from('000180000000000100000000', 'hex'), Buffer.from('0000010001000000000004', 'hex')]),
  };
  for (const [what, buf] of Object.entries(bad)) assert.throws(() => dnsm.parseMessage(buf), dnsm.DnsFormatError, what);
  // a chain of 300 one-letter labels is longer than 255 octets
  const long = Buffer.concat([header('0001'), Buffer.from('0161'.repeat(130) + '00' + '00010001', 'hex')]);
  assert.throws(() => dnsm.parseMessage(long), /255 octets/);
  assert.throws(() => dnsm.encodeName('a'.repeat(64) + '.com'), /63/);
});

test('names learners type: public domain names only, IDNs in their ASCII form', () => {
  assert.equal(dnsm.validateName('NexoraGuru.in'), 'nexoraguru.in');
  assert.equal(dnsm.validateName('https://www.example.org/path?q=1'), 'www.example.org');
  assert.equal(dnsm.validateName('münchen.de.'), 'xn--mnchen-3ya.de');
  assert.equal(dnsm.validateName('_dmarc.example.com'), '_dmarc.example.com');
  for (const bad of ['', 'localhost', 'printer.local', 'db.internal', 'router.home.arpa', '10.0.0.1', '::1', '[::1]', 'nodot', 'a..b.com', '-bad-.com', 'x.' + 'a'.repeat(64) + '.com', 'a.b.c.123'])
    assert.throws(() => dnsm.validateName(bad), Error, bad);
});

/* ----------------------------------------------------------- the resolver */

test('a lookup walks from a root server to the answer, one real question at a time', async () => {
  const { done, events, log } = await run('nexoraguru.in', 'A');
  assert.equal(done.ok, true);
  assert.equal(done.outcome, 'answer');
  assert.deepEqual(done.records.map((r) => [r.type, r.data.address]), [['A', '20.0.0.10']]);
  assert.equal(done.queries, 3);
  assert.deepEqual(log.map((l) => [l.ip, l.name, l.type, l.proto]), [
    [ROOT.ip, 'nexoraguru.in', 'A', 'udp'],
    [IN, 'nexoraguru.in', 'A', 'udp'],
    [SITE, 'nexoraguru.in', 'A', 'udp'],
  ]);
  // every event is a C2 EngineEvent of the wire engine, in order
  assert.deepEqual(events.map((e) => e.seq), events.map((_, i) => i));
  for (const e of events) {
    assert.equal(e.action, 0);
    assert.ok(Number.isInteger(e.t) && e.t >= 0);
  }
  assert.deepEqual(events.map((e) => [e.kind, e.data.zone ?? null, e.data.outcome ?? null]), [
    ['dns.query', '.', null],
    ['dns.answer', '.', 'referral'],
    ['dns.query', 'in', null],
    ['dns.answer', 'in', 'referral'],
    ['dns.query', 'nexoraguru.in', null],
    ['dns.answer', 'nexoraguru.in', 'answer'],
    ['dns.done', null, 'answer'],
  ]);
  const [q0, a0] = events;
  assert.equal(q0.data.server, ROOT.ip);
  assert.equal(q0.data.serverName, 'a.root.test');
  assert.equal(a0.data.next, 'in');
  assert.equal(a0.data.aa, false);
  // the bytes sent and received are the real messages
  assert.equal(dnsm.parseMessage(Buffer.from(q0.data.hex, 'hex')).id, q0.data.id);
  assert.equal(dnsm.parseMessage(Buffer.from(a0.data.hex, 'hex')).authority.length, 2);
  assert.equal(events[4].data.serverName, 'ns1.nexoraguru.in');
  assert.equal(events[5].data.aa, true);
  // the questions never ask for recursion
  for (const e of events.filter((x) => x.kind === 'dns.query')) assert.equal(dnsm.parseMessage(Buffer.from(e.data.hex, 'hex')).flags.rd, false);
});

test('a CNAME answered in full, and one that leads into another zone (a new walk from the roots)', async () => {
  const www = await run('www.nexoraguru.in', 'A');
  assert.equal(www.done.ok, true);
  assert.deepEqual(www.done.records.map((r) => r.type), ['CNAME', 'A']);
  assert.equal(www.done.queries, 3);

  const stat = await run('static.nexoraguru.in', 'A');
  assert.equal(stat.done.ok, true);
  assert.deepEqual(stat.done.records.map((r) => [r.type, r.data.target || r.data.address]), [['CNAME', 'edge.cdn.com'], ['A', '20.0.0.99']]);
  const cname = stat.events.find((e) => e.data.outcome === 'cname');
  assert.equal(cname.data.next, 'edge.cdn.com');
  assert.deepEqual(stat.log.map((l) => l.ip), [ROOT.ip, IN, SITE, ROOT.ip, COM, CDN]);
});

test('a referral without glue: the resolver first looks up the name server itself (nested, depth 1)', async () => {
  const { done, events, log } = await run('noglue.in', 'A');
  assert.equal(done.ok, true);
  assert.equal(done.records[0].data.address, '20.0.0.77');
  assert.deepEqual(log.map((l) => [l.ip, l.name]), [
    [ROOT.ip, 'noglue.in'],
    [IN, 'noglue.in'],
    [ROOT.ip, 'ns.cdn.com'],
    [COM, 'ns.cdn.com'],
    [CDN, 'ns.cdn.com'],
    [CDN, 'noglue.in'],
  ]);
  assert.deepEqual(events.filter((e) => e.kind === 'dns.query').map((e) => e.data.depth), [0, 0, 1, 1, 1, 0]);
});

test('NXDOMAIN, no data of that type, and other types', async () => {
  const nx = await run('nope.nexoraguru.in', 'A');
  assert.equal(nx.done.ok, false);
  assert.equal(nx.done.outcome, 'nxdomain');
  const nodata = await run('www.cdn.com', 'A', world());
  assert.equal(nodata.done.outcome, 'nxdomain');
  const mx = await run('nexoraguru.in', 'MX');
  assert.equal(mx.done.outcome, 'nodata');
  const txt = await run('nexoraguru.in', 'TXT');
  assert.deepEqual(txt.done.records[0].data.strings, ['v=spf1 -all']);
  const aaaa = await run('nexoraguru.in', 'AAAA');
  assert.equal(aaaa.done.records[0].data.address, '2001:4860::10');
  await assert.rejects(resolve('nexoraguru.in', 'ANY', { transport: fakeWorld(world()).transport }), /Ask for one of/);
  await assert.rejects(resolve('localhost', 'A', { transport: fakeWorld(world()).transport }), /private network/);
});

test('a server that does not answer: the next server of the same zone is asked', async () => {
  const { done, events, log } = await run('nexoraguru.in', 'A', world({ [IN]: { timeout: true } }));
  assert.equal(done.ok, true);
  assert.deepEqual(log.map((l) => l.ip), [ROOT.ip, IN, IN2, SITE]);
  const fail = events.find((e) => e.kind === 'dns.fail');
  assert.equal(fail.data.error, 'timeout');
  assert.equal(fail.data.server, IN);
});

test('a SERVFAIL is shown, then the next server is asked; all failing ends with an error', async () => {
  const one = await run('nexoraguru.in', 'A', world({ [ROOT.ip]: { rcode: 2 } }));
  assert.equal(one.done.ok, true);
  assert.equal(one.events[1].data.rcode, 'SERVFAIL');
  const all = await run('nexoraguru.in', 'A', world({ [ROOT.ip]: { timeout: true }, [ROOT2.ip]: { timeout: true } }));
  assert.equal(all.done.ok, false);
  assert.equal(all.done.error, 'no-server-answered');
});

test('a truncated answer over UDP is asked again over TCP, as RFC 7766 says', async () => {
  const { done, events, log } = await run('nexoraguru.in', 'A', world({ [SITE]: { truncateUdp: true, zones: world().servers[SITE].zones } }));
  assert.equal(done.ok, true);
  assert.deepEqual(log.slice(-2).map((l) => [l.ip, l.proto]), [[SITE, 'udp'], [SITE, 'tcp']]);
  assert.ok(events.some((e) => e.data.outcome === 'truncated'));
  assert.equal(events.filter((e) => e.kind === 'dns.answer').at(-1).data.proto, 'tcp');
});

test('a referral into private address space is never followed', async () => {
  const w = world();
  w.servers[IN].zones.in = w.servers[IN].zones.in.map((r) => (r.name === 'ns1.nexoraguru.in' && r.type === 'A' ? { ...r, data: '10.1.2.3' } : r));
  w.servers[IN2] = w.servers[IN];
  const { transport, log } = fakeWorld(w);
  const events = [];
  const done = await resolve('nexoraguru.in', 'A', { transport, roots: [ROOT, ROOT2], rand: firstIsA, emit: (e) => events.push(e) });
  assert.equal(done.ok, false);
  assert.ok(!log.some((l) => l.ip === '10.1.2.3'), 'no query went to a private address');
  assert.ok(events.some((e) => e.kind === 'dns.fail' && e.data.error === 'refused-address'));
  for (const ip of ['10.0.0.1', '127.0.0.1', '169.254.169.254', '192.168.1.1', '172.20.0.1', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', 'fe80::1', 'fd00::1', '::ffff:10.0.0.1'])
    assert.equal(isPublicAddress(ip), false, ip);
  for (const ip of ['198.41.0.4', '8.8.8.8', '2001:500:2f::f']) assert.equal(isPublicAddress(ip), true, ip);
});

test('a lookup stops at its limits: queries, nested depth and the deadline', async () => {
  const capped = await run('static.nexoraguru.in', 'A', world(), { maxQueries: 4 });
  assert.equal(capped.done.ok, false);
  assert.equal(capped.done.error, 'too-many-queries');
  assert.equal(capped.done.queries, 4);
  const shallow = await run('noglue.in', 'A', world(), { maxDepth: 0 });
  assert.equal(shallow.done.error, 'no-name-server-address');
  let clock = 0;
  const late = await run('nexoraguru.in', 'A', world(), { now: () => (clock += 5000), deadlineMs: 12000 });
  assert.equal(late.done.error, 'deadline');
  // a CNAME loop between two names ends
  const w = world();
  w.servers[SITE].zones['nexoraguru.in'].push({ type: 'CNAME', name: 'loop1.nexoraguru.in', data: 'loop2.cdn.com' });
  w.servers[CDN].zones['cdn.com'].push({ type: 'CNAME', name: 'loop2.cdn.com', data: 'loop1.nexoraguru.in' });
  const loop = await run('loop1.nexoraguru.in', 'A', w);
  assert.equal(loop.done.ok, false);
});

test('the real transports: UDP and TCP to servers on this machine, answers checked for their id', async () => {
  const udpPort = await freePort();
  const sock = dgram.createSocket('udp4');
  await new Promise((r) => sock.bind(udpPort, '127.0.0.1', r));
  sock.on('message', (msg, rinfo) => {
    const q = dnsm.parseMessage(msg);
    // first a stray answer with the wrong id, which must be ignored
    sock.send(buildResponse({ id: (q.id + 1) & 0xffff, question: q.questions[0], answers: [{ type: 'A', name: q.questions[0].name, data: '6.6.6.6' }] }), rinfo.port, rinfo.address);
    sock.send(buildResponse({ id: q.id, question: q.questions[0], flags: { aa: true }, answers: [{ type: 'A', name: q.questions[0].name, data: '20.0.0.1' }] }), rinfo.port, rinfo.address);
  });
  const tcpPort = await freePort();
  const srv = net.createServer((c) => {
    let got = Buffer.alloc(0);
    c.on('data', (d) => {
      got = Buffer.concat([got, d]);
      if (got.length < 2 || got.length < 2 + got.readUInt16BE(0)) return;
      const q = dnsm.parseMessage(got.subarray(2));
      const res = buildResponse({ id: q.id, question: q.questions[0], flags: { aa: true }, answers: [{ type: 'A', name: q.questions[0].name, data: '20.0.0.2' }] });
      // written in two pieces, as TCP may deliver it
      const framed = dnsm.frameTcp(res);
      c.write(framed.subarray(0, 5));
      setTimeout(() => c.write(framed.subarray(5)), 10);
    });
  });
  await new Promise((r) => srv.listen(tcpPort, '127.0.0.1', r));
  try {
    const q = dnsm.buildQuery({ id: 4242, name: 'example.com', type: 'A' });
    const u = dnsm.parseMessage(await udpExchange('127.0.0.1', udpPort, q, 2000));
    assert.equal(u.id, 4242);
    assert.equal(u.answers[0].data.address, '20.0.0.1');
    const t = dnsm.parseMessage(await tcpExchange('127.0.0.1', tcpPort, q, 2000));
    assert.equal(t.answers[0].data.address, '20.0.0.2');
    // nobody listening: a timeout, not a hang
    const silent = await freePort();
    await assert.rejects(udpExchange('127.0.0.1', silent, q, 200), (e) => e.code === 'timeout' || e.code === 'network');
    // an abort ends it at once
    const ac = new AbortController();
    const p = udpExchange('127.0.0.1', silent, q, 5000, ac.signal);
    ac.abort();
    await assert.rejects(p, (e) => e.code === 'aborted');
  } finally {
    sock.close();
    srv.close();
  }
});

/* ---------------------------------------------------------------- the router */

async function serve(options = {}) {
  const app = express();
  app.set('trust proxy', false);
  app.use('/lab/net', createLabNet({ prod: true, roots: [ROOT, ROOT2], transport: fakeWorld(world()).transport, ...options }));
  const port = await freePort();
  const server = await new Promise((r) => {
    const s = app.listen(port, '127.0.0.1', () => r(s));
  });
  return { base: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) };
}

/** The status of a GET sent with its own Host header. */
function statusWithHost(url, host) {
  return new Promise((resolve, reject) => {
    http.get(url, { headers: { host } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    }).on('error', reject);
  });
}

/** Read a Server-Sent Events stream into its events. */
async function readEvents(res) {
  const text = await res.text();
  return text
    .split('\n\n')
    .filter(Boolean)
    .map((block) => {
      const kind = /^event: (.*)$/m.exec(block)[1];
      const data = JSON.parse(/^data: (.*)$/m.exec(block)[1]);
      assert.equal(data.kind, kind);
      return data;
    });
}

test('/lab/net/dns streams the lookup as Server-Sent Events; bad names and types get a plain 400', async () => {
  const s = await serve();
  try {
    const res = await fetch(`${s.base}/lab/net/dns?name=www.nexoraguru.in&type=a`, { headers: { origin: 'https://nexoraguru.in' } });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /^text\/event-stream/);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://nexoraguru.in');
    assert.equal(res.headers.get('timing-allow-origin'), '*');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const events = await readEvents(res);
    assert.equal(events.at(-1).kind, 'dns.done');
    assert.equal(events.at(-1).data.ok, true);
    assert.deepEqual(events.map((e) => e.seq), events.map((_, i) => i));

    const bad = await fetch(`${s.base}/lab/net/dns?name=localhost`);
    assert.equal(bad.status, 400);
    assert.match((await bad.json()).error, /private network/);
    const badType = await fetch(`${s.base}/lab/net/dns?name=example.com&type=AXFR`);
    assert.equal(badType.status, 400);
    // an origin we do not know gets no CORS header
    const other = await fetch(`${s.base}/lab/net/ping`, { headers: { origin: 'https://evil.example' } });
    assert.equal(other.headers.get('access-control-allow-origin'), null);
  } finally {
    await s.close();
  }
});

test('/lab/net/dns: rate-limited per address, capped at once, and resting when DNS is off (R25)', async () => {
  const s = await serve({ rate: { windowMs: 60000, max: 2 } });
  try {
    for (let i = 0; i < 2; i++) assert.equal((await fetch(`${s.base}/lab/net/dns?name=nexoraguru.in`)).status, 200);
    assert.equal((await fetch(`${s.base}/lab/net/dns?name=nexoraguru.in`)).status, 429);
  } finally {
    await s.close();
  }
  const off = await serve({ dnsLive: false });
  try {
    const r = await fetch(`${off.base}/lab/net/dns?name=nexoraguru.in`);
    assert.equal(r.status, 503);
    assert.equal((await r.json()).model, true);
    const panel = await (await fetch(`${off.base}/lab/net/panel`)).json();
    assert.equal(panel.probes.dns, 'model');
  } finally {
    await off.close();
  }
  // more lookups at once than allowed: the extra one is turned away, not queued
  let release;
  const gate = new Promise((r) => (release = r));
  const slow = { udp: async (...a) => (await gate, fakeWorld(world()).transport.udp(...a)), tcp: fakeWorld(world()).transport.tcp };
  const busy = await serve({ transport: slow, maxConcurrent: 1 });
  try {
    const first = fetch(`${busy.base}/lab/net/dns?name=nexoraguru.in`);
    await new Promise((r) => setTimeout(r, 50));
    assert.equal((await fetch(`${busy.base}/lab/net/dns?name=nexoraguru.in`)).status, 503);
    release();
    assert.equal((await first).status, 200);
  } finally {
    await busy.close();
  }
});

test('/lab/net/ping is timed and callable from the site and the desktop app (R34); preflight answered', async () => {
  const s = await serve();
  try {
    for (const origin of ['https://nexoraguru.in', 'https://www.nexoraguru.in', 'http://127.0.0.1:47821']) {
      const r = await fetch(`${s.base}/lab/net/ping`, { headers: { origin } });
      assert.equal(r.status, 200);
      assert.equal(r.headers.get('access-control-allow-origin'), origin);
      assert.equal(r.headers.get('timing-allow-origin'), '*');
      assert.equal(await r.text(), 'ok');
    }
    const pre = await fetch(`${s.base}/lab/net/ping`, { method: 'OPTIONS', headers: { origin: 'http://127.0.0.1:47821', 'access-control-request-method': 'GET' } });
    assert.equal(pre.status, 204);
    assert.equal(pre.headers.get('access-control-allow-origin'), 'http://127.0.0.1:47821');
    // a fresh-connection name answers only the ping
    // (fetch may not set Host, so these two go through http.get)
    const host = 'a1b2c3d4e5f60718.probe.nexoraguru.in';
    assert.equal(await statusWithHost(`${s.base}/lab/net/panel`, host), 404);
    assert.equal(await statusWithHost(`${s.base}/lab/net/ping`, host), 200);
    assert.ok(PROBE_HOST.test('a1b2c3d4e5f60718.probe.nexoraguru.in'));
    assert.ok(!PROBE_HOST.test('evil.com.probe.nexoraguru.in'));
  } finally {
    await s.close();
  }
});

test('/lab/net/panel reports the probes and what Caddy saw of the connection', async () => {
  const s = await serve({ helloUrl: 'https://hello.lab.nexoraguru.in/', fresh: true });
  try {
    const p = await (await fetch(`${s.base}/lab/net/panel`, { headers: { 'x-nx-proto': 'HTTP/2.0', 'x-nx-tls-version': 'tls1.3', 'x-nx-tls-cipher': 'TLS_AES_128_GCM_SHA256', 'x-nx-tls-alpn': 'h2' } })).json();
    assert.deepEqual(p.probes, { dns: 'live', hello: 'live', fresh: 'live' });
    assert.equal(p.helloUrl, 'https://hello.lab.nexoraguru.in/');
    assert.equal(p.connection.tlsVersion, 'tls1.3');
    assert.equal(p.connection.httpVersion, 'HTTP/2.0');
    assert.equal(p.connection.alpn, 'h2');
  } finally {
    await s.close();
  }
  const bare = await serve({ helloUrl: '', fresh: false });
  try {
    const p = await (await fetch(`${bare.base}/lab/net/panel`)).json();
    assert.deepEqual(p.probes, { dns: 'live', hello: 'model', fresh: 'off' });
    assert.equal(p.connection.tlsVersion, null);
  } finally {
    await bare.close();
  }
});

test('every event the probe emits is registered in engines/kinds.ts with exactly its shape (C2)', async () => {
  const { KINDS, checkEventData } = await import('../client/src/engineering/engines/kinds.ts');
  const runs = [await run('static.nexoraguru.in', 'A'), await run('nope.nexoraguru.in', 'A'), await run('nexoraguru.in', 'A', world({ [IN]: { timeout: true } })), await run('nexoraguru.in', 'A', world({ [SITE]: { truncateUdp: true, zones: world().servers[SITE].zones } }))];
  const kinds = new Set();
  for (const { events } of runs)
    for (const e of events) {
      kinds.add(e.kind);
      assert.equal(KINDS[e.kind].engine, 'wire');
      assert.deepEqual(checkEventData(KINDS, e.kind, e.data), [], e.kind);
    }
  assert.deepEqual([...kinds].sort(), ['dns.answer', 'dns.done', 'dns.fail', 'dns.query']);
});
