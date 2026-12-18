'use strict';
/*
  Hidden tests of the Module 0 lab (server code, RISKS.md R46): the learner's
  hops(t) reads a Navigation Timing Level 2 record (W3C) of one visit and
  splits it into dns, tcp, tls, wait and download, in whole milliseconds.
  secureConnectionStart is 0 without HTTPS; on a reused connection
  connectStart equals connectEnd and both handshakes cost nothing; a
  cross-origin page with hidden timings reports zeros.
*/
const KEYS = ['dns', 'tcp', 'tls', 'wait', 'download'];

/** a timing record from the hops' lengths, starting at `start` */
function record({ start, dns, tcp, tls, wait, download, secure }) {
  const t = { fetchStart: start };
  t.domainLookupStart = start;
  t.domainLookupEnd = t.domainLookupStart + dns;
  t.connectStart = t.domainLookupEnd;
  t.secureConnectionStart = secure ? t.connectStart + tcp : 0;
  t.connectEnd = t.connectStart + tcp + (secure ? tls : 0);
  t.requestStart = t.connectEnd + 1;
  t.responseStart = t.requestStart + wait;
  t.responseEnd = t.responseStart + download;
  return t;
}

const show = (v) => {
  try {
    return JSON.stringify(v);
  } catch {
    return typeof v;
  }
};

/** every case must give exactly its expected hops */
async function expect(call, cases) {
  for (const [t, want] of cases) {
    const got = await call('./timing.js', 'hops', [t]);
    const ok = got && typeof got === 'object' && KEYS.every((k) => got[k] === want[k]);
    if (!ok) return { pass: false, message: 'eng.ui.lab.fail.wrong', values: { got: show(got) } };
  }
  return { pass: true };
}

module.exports = {
  module: '00-whole-path',
  version: 1,
  /** one variant from the seeded rng: whole-millisecond hop lengths and a start time */
  variant(rng) {
    const n = (lo, hi) => lo + Math.floor(rng() * (hi - lo));
    return { start: n(1, 40), dns: n(5, 120), tcp: n(10, 200), tls: n(10, 250), wait: n(20, 900), download: n(1, 400) };
  },
  tests: [
    {
      id: 'fresh-https',
      run: ({ call, variant: v }) => expect(call, [[record({ ...v, secure: true }), { dns: v.dns, tcp: v.tcp, tls: v.tls, wait: v.wait, download: v.download }]]),
    },
    {
      id: 'plain-http',
      run: ({ call, variant: v }) => expect(call, [[record({ ...v, secure: false }), { dns: v.dns, tcp: v.tcp, tls: 0, wait: v.wait, download: v.download }]]),
    },
    {
      id: 'reused-connection',
      run: ({ call, variant: v }) => {
        // a reused connection: no lookup, connectStart = connectEnd; secureConnectionStart may equal them or be 0
        const cases = [true, false].map((secure) => {
          const t = record({ ...v, dns: 0, tcp: 0, tls: 0, secure: false });
          t.secureConnectionStart = secure ? t.connectStart : 0;
          return [t, { dns: 0, tcp: 0, tls: 0, wait: v.wait, download: v.download }];
        });
        return expect(call, cases);
      },
    },
    {
      id: 'cached-dns',
      run: ({ call, variant: v }) => expect(call, [[record({ ...v, dns: 0, secure: true }), { dns: 0, tcp: v.tcp, tls: v.tls, wait: v.wait, download: v.download }]]),
    },
    {
      id: 'whole-milliseconds',
      run: ({ call, variant: v }) => {
        const t = record({ ...v, secure: true });
        // shift each boundary by a fraction: each hop's length rounds to a known whole number
        t.domainLookupEnd += 0.3;
        t.connectStart += 0.3;
        t.secureConnectionStart += 0.6;
        t.connectEnd += 0.6;
        t.requestStart += 0.6;
        t.responseStart += 0.3;
        t.responseEnd += 0.1;
        // dns +0.3, tcp +0.3, tls +0, wait −0.3, download −0.2: all round back to the whole lengths
        return expect(call, [[t, { dns: v.dns, tcp: v.tcp, tls: v.tls, wait: v.wait, download: v.download }]]);
      },
    },
    {
      id: 'hidden-timings',
      run: ({ call, variant: v }) => {
        const t = { fetchStart: v.start, domainLookupStart: 0, domainLookupEnd: 0, connectStart: 0, secureConnectionStart: 0, connectEnd: 0, requestStart: 0, responseStart: 0, responseEnd: 0 };
        return expect(call, [[t, { dns: 0, tcp: 0, tls: 0, wait: 0, download: 0 }]]);
      },
    },
  ],
};
