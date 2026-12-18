'use strict';
/*
  The live DNS probe against real messages (phase P29; P29 step 1 "tested
  against captured real messages"). tests/fixtures/engineering/net/dns-captures.json
  holds every question and answer of real lookups our resolver made from a
  GitHub Actions runner, from the root servers down
  (scripts/engineering/capture-net.mjs, run weekly by the "Engineering live
  probes" workflow). Each message is parsed by our own parser, and the
  resolver is replayed over the real answers to the same result.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dnsm = require('../src/engineering/dns-message');
const { resolve, ROOTS } = require('../src/engineering/lab-net');

const CAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/engineering/net/dns-captures.json'), 'utf8'));
const buf = (hex) => Buffer.from(hex, 'hex');

test('the capture covers what a lookup meets: referrals, answers, a CNAME, NXDOMAIN, glueless servers, DNSSEC', () => {
  const outcomes = new Set(CAP.lookups.flatMap((l) => l.exchanges.map((e) => e.outcome)));
  for (const o of ['referral', 'answer', 'nxdomain']) assert.ok(outcomes.has(o), o);
  assert.ok(CAP.lookups.some((l) => l.exchanges.some((e) => e.outcome === 'cname')), 'a CNAME across zones');
  assert.ok(CAP.lookups.every((l) => ROOTS.some((r) => r.ip === l.exchanges[0].server)), 'every lookup starts at a root server');
  assert.ok(CAP.dnskey, 'the root zone keys');
});

test('every real message parses: questions match, sections are consistent, every byte is accounted for', () => {
  let n = 0;
  for (const l of CAP.lookups)
    for (const e of l.exchanges) {
      const q = dnsm.parseMessage(buf(e.query));
      assert.equal(q.flags.rd, false, 'our questions never ask for recursion');
      assert.equal(q.questions[0].type, e.type);
      if (!e.answer) continue;
      const a = dnsm.parseMessage(buf(e.answer));
      n++;
      assert.equal(a.id, q.id, 'the answer carries our id');
      assert.equal(a.flags.qr, true);
      assert.ok(dnsm.sameName(a.questions[0].name, e.name));
      assert.equal(a.trailing, undefined, `${l.name}: no bytes left over`);
      assert.equal(a.answers.length + a.authority.length + a.additional.length + (a.edns ? 1 : 0), a.counts.an + a.counts.ns + a.counts.ar);
      // records lie end to end after the question
      let at = a.questions[0].at[1];
      for (const r of [...a.answers, ...a.authority, ...a.additional].sort((x, y) => x.at[0] - y.at[0])) {
        if (a.edns && a.edns.at[0] === at) at = a.edns.at[1];
        assert.equal(r.at[0], at, `${l.name}: a record starts where the last ended`);
        at = r.at[1];
      }
      if (e.outcome === 'referral') {
        assert.equal(a.answers.length, 0);
        assert.ok(a.authority.some((r) => r.type === 'NS'), 'a referral names name servers');
        assert.equal(a.flags.aa, false, 'a referral is not authoritative');
      }
      if (e.outcome === 'answer') assert.ok(a.answers.length > 0);
      if (e.outcome === 'nxdomain') assert.equal(a.rcode, 'NXDOMAIN');
    }
  assert.ok(n >= 20, `${n} real answers parsed`);
});

test('real record types read field by field: A, AAAA, NS glue, MX, TXT, HTTPS, SOA, DNSKEY and RRSIG', () => {
  const answerOf = (name, type) => {
    const l = CAP.lookups.find((x) => x.name === name && x.type === type);
    const last = l.exchanges.filter((e) => e.answer).at(-1);
    return dnsm.parseMessage(buf(last.answer));
  };
  const a = answerOf('example.com', 'AAAA');
  assert.ok(a.answers.some((r) => r.type === 'AAAA' && /^[0-9a-f:]+$/.test(r.data.address)));
  const mx = answerOf('example.com', 'MX');
  assert.ok(mx.answers.every((r) => r.type !== 'MX' || (Number.isInteger(r.data.preference) && typeof r.data.exchange === 'string')));
  const txt = answerOf('github.com', 'TXT');
  assert.ok(txt.answers.some((r) => r.type === 'TXT' && r.data.strings.some((s) => s.startsWith('v=spf1'))));
  const https = answerOf('cloudflare.com', 'HTTPS');
  const h = https.answers.find((r) => r.type === 'HTTPS');
  assert.ok(h, 'an HTTPS record');
  const alpn = h.data.params.find((p) => p.key === 'alpn');
  assert.ok(alpn && alpn.value.includes('h2'), 'its ALPN list names h2');
  assert.ok(h.data.params.some((p) => p.key === 'ipv4hint' && p.value.every((ip) => /^\d+\.\d+\.\d+\.\d+$/.test(ip))));
  const nx = answerOf('no-such-name-for-nexora-tests.example.com', 'A');
  const soa = nx.authority.find((r) => r.type === 'SOA');
  assert.ok(soa && Number.isInteger(soa.data.serial) && soa.data.minimum > 0, 'NXDOMAIN carries the zone SOA');
  // the root's own referral: glue addresses for the TLD servers
  const root = dnsm.parseMessage(buf(CAP.lookups[0].exchanges[0].answer));
  assert.ok(root.additional.some((r) => r.type === 'A') && root.additional.some((r) => r.type === 'AAAA'));
  assert.ok(root.edns && root.edns.udpSize > 0, 'the root answers with EDNS');

  const k = dnsm.parseMessage(buf(CAP.dnskey.tcp));
  const keys = k.answers.filter((r) => r.type === 'DNSKEY');
  assert.ok(keys.some((r) => r.data.secureEntryPoint && r.data.zoneKey), 'the root key-signing key');
  assert.ok(keys.every((r) => r.data.protocol === 3), 'DNSKEY protocol is always 3 (RFC 4034)');
  const sig = k.answers.find((r) => r.type === 'RRSIG');
  assert.equal(sig.data.typeCovered, 'DNSKEY');
  assert.equal(sig.data.signer, '.');
  assert.ok(sig.data.expiration > sig.data.inception);
  assert.ok(k.edns.dnssecOk, 'the DO bit came back');
});

/**
  A transport that answers from the capture: the recorded answer of the same
  server, name, type and protocol, given the new question's id. A server the
  capture never asked does not answer (the resolver moves to the next).
*/
function replay(lookup) {
  const by = new Map();
  for (const e of lookup.exchanges) if (e.answer) by.set(`${e.server} ${e.name.toLowerCase()} ${e.type} ${e.proto}`, e.answer);
  const answer = async (proto, ip, port, msg) => {
    const q = dnsm.parseMessage(msg);
    const hex = by.get(`${ip} ${q.questions[0].name.toLowerCase()} ${q.questions[0].type} ${proto}`);
    if (!hex) throw Object.assign(new Error('timeout'), { code: 'timeout' });
    const out = buf(hex);
    out.writeUInt16BE(q.id, 0);
    return out;
  };
  return { udp: (...a) => answer('udp', ...a), tcp: (...a) => answer('tcp', ...a) };
}

test('the resolver replayed over the real answers reaches the same result', async () => {
  for (const l of CAP.lookups) {
    const events = [];
    const first = ROOTS.find((r) => r.ip === l.exchanges[0].server);
    const done = await resolve(l.name, l.type, { transport: replay(l), roots: [first, ...ROOTS.filter((r) => r !== first)], rand: () => 0.999999, triesPerStep: 20, maxQueries: 80, emit: (e) => events.push(e) });
    assert.equal(done.outcome, l.outcome, `${l.name} ${l.type}`);
    assert.deepEqual(done.records.map((r) => [r.name.toLowerCase(), r.type, r.data]), l.records.map((r) => [r.name.toLowerCase(), r.type, r.data]), `${l.name} ${l.type}: the same records`);
    // the questions it asked include every one the live lookup asked
    const asked = new Set(events.filter((e) => e.kind === 'dns.query').map((e) => `${e.data.server} ${e.data.name} ${e.data.type}`));
    for (const e of l.exchanges.filter((x) => x.answer)) assert.ok(asked.has(`${e.server} ${e.name} ${e.type}`), `${l.name}: asked ${e.serverName}`);
  }
});
