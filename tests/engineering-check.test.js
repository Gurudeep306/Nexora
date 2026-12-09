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
const LABS = path.join(ROOT, 'tests', 'fixtures', 'engineering-labs');

const load = () => import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'check.mjs')).href);

/** A fresh copy of the fixture content, changed by `mutate(dir)`, checked. */
async function run(mutate, { sources = () => SOURCE_TEXT } = {}) {
  const m = await load();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-check-'));
  fs.cpSync(FIXTURE, tmp, { recursive: true });
  const dir = path.join(tmp, LESSON);
  if (mutate) mutate({ dir, content: tmp, json: (f, fn) => editJson(path.join(dir, f), fn), text: (f, fn) => editText(path.join(dir, f), fn) });
  const shared = m.loadShared(tmp);
  const problems = [
    ...shared.problems,
    ...m.checkLesson(dir, shared, { sources }),
    ...(await m.checkDeeperExamples(dir)),
    ...m.checkLabs(tmp, { labsDir: labsDir ?? LABS, languages: shared.languages }),
    ...m.checkPlacements(tmp, { languages: shared.languages }),
    ...m.checkCoverage(tmp),
    ...m.checkMedia(tmp),
  ];
  fs.rmSync(tmp, { recursive: true, force: true });
  return problems;
}
let labsDir = null;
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
  // An AI check names where the mistake could be (options) and where it is (answer).
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void delete l.steps.find((s) => s.kind === 'ai-check').options));
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void (l.steps.find((s) => s.kind === 'ai-check').answer = 'z')));
  await failsOnly(1, ({ json }) => json('lesson.json', (l) => void Object.assign(l.steps.find((s) => s.id === 'explain-1'), { options: ['a', 'b'] })));
});

