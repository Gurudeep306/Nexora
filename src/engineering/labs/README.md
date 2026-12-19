# Hidden lab tests

One file per module with a lab: `src/engineering/labs/<module>.js`. This is
server code. It is never served and never copied into `client/` or
`content/` (`docs/engineering/RISKS.md` R46; the checker's rule 13 refuses
it anywhere else). The lab's other half, which the browser may load, is
`content/engineering/<module>/lab/` (`lab.json`, the starter files, `en.md`
and `visible.ts`; `docs/engineering/LESSON-SPEC.md` §3).

Each module's phase writes its own. A complete working example is the
fixture lab the tests use: `tests/fixtures/engineering/content/02-http/lab/`
with its hidden tests in `tests/fixtures/engineering-labs/02-http.js`.

**Labs that are not code.** Only the learner's JavaScript files (`.js`,
`.mjs`, `.ts`) are loaded into jsrun; every test, hidden or visible, also
gets the learner's files as text (`run({ call, variant, files })` here,
`(call, files)` in `lab/visible.ts`). Module 15's lab (`15-from-zero.js`)
uses that: its programs are plain text for the toy machine, read with
`readProgram` and run with `runProgram` (`engines/machine/`), never as code.

## The shape

```js
'use strict';
module.exports = {
  module: '02-http',          // the module folder
  version: 1,                 // equals lab.json's version
  /** one hidden variant from a seeded rng (() => number in [0, 1)) */
  variant(rng) {
    const maxAge = 30 + Math.floor(rng() * 3600);
    return { maxAge, young: Math.floor(rng() * maxAge) };
  },
  tests: [
    {
      id: 'fresh-within-max-age',   // listed in lab.json's hidden.tests, with a "test <id>" line in lab/en.md
      async run({ call, variant }) {
        // call(module, export, args) runs the learner's export inside jsrun and returns its value;
        // it throws when their code throws or passes its limits (the judge reports that itself)
        const got = await call('./cache.js', 'isFresh', [{ 'cache-control': `max-age=${variant.maxAge}` }, variant.young]);
        return got === true ? { pass: true } : { pass: false, message: 'eng.ui.lab.fail.wrong', values: { got: String(got) } };
      },
    },
  ],
};
```

## Rules

- **Never put a variant's inputs or the expected answer in `values`.** Only
  what the learner's own code returned. The tests check that no answer
  holds the seed or any number of a variant.
- `message` is an `eng.ui.lab.fail.*` id in `client/src/engineering/i18n/en.json`
  (then `node scripts/engineering/i18n-pseudo.mjs`); anything else is shown
  as "This hidden test failed."
- Exports the learner writes must be synchronous; the judge reads a call's
  return value from jsrun's events.
- Keep a variant small enough that every hidden test of every variant runs
  well inside lab.json's `limits.ms`.
