'use strict';
/*
  XLIFF 2.0 round trip (scripts/engineering/i18n-xliff.mjs, RISKS.md R39):
  a lesson and the interface words go out to translators and come back
  without losing a block or a placeholder; a file that lost one is refused.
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
const load = () => import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'i18n-xliff.mjs')).href);

/** A stand-in translator: fills every target with a marked copy of the source (placeholders kept). */
function translate(xml, fn = (s) => `[hi] ${s}`) {
  return xml.replace(/(<source xml:space="preserve">)([\s\S]*?)(<\/source>)/g, (m, a, text, b) => `${m}\n        <target xml:space="preserve">${fn(text)}</target>`);
}

function tempContent() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-xliff-'));
  fs.cpSync(FIXTURE, tmp, { recursive: true });
  return tmp;
}

test('a lesson goes out and comes back with every block, and the checker accepts it', async () => {
  const x = await load();
  const tmp = tempContent();
  const dir = path.join(tmp, LESSON);
  const xml = x.exportLesson(dir, 'hi');
  assert.match(xml, /<xliff xmlns="urn:oasis:names:tc:xliff:document:2\.0" version="2\.0" srcLang="en" trgLang="hi">/);
  assert.match(xml, /name="line server\.js:4"/);
  const r = x.importLesson(translate(xml), dir);
  assert.deepEqual(r.problems, []);
  const hi = fs.readFileSync(path.join(dir, 'hi.md'), 'utf8');
  assert.match(hi, /@@ explain-1\n\[hi\] A POST asks the server to act, so it is not a safe method \(RFC 9110, §9\.2\.1\)\./);
  // The translated lesson passes the checker (rule 2: the same markers as English).
  fs.copyFileSync(path.join(tmp, 'glossary', 'en.json'), path.join(tmp, 'glossary', 'hi.json'));
  fs.copyFileSync(path.join(tmp, 'misconceptions', 'en.json'), path.join(tmp, 'misconceptions', 'hi.json'));
  const c = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'check.mjs')).href);
  const shared = c.loadShared(tmp);
  assert.deepEqual(c.checkLesson(dir, shared, { sources: () => 'unrelated text' }), []);
  // Exporting again carries the existing translation as the target.
  assert.match(x.exportLesson(dir, 'hi'), /<target xml:space="preserve">\[hi\] Pay<\/target>/);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('a translation that lost a block or a placeholder is refused, and nothing is written', async () => {
  const x = await load();
  const tmp = tempContent();
  const dir = path.join(tmp, LESSON);
  const xml = translate(x.exportLesson(dir, 'hi'));
  const lost = xml.replace(/<unit id="u[0-9]+" name="label scene\.order\.pay">[\s\S]*?<\/unit>\n/, '');
  assert.match(x.importLesson(lost, dir).problems.join('\n'), /"label scene\.order\.pay" is missing/);
  const changed = xml.replace('[hi] A POST asks the server to act, so it is not a safe method (RFC 9110, §9.2.1).', '[hi] A POST asks the server to act (RFC 9110, §9.2.2).');
  assert.match(x.importLesson(changed, dir).problems.join('\n'), /"explain-1": placeholders changed/);
  const empty = xml.replace('<target xml:space="preserve">[hi] Pay</target>', '<target xml:space="preserve"> </target>');
  assert.match(x.importLesson(empty, dir).problems.join('\n'), /"label scene\.order\.pay" has no translation/);
  assert.equal(fs.existsSync(path.join(dir, 'hi.md')), false);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('interface words keep their ICU arguments; a lost argument is refused', async () => {
  const x = await load();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-xliff-ui-'));
  fs.writeFileSync(path.join(dir, 'en.json'), JSON.stringify({ 'eng.ui.step-of': 'Step {step, number} of {total, number}', 'eng.ui.predictions': '{done, plural, one {# prediction} other {# predictions}}' }));
  const xml = x.exportUi('hi', dir);
  const good = translate(xml, (s) => s.replace('Step', 'चरण').replace(' of ', ' / '));
  assert.deepEqual(x.importUi(good, dir).problems, []);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'hi.json'), 'utf8'))['eng.ui.step-of'], 'चरण {step, number} / {total, number}');
  const bad = translate(xml, (s) => s.replace('{total, number}', 'कुल'));
  assert.match(x.importUi(bad, dir).problems.join('\n'), /"eng\.ui\.step-of": placeholders changed/);
  const broken = translate(xml, (s) => s.replace('{done, plural', '{done plural'));
  assert.match(x.importUi(broken, dir).problems.join('\n'), /not a valid message/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the XML reader handles what translation tools write: entities, CDATA, prefixes and comments', async () => {
  const x = await load();
  const xml = `<?xml version="1.0"?>\n<!-- from a tool -->\n<x:xliff xmlns:x="urn:oasis:names:tc:xliff:document:2.0" version="2.0" srcLang="en" trgLang="hi"><x:file id="f"><x:unit id="u1" name="a"><x:segment><x:source>A &amp; B</x:source><x:target><![CDATA[क & ख]]></x:target></x:segment></x:unit><x:unit id="u2" name="b"><x:segment><x:source>&lt;b&gt;</x:source><x:target>&#x915;</x:target></x:segment></x:unit></x:file></x:xliff>`;
  assert.deepEqual(x.readXliff(xml), { lang: 'hi', units: [{ name: 'a', source: 'A & B', target: 'क & ख' }, { name: 'b', source: '<b>', target: 'क' }] });
  assert.throws(() => x.readXliff('<xliff version="1.2"></xliff>'), /not an XLIFF 2\.0/);
  assert.throws(() => x.parseXml('<a><b></a>'), /closes/);
});
