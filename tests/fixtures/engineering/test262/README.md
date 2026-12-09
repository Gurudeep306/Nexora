# test262 subset for jsrun

A subset of test262, the ECMAScript conformance suite (https://github.com/tc39/test262),
at commit 169bb1606b2fa39589677883e833eb5ebf210cd9 (2026-12-07), under its own
licence (`LICENSE`, Ecma's BSD licence; `docs/engineering/TECH.md` §4b).

`tests/engineering-jsrun-test262.test.js` runs every file here twice in jsrun,
plain and instrumented, and requires identical results: the proof that
recording steps never changes what a program does (`ENGINES.md` §5,
`RISKS.md` R5).

Folders (all under `test/language/`): statements/for, while, do-while,
async-function; expressions/assignment, compound-assignment,
postfix-increment, prefix-increment, await; directive-prologue. Harness files
are only those these tests include.
