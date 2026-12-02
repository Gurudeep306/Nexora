// The official GATE syllabi (content/syllabus) and the Nexus subjects that
// teach them: every reference is real, a classified subject covers every item
// of its section, and the structure marks each node GATE or beyond.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readSyllabi, syllabusCoverage, validateOutlines, readOutlines } = require('../src/nexus/subjects');

const docs = readOutlines();

test('the syllabi are well formed: unique item ids, known Nexus subjects', () => {
  const syllabi = readSyllabi();
  assert.ok(syllabi.has('gate-cs') && syllabi.has('gate-da'));
  const subjects = new Set(fs.readdirSync(path.join(__dirname, '..', 'content', 'nexus')).filter((f) => /^[a-z].*\.json$/.test(f)).map((f) => f.slice(0, -5)));
  for (const [exam, s] of syllabi) {
    const ids = s.sections.flatMap((sec) => sec.items.map((i) => i.id));
    assert.equal(new Set(ids).size, ids.length, `${exam}: duplicate item ids`);
    for (const sec of s.sections) for (const n of sec.nexus) assert.ok(subjects.has(n), `${exam}/${sec.id}: unknown Nexus subject ${n}`);
    assert.match(s.source, /^https:\/\/gate\d{4}\./);
  }
});

test('every classified section is fully taught (no syllabus item without a node)', () => {
  const gaps = syllabusCoverage(docs).filter((r) => !r.pending && r.missing.length);
  assert.deepEqual(gaps.map((r) => `${r.exam}/${r.section}: ${r.missing.join(', ')}`), []);
  assert.ok(syllabusCoverage(docs).some((r) => r.exam === 'gate-cs' && r.section === 'os' && !r.pending), 'Operating Systems is classified');
});

test('bad references are caught', () => {
  const os = JSON.parse(JSON.stringify(docs.find((d) => d.id === 'os')));
  os.nodes[0].syllabus = ['gate-cs:os.nope'];
  os.nodes[1].syllabus = ['gate-cs:cn.application-layer-protocols-dns-smtp-http'];
  const errs = validateOutlines([os], []).filter((e) => /syllabus/.test(e));
  assert.ok(errs.some((e) => /unknown syllabus item gate-cs:os\.nope/.test(e)), errs.join('\n'));
  assert.ok(errs.some((e) => /belongs to another subject|unknown syllabus item/.test(e)), errs.join('\n'));
});

test('Operating Systems: GATE nodes and the complete course', () => {
  const os = docs.find((d) => d.id === 'os');
  const gate = os.nodes.filter((n) => n.syllabus?.length);
  const beyond = os.nodes.filter((n) => !n.syllabus);
  assert.ok(gate.length >= 25 && beyond.length >= 5, `${gate.length} GATE, ${beyond.length} beyond`);
  // Beyond-syllabus nodes carry no GATE PYQ pool.
  for (const n of beyond) assert.ok(!n.pyqTopics && !n.pyqs, `${n.id} is beyond GATE but has PYQs`);
});
