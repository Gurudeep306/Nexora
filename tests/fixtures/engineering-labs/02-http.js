'use strict';
/*
  Hidden tests of the fixture Module 2 lab (server code, RISKS.md R46): the
  learner's isFresh is called on seeded variants of RFC 9111 §4.2's rule,
  response_is_fresh = (freshness_lifetime > current_age).
*/
const asBool = (v) => (v === true ? 'true' : v === false ? 'false' : typeof v);

module.exports = {
  module: '02-http',
  version: 1,
  /** one variant: a max-age and two ages, from the seeded rng */
  variant(rng) {
    const maxAge = 30 + Math.floor(rng() * 3600);
    return { maxAge, young: Math.floor(rng() * maxAge), old: maxAge + Math.floor(rng() * 600) };
  },
  tests: [
    {
      id: 'fresh-within-max-age',
      async run({ call, variant }) {
        const got = await call('./cache.js', 'isFresh', [{ 'cache-control': `max-age=${variant.maxAge}` }, variant.young]);
        return got === true ? { pass: true } : { pass: false, message: 'eng.ui.lab.fail.wrong', values: { got: asBool(got) } };
      },
    },
    {
      id: 'stale-at-max-age',
      async run({ call, variant }) {
        // exactly at max-age the response is already stale (freshness_lifetime > current_age is false)
        for (const age of [variant.maxAge, variant.old]) {
          const got = await call('./cache.js', 'isFresh', [{ 'cache-control': `max-age=${variant.maxAge}` }, age]);
          if (got !== false) return { pass: false, message: 'eng.ui.lab.fail.wrong', values: { got: asBool(got) } };
        }
        return { pass: true };
      },
    },
    {
      id: 'no-store',
      async run({ call, variant }) {
        const got = await call('./cache.js', 'isFresh', [{ 'cache-control': `no-store, max-age=${variant.maxAge}` }, variant.young]);
        return got === false ? { pass: true } : { pass: false, message: 'eng.ui.lab.fail.wrong', values: { got: asBool(got) } };
      },
    },
  ],
};
