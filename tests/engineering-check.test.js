'use strict';
/*
  npm run engineering:check (scripts/engineering/check.mjs): every rule of
  docs/engineering/LESSON-SPEC.md §6 passes the good fixture lesson
  (tests/fixtures/engineering/content) and fails a copy of it broken in
  exactly that way. Rule 9 (originality) reads its source text from a stub,
  so the test never touches the network.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content');
const LESSON = path.join('02-http', '01-refresh-warning');
const SOURCE_TEXT = 'Of the request methods defined by this specification, the GET, HEAD, OPTIONS, and TRACE methods are defined to be safe.';

const load = () => import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'check.mjs')).href);

/** A fresh copy of the fixture content, changed by `mutate(dir)`, checked. */
async function run(mutate, { sources = () => SOURCE_TEXT } = {}) {
  const m = await load();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-check-'));
  fs.cpSync(FIXTURE, tmp, { recursive: true });
  const dir = path.join(tmp, LESSON);
  if (mutate) mutate({ dir, content: tmp, json: (f, fn) => editJson(path.join(dir, f), fn), text: (f, fn) => editText(path.join(dir, f), fn) });
  const shared = m.loadShared(tmp);
  const problems = [...shared.problems, ...m.checkLesson(dir, shared, { sources }), ...m.checkMedia(tmp)];
  fs.rmSync(tmp, { recursive: true, force: true });
  return problems;
}
function editJson(file, fn) {
  const v = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, JSON.stringify(fn(v) ?? v, null, 2));
}
function editText(file, fn) {
  fs.writeFileSync(file, fn(fs.readFileSync(file, 'utf8')));
}
const rules = (problems) => [...new Set(problems.map((p) => p.rule))].sort((a, b) => String(a).localeCompare(String(b)));
async function failsOnly(rule, mutate, opts) {
  const problems = await run(mutate, opts);
  assert.ok(problems.length, `rule ${rule}: the broken fixture should fail`);
  assert.deepEqual(rules(problems), [rule], `only rule ${rule} should fail: ${JSON.stringify(problems, null, 1)}`);
}

test('the good fixture lesson passes every rule', async () => {
  assert.deepEqual(await run(), []);
});

test('rule 1: schema, unique ids, known step kinds, scenes that exist', async () => {
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void (l.minutes = 'ten')));
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void l.steps.push({ id: 'oops', kind: 'lecture', scene: 'order' })));
  // explain-1 renamed to c1 (its block renamed too): two lesson.json ids collide.
  await failsOnly(1, ({ json, text }) => {
    json('lesson.json', (l) => void (l.steps[3].id = 'c1'));
    text('en.md', (s) => s.replace('@@ explain-1\n', ''));
  });
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void (l.steps[3].scene = 'missingScene')));
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void (l.check[0].answer = 'z')));
});

test('rule 2: every language file has exactly the markers lesson.json asks for', async () => {
  await failsOnly(2, ({ text }) => text('en.md', (s) => s.replace('@@ explore-1\n', '@@ explore-2\n')));
  await failsOnly(2, ({ text }) => text('en.md', (s) => s + '\n@@ something-else\nText.\n'));
  // A second language must have exactly English's blocks.
  await failsOnly(2, ({ dir, content }) => {
    const en = fs.readFileSync(path.join(dir, 'en.md'), 'utf8');
    fs.writeFileSync(path.join(dir, 'hi.md'), en.replace(/@@ drill d1\.model\n[^@]*/, ''));
    // the shared files a second language needs, so only rule 2 is broken
    fs.copyFileSync(path.join(content, 'glossary', 'en.json'), path.join(content, 'glossary', 'hi.json'));
    fs.copyFileSync(path.join(content, 'misconceptions', 'en.json'), path.join(content, 'misconceptions', 'hi.json'));
  });
  await failsOnly(2, ({ dir }) => fs.writeFileSync(path.join(dir, 'xx.md'), '@@ question\nText.\n'));
});

test('rule 3: every non-blank code line has a line block; support files have a file block', async () => {
  await failsOnly(3, ({ text }) => text('en.md', (s) => s.replace(/@@ line server\.js:4\n[^@]*/, '')));
  await failsOnly(3, ({ text }) => text('en.md', (s) => s.replace(/@@ file pages\.js\n[^@]*/, '')));
});

test('rule 3: a line already explained in an earlier code file needs no second block', async () => {
  const problems = await run(({ dir, json }) => {
    fs.writeFileSync(path.join(dir, 'code', 'server2.js'), "import { server } from 'nexora:server'\n");
    json('lesson.json', (l) => void l.code.push('code/server2.js'));
  });
  assert.deepEqual(problems, []);
});

test('rule 4: every prediction and check option has a why', async () => {
  await failsOnly(4, ({ text }) => text('en.md', (s) => s.replace(/@@ predict-1\.a\.why\n[^@]*/, '')));
  await failsOnly(4, ({ text }) => text('en.md', (s) => s.replace(/@@ c1\.b\.why\n[^@]*/, '')));
});

test('rule 5: every drill question has a model answer', async () => {
  await failsOnly(5, ({ text }) => text('en.md', (s) => s.replace(/@@ drill d1\.model\n[^@]*/, '')));
});

test('rule 6: sources are cited, citations resolve, replaced standards are flagged', async () => {
  // A citation with no matching source block.
  await failsOnly(6, ({ text }) => text('en.md', (s) => s.replace('(RFC 9110, §9.2.1)', '(RFC 9110, §9.2.1) and (RFC 9110, §15.4.4)')));
  // A listed source never cited.
  await failsOnly(6, ({ text }) => text('en.md', (s) => s.replace(' (RFC 9110, §9.2.1)', '')));
  // A standard that was replaced.
  await failsOnly(6, ({ text }) => text('en.md', (s) => s.replace('@@ explain-1\n', '@@ explain-1\nOlder texts said this in RFC 7231. ')));
});