test('rule 2: every language file has exactly the markers lesson.json asks for', async () => {
  await failsOnly(2, ({ text }) => text('en.md', (s) => s.replace(/@@ title\n[^@]*/, '')));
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
  await failsOnly(4, ({ text }) => text('en.md', (s) => s.replace(/@@ ai-check\.a\.why\n[^@]*/, '')));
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
  await failsOnly(12, ({ text }) => text('scenes.ts', (s) => s.replace("refresh = { views: ['browser', 'wire'], parts: []", 'refresh = { views: [], parts: []')));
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

test('rule 13: every lesson has Go deeper (model, a primary source, 2-4 problems, each checked or with a model answer)', async () => {
  // no deeper part at all
  await failsOnly(13, ({ json, text }) => {
    json('lesson.json', (l) => void delete l.deeper);
    text('en.md', (s) => s.replace(/\n@@ deeper[\s\S]*$/, '\n'));
  });
  // the formal model's block is missing
  await failsOnly(13, ({ text }) => text('en.md', (s) => s.replace(/@@ deeper model\n[^@]*/, '')));
  // a problem with no automatic check and no model answer
  await failsOnly(13, ({ text }) => text('en.md', (s) => s.replace(/@@ deeper p4\.model\n[^@]*/, '')));
  // the primary source must be one of the lesson's sources
  await failsOnly(13, ({ json }) => json('lesson.json', (l) => void (l.deeper.sources = ['rfc0000'])));
  // fewer than two problems: the schema (rule 1) refuses it
  const one = await run(({ json }) => json('lesson.json', (l) => void (l.deeper.problems = l.deeper.problems.slice(0, 1))));
  assert.ok(one.some((p) => p.rule === 1 && /deeper\/problems/.test(p.message)), JSON.stringify(one));
});

test('rule 13: each automatic check passes its pass examples and fails its fail examples, run checks included', async () => {
  // a value check whose "pass" example is wrong
  await failsOnly(13, ({ json }) => json('lesson.json', (l) => void (l.deeper.problems[1].examples.pass = [4])));
  // a choice check whose "fail" example is the right answer
  await failsOnly(13, ({ json }) => json('lesson.json', (l) => void l.deeper.problems[0].examples.fail.push('a')));
  // a run check: the handler without a key table creates two orders for one key, so as a "pass" example it fails
  await failsOnly(13, ({ json }) => json('lesson.json', (l) => void (l.deeper.problems[2].examples.pass = l.deeper.problems[2].examples.fail)));
  // a run check names an export deeper.ts doesn't have
  await failsOnly(13, ({ json }) => json('lesson.json', (l) => void (l.deeper.problems[2].check.export = 'nothingHere')));
  // a check without examples: the schema asks for them
  const bare = await run(({ json }) => json('lesson.json', (l) => void delete l.deeper.problems[0].examples));
  assert.ok(bare.some((p) => p.rule === 1), JSON.stringify(bare));
});

test('rule 13: every module has a lab with its text, visible tests and hidden tests in server code', async () => {
  await failsOnly(13, ({ content }) => fs.rmSync(path.join(content, '02-http', 'lab'), { recursive: true }));
  await failsOnly(13, ({ content }) => editText(path.join(content, '02-http', 'lab', 'en.md'), (s) => s.replace(/@@ test no-store\n[^@]*/, '')));
  await failsOnly(13, ({ content }) => editText(path.join(content, '02-http', 'lab', 'visible.ts'), (s) => s.replace('freshExample', 'somethingElse')));
  await failsOnly(13, ({ content }) => editJson(path.join(content, '02-http', 'lab', 'lab.json'), (l) => void l.hidden.tests.push('not-written')));
  await failsOnly(13, ({ content }) => editJson(path.join(content, '02-http', 'lab', 'lab.json'), (l) => void (l.limits.bytes = 1000) || (l.limits.files = 1) || void fs.writeFileSync(path.join(content, '02-http', 'lab', 'starter', 'cache.js'), 'x'.repeat(2000))));
  // hidden tests missing from the server's folder
  labsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-labs-'));
  try {
    await failsOnly(13, () => {});
  } finally {
    fs.rmSync(labsDir, { recursive: true, force: true });
    labsDir = null;
  }
  // hidden tests may never live where the browser can load them
  const m = await load();
  const where = m.checkLabs(path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content'), { labsDir: path.join(ROOT, 'client', 'src') });
  assert.ok(where.some((p) => /never where the browser can load them/.test(p.message)));
});

test('rule 15: every module with lessons has a placement check, every question and option written', async () => {
  const pl = (content) => path.join(content, '02-http', 'placement');
  await failsOnly(15, ({ content }) => fs.rmSync(pl(content), { recursive: true }));
  await failsOnly(15, ({ content }) => editJson(path.join(pl(content), 'placement.json'), (p) => void (p.questions[0].answer = 'z')));
  await failsOnly(15, ({ content }) => editJson(path.join(pl(content), 'placement.json'), (p) => void (p.questions = p.questions.slice(0, 2))));
  await failsOnly(15, ({ content }) => editJson(path.join(pl(content), 'placement.json'), (p) => void (p.module = '03-dns')));
  await failsOnly(15, ({ content }) => editText(path.join(pl(content), 'en.md'), (s) => s.replace(/@@ q2\.b\.why\n[^@]*/, '')));
  await failsOnly(15, ({ content }) => editText(path.join(pl(content), 'en.md'), (s) => s.replace('@@ placement\n', '@@ intro\n')));
});

test('rule 14: every coverage unit names lessons that exist or a reason it is out of scope', async () => {
  const cov = (content, fn) => editJson(path.join(content, 'coverage.json'), fn);
  // a unit with neither lessons nor a reason
  await failsOnly(14, ({ content }) => cov(content, (c) => void c.units.push({ id: 'NC-Mobility', source: 'cs2023', title: 'Mobility' })));
  // a lesson that does not exist in the curriculum
  await failsOnly(14, ({ content }) => cov(content, (c) => void (c.units[0].lessons = ['99-99'])));
  // a unit listed twice, and one whose source is not listed
  await failsOnly(14, ({ content }) => cov(content, (c) => void c.units.push({ ...c.units[0] })));
  await failsOnly(14, ({ content }) => cov(content, (c) => void (c.units[0].source = 'nowhere')));
  // the map itself missing
  await failsOnly(14, ({ content }) => fs.rmSync(path.join(content, 'coverage.json')));
});

test('the real coverage map covers all 87 CS2023 units of the in-scope areas', () => {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'engineering', 'coverage.json'), 'utf8'));
  const cs = c.units.filter((u) => u.source === 'cs2023');
  assert.equal(cs.length, 87);
  const areas = new Set(cs.map((u) => u.id.split('-')[0]));
  assert.deepEqual([...areas].sort(), ['DM', 'HCI', 'NC', 'OS', 'PDC', 'SDF', 'SE', 'SEC', 'SEP', 'SF']);
  for (const u of c.units) assert.ok(u.lessons?.length || u.out, `${u.id} needs lessons or a reason`);
});

test('the real content and sources pass (npm run engineering:check)', async () => {
  const m = await load();
  const { problems } = await m.checkAll({ offline: true });
  assert.deepEqual(problems, []);
});
