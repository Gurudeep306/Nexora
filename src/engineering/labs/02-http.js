'use strict';
/*
  Hidden tests of the Module 2 lab, part one (server code, RISKS.md R46):
  the learner's isFresh is called on seeded variants of RFC 9111's freshness
  rules for a private cache: response_is_fresh = (freshness_lifetime >
  current_age) (§4.2); the lifetime from max-age, else Expires − Date
  (§4.2.1), an invalid Expires meaning already expired (§5.3); no-store never
  answered from the cache (§5.2.2.5) and no-cache never used without
  validation (§5.2.2.4). No heuristic freshness: the task says so.
*/
const asBool = (v) => (v === true ? 'true' : v === false ? 'false' : typeof v);
const httpDate = (ms) => new Date(ms).toUTCString();
const DAY0 = Date.UTC(2026, 0, 1);

/** every case of a test must give its expected answer */
async function expect(call, cases) {
  for (const [headers, age, want] of cases) {
    const got = await call('./cache.js', 'isFresh', [headers, age]);
    if (got !== want) return { pass: false, message: 'eng.ui.lab.fail.wrong', values: { got: asBool(got) } };
  }
  return { pass: true };
}

module.exports = {
  module: '02-http',
  version: 1,
  /** one variant from the seeded rng: a lifetime, ages either side of it, and a date */
  variant(rng) {
    const life = 30 + Math.floor(rng() * 3600);
    return {
      life,
      young: Math.floor(rng() * life),
      old: life + 1 + Math.floor(rng() * 600),
      date: DAY0 + Math.floor(rng() * 300) * 86400000,
      shout: rng() < 0.5,
    };
  },
  tests: [
    {
      id: 'fresh-within-max-age',
      run: ({ call, variant: v }) =>
        expect(call, [
          [{ 'cache-control': `max-age=${v.life}` }, v.young, true],
          [{ 'cache-control': `public, ${v.shout ? 'Max-Age' : 'max-age'}=${v.life}` }, v.young, true],
        ]),
    },
    {
      id: 'stale-at-max-age',
      // exactly at max-age the response is already stale (freshness_lifetime > current_age is false)
      run: ({ call, variant: v }) =>
        expect(call, [
          [{ 'cache-control': `max-age=${v.life}` }, v.life, false],
          [{ 'cache-control': `max-age=${v.life}` }, v.old, false],
        ]),
    },
    {
      id: 'no-store',
      run: ({ call, variant: v }) => expect(call, [[{ 'cache-control': `${v.shout ? 'No-Store' : 'no-store'}, max-age=${v.life}` }, v.young, false]]),
    },
    {
      id: 'no-cache',
      run: ({ call, variant: v }) => expect(call, [[{ 'cache-control': `max-age=${v.life}, no-cache` }, v.young, false]]),
    },
    {
      id: 'expires',
      run: ({ call, variant: v }) => {
        const h = { date: httpDate(v.date), expires: httpDate(v.date + v.life * 1000) };
        return expect(call, [
          [h, v.young, true],
          [h, v.life, false],
          [h, v.old, false],
          [{ date: httpDate(v.date), expires: '0' }, 0, false],
        ]);
      },
    },
    {
      id: 'max-age-over-expires',
      run: ({ call, variant: v }) => {
        const past = { 'cache-control': `max-age=${v.life}`, date: httpDate(v.date), expires: httpDate(v.date - 86400000) };
        const later = { 'cache-control': 'max-age=0', date: httpDate(v.date), expires: httpDate(v.date + v.old * 1000) };
        return expect(call, [
          [past, v.young, true],
          [later, v.young, false],
        ]);
      },
    },
    {
      id: 'no-lifetime',
      run: ({ call, variant: v }) =>
        expect(call, [
          [{ date: httpDate(v.date) }, 0, false],
          [{ 'cache-control': 'public' }, v.young, false],
        ]),
    },
  ],
};