test('rule 7: glossary terms exist', async () => {
  await failsOnly(7, ({ json }) => json('lesson.json', (l) => void l.glossary.push('no-such-term')));
});

test('rule 8: no learner-facing literal text in scenes.ts', async () => {
  const { lintShownText } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'lint.mjs')).href);
  assert.deepEqual(lintShownText('scenes.ts', fs.readFileSync(path.join(FIXTURE, LESSON, 'scenes.ts'), 'utf8')), []);
  const bad = "export const order = { views: ['browser'], parts: [], caption: 'Watch the order arrive.' }\n";
  assert.equal(lintShownText('scenes.ts', bad).length, 1);
  assert.equal(lintShownText('View.tsx', 'export const V = () => <p>Next step</p>\n').length, 1);
  assert.equal(lintShownText('View.tsx', "export const V = () => <button aria-label=\"Next step\" />\n").length, 1);
  // Message ids, classes and developer errors are not learner-facing.
  assert.deepEqual(lintShownText('a.ts', "const a = 'eng.ui.next-step'; const b = 'ep-row ep-touch'; throw new Error('Bad input, stop.')\n"), []);
  assert.deepEqual(lintShownText('a.ts', "// not-shown: a test id\nconst a = 'Sample run, seed 1'\n"), []);
  // A real system's own output (PostgreSQL's messages) is allowed in an engine core that says so, and only there.
  const pg = "// verbatim-output: PostgreSQL\nconst m = 'Seq Scan on t1'\n";
  assert.deepEqual(lintShownText('client/src/engineering/engines/db/core/x.ts', pg), []);
  assert.equal(lintShownText('client/src/engineering/views/x.ts', pg).length, 1);
  assert.equal(lintShownText('client/src/engineering/engines/db/core/x.ts', "// verbatim-output:\nconst m = 'Seq Scan on t1'\n").length, 1, 'the system must be named');
});

test('rule 9: no run of 12 words copied from a source outside quotation marks', async () => {
  const copied = 'Of the request methods defined by this specification, the GET, HEAD, OPTIONS, and TRACE methods are defined to be safe.';
  await failsOnly(9, ({ text }) => text('en.md', (s) => s.replace('@@ explain-1\n', `@@ explain-1\n${copied} `)));
  // The same words in quotation marks are a quotation, which is allowed (RISKS.md R19).
  assert.deepEqual(await run(({ text }) => text('en.md', (s) => s.replace('@@ explain-1\n', `@@ explain-1\nThe standard says "${copied}" `))), []);
  // A source that cannot be read fails the check rather than passing silently.
  await failsOnly(9, null, { sources: () => null });
});

test('rule 10: wrong prediction options name a known misconception', async () => {
  await failsOnly(10, ({ json }) => json('lesson.json', (l) => void delete l.misconceptions['predict-1.a']));
  await failsOnly(10, ({ json }) => json('lesson.json', (l) => void (l.misconceptions['predict-1.a'] = 'not-listed')));
});

test('rule 11: no pre-rendered media in content', async () => {
  await failsOnly(11, ({ dir }) => fs.writeFileSync(path.join(dir, 'intro.gif'), 'GIF89a'));
  await failsOnly(11, ({ dir }) => fs.writeFileSync(path.join(dir, 'spin.svg'), '<svg><circle><animate attributeName="r"/></circle></svg>'));
  await failsOnly(11, ({ dir }) => fs.writeFileSync(path.join(dir, 'anim.json'), JSON.stringify({ v: '5.7', fr: 30, layers: [] })));
  // A still SVG is fine.
  assert.deepEqual(await run(({ dir }) => fs.writeFileSync(path.join(dir, 'still.svg'), '<svg><circle r="4"/></svg>')), []);
});

test('rule 12: picture first: scenes with views, short slices, every shown line linked', async () => {
  await failsOnly(12, ({ json }) => json('lesson.json', (l) => void delete l.steps[3].scene));
  await failsOnly(12, ({ text }) => text('scenes.ts', (s) => s.replace("{ views: ['browser'], parts: [] }", '{ views: [], parts: [] }')));
  await failsOnly(12, ({ json }) => json('lesson.json', (l) => void delete l.steps[1].slice.links['4']));
  await failsOnly(12, ({ json }) => json('lesson.json', (l) => void (l.steps[1].slice.links['4'] = 'notAPart')));
  // A 13-line slice is too long (12 is the limit outside Module 15).
  await failsOnly(12, ({ dir, json }) => {
    fs.writeFileSync(path.join(dir, 'code', 'server.js'), Array.from({ length: 14 }, (_, i) => `const v${i + 1} = ${i + 1}`).join('\n') + '\n');
    editText(path.join(dir, 'en.md'), (s) => s.replace(/@@ line server\.js:1\n[\s\S]*?(?=@@ file)/, Array.from({ length: 14 }, (_, i) => `@@ line server.js:${i + 1}\nSets v${i + 1}.\n`).join('')));
    json('lesson.json', (l) => {
      l.steps[1].slice = { file: 'code/server.js', from: 1, to: 13, links: Object.fromEntries(Array.from({ length: 13 }, (_, i) => [String(i + 1), 'handler'])) };
    });
  });
});

test('the real content and sources pass (npm run engineering:check)', async () => {
  const m = await load();
  const { problems } = await m.checkAll({ offline: true });
  assert.deepEqual(problems, []);
});
