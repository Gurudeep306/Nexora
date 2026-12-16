'use strict';
/*
  The wire engine's pure core (phase P29; client/src/engineering/engines/wire/core):
  a Resource Timing entry turned into the live panel's phases, the
  fresh-connection names, the Server-Sent Events reader, and "What if…" on
  the learner's own request, each world checked against its rules.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const core = (f) => import(path.join(__dirname, '..', 'client/src/engineering/engines/wire/core', f));

/** An entry as Chromium files it for a fresh HTTPS request (times in ms from page start). */
const FRESH = {
  name: 'https://a1b2.probe.nexoraguru.in/lab/net/ping?n=1',
  startTime: 1000,
  domainLookupStart: 1002,
  domainLookupEnd: 1030,
  connectStart: 1030,
  secureConnectionStart: 1061,
  connectEnd: 1092.4,
  requestStart: 1093,
  responseStart: 1130,
  responseEnd: 1131.5,
  nextHopProtocol: 'h2',
  transferSize: 320,
  encodedBodySize: 2,
};

test('a timing entry becomes DNS, TCP, TLS, waiting and download; a reused connection shows zeros and says so', async () => {
  const { phasesOf, freshProbeUrl } = await core('timing.ts');
  assert.deepEqual(phasesOf(FRESH, 'browser'), {
    url: FRESH.name,
    from: 'browser',
    protocol: 'h2',
    reused: false,
    dns: 28,
    connect: 31,
    tls: 31.4,
    wait: 37,
    download: 1.5,
    total: 131.5,
    bytes: 320,
  });
  const reused = { ...FRESH, domainLookupStart: 1000, domainLookupEnd: 1000, connectStart: 1000, secureConnectionStart: 1000, connectEnd: 1000 };
  const r = phasesOf(reused, 'app');
  assert.equal(r.reused, true);
  assert.equal(r.from, 'app');
  assert.deepEqual([r.dns, r.connect, r.tls], [0, 0, 0]);
  // plain HTTP: no TLS phase, connecting runs to connectEnd
  const plain = phasesOf({ ...FRESH, secureConnectionStart: 0 }, 'browser');
  assert.equal(plain.tls, 0);
  assert.equal(plain.connect, 62.4);
  // a server without Timing-Allow-Origin: the browser hides the phases
  assert.equal(phasesOf({ ...FRESH, requestStart: 0, responseStart: 0 }, 'browser'), null);
  let i = 0;
  const seq = [0xdeadbeef, 0x1];
  assert.equal(freshProbeUrl(() => seq[i++]), 'https://deadbeef00000001.probe.nexoraguru.in/lab/net/ping');
  const { PROBE_HOST } = require('../src/engineering/lab-net');
  assert.ok(PROBE_HOST.test(new URL(freshProbeUrl(() => 7)).hostname), 'the lab accepts the names the page makes');
});

test('the event-stream reader joins pieces split anywhere, as the stream may arrive', async () => {
  const { sseReader } = await core('sse.ts');
  const text = 'event: dns.query\ndata: {"seq":0}\n\nevent: dns.done\ndata: {"seq":1}\n\n';
  for (let cut = 0; cut <= text.length; cut++) {
    const read = sseReader();
    assert.deepEqual([...read(text.slice(0, cut)), ...read(text.slice(cut))], ['{"seq":0}', '{"seq":1}'], `cut at ${cut}`);
  }
  const crlf = sseReader();
  assert.deepEqual(crlf('data:a\r\ndata: b\r\n\r\n'), ['a\nb']);
});

test('what if: each world B follows its rules, and the rules exist with their sources', async () => {
  const { phasesOf } = await core('timing.ts');
  const { whatIf, SCENARIOS, extraDownloadRounds, roundTripOf } = await core('whatif.ts');
  const a = phasesOf(FRESH, 'browser');

  const cold = whatIf('cold-dns', { a });
  assert.equal(cold.available, false, 'needs the learner’s own lookup first');
  const cold2 = whatIf('cold-dns', { a, lookupMs: 210 });
  assert.equal(cold2.b.dns, 210);
  assert.equal(cold2.deltaMs, 182);

  // far: +100 ms a round trip: TCP 1, TLS 1.3 1, request 1, a small answer 0 more
  const far = whatIf('far-server', { a, extraRttMs: 100, tlsVersion: 'TLSv1.3' });
  assert.equal(far.deltaMs, 300);
  assert.deepEqual([far.b.connect, far.b.tls, far.b.wait], [131, 131.4, 137]);
  // TLS 1.2 costs two round trips
  assert.equal(whatIf('far-server', { a, extraRttMs: 100, tlsVersion: 'TLSv1.2' }).deltaMs, 400);
  // a reused connection pays only for the request
  const reused = { ...a, reused: true, dns: 0, connect: 0, tls: 0, total: a.total - a.dns - a.connect - a.tls };
  assert.equal(whatIf('far-server', { a: reused, extraRttMs: 100 }).deltaMs, 100);
  // a 100 KB answer needs more round trips as TCP's window grows: 14.6 KB, then +29.2 (43.8), +58.4 (102.2)
  assert.equal(extraDownloadRounds(14600), 0);
  assert.equal(extraDownloadRounds(14601), 1);
  assert.equal(extraDownloadRounds(100000), 2);
  assert.equal(extraDownloadRounds(102201), 3);
  assert.equal(whatIf('far-server', { a: { ...a, bytes: 100000 }, extraRttMs: 100 }).deltaMs, 500);

  // 20 files: HTTP/2 one wait; HTTP/1.1 over 6 connections, 4 rounds of waits
  const h1 = whatIf('http1', { a, resources: 20 });
  assert.equal(h1.assumptions.rounds, 4);
  assert.equal(h1.deltaMs, 37 * 3);
  assert.equal(h1.a.download, 30);

  // 2% loss: each of TCP, TLS and the request waits one second 2% of the time
  const loss = whatIf('loss', { a, lossRate: 0.02 });
  assert.equal(loss.deltaMs, 60);
  assert.equal(roundTripOf(a, 1).from, 'connect');
  assert.equal(roundTripOf(reused, 1).from, 'wait');

  // world A is always the learner's own numbers, and every rule named exists, with a message
  const rules = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'content/engineering/rules.json'), 'utf8'));
  const en = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'client/src/engineering/i18n/en.json'), 'utf8'));
  for (const s of SCENARIOS) {
    const w = whatIf(s, { a, lookupMs: 100 });
    if (s !== 'http1') assert.equal(w.a.total, a.total, s);
    assert.ok(w.b.total >= w.a.total, `${s}: a change for the worse is never shown as faster`);
    for (const r of w.rules) {
      assert.ok(rules[r]?.source?.url, `${s}: rule ${r} has a source`);
      assert.ok(en[`eng.rule.${r}`], `${s}: rule ${r} has its sentence`);
    }
  }
});
