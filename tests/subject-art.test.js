/*
  The subject pictures (client/src/components/ink/subject-art/motifs.tsx,
  research in docs/redesign/polish/research/subject-art.md): every subject on
  Courses and every GATE subject has its own drawing, each family of subjects
  has its own hue, and the drawings keep the set's rules (shapes only: no
  letters, gradients, images or outside files).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const ART = path.join(ROOT, 'client', 'src', 'components', 'ink');
const motifsSrc = fs.readFileSync(path.join(ART, 'subject-art', 'motifs.tsx'), 'utf8');
const artSrc = fs.readFileSync(path.join(ART, 'SubjectArt.tsx'), 'utf8');
const tree = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'courses', '_tree.json'), 'utf8'));

/** The MOTIFS object's entries: key → the drawing's source text. */
function motifs() {
  const start = motifsSrc.indexOf('export const MOTIFS');
  const end = motifsSrc.indexOf('export const ALIASES');
  const body = motifsSrc.slice(start, end);
  const out = new Map();
  const re = /^ {2}('?)([a-z0-9-]+)\1: \(/gm;
  const hits = [...body.matchAll(re)];
  hits.forEach((m, i) => out.set(m[2], body.slice(m.index, i + 1 < hits.length ? hits[i + 1].index : body.length)));
  return out;
}

function aliases() {
  const block = motifsSrc.slice(motifsSrc.indexOf('export const ALIASES'));
  return Object.fromEntries([...block.matchAll(/^ {2}([a-z0-9-]+): '([a-z0-9-]+)'/gm)].map((m) => [m[1], m[2]]));
}

test('every subject on Courses has its own drawing', () => {
  const have = motifs();
  const missing = tree.subjects.map((s) => s.id).filter((id) => !have.has(id));
  assert.deepEqual(missing, [], `subjects without a drawing: ${missing.join(', ')}`);
});

test('every GATE subject has a drawing, its own or through an alias', () => {
  const have = motifs();
  const alias = aliases();
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'gate', 'questions.json'), 'utf8'));
  const list = Array.isArray(q) ? q : q.questions;
  const ids = [...new Set(list.map((x) => x.subject).filter(Boolean))];
  const missing = ids.filter((id) => !have.has(id) && !have.has(alias[id]));
  assert.deepEqual(missing, [], `GATE subjects without a drawing: ${missing.join(', ')}`);
  for (const [from, to] of Object.entries(alias)) assert.ok(have.has(to), `alias ${from} points at ${to}, which has no drawing`);
});

test('no two subjects share a drawing', () => {
  const seen = new Map();
  for (const [id, src] of motifs()) {
    const body = src.replace(/^.*?=> /s, '').replace(/\s+/g, ' ');
    assert.ok(!seen.has(body), `${id} draws the same picture as ${seen.get(body)}`);
    seen.set(body, id);
  }
});

test('the drawings are shapes only: no letters, gradients, images or outside files', () => {
  for (const [id, src] of motifs()) {
    assert.doesNotMatch(src, /<(text|tspan|image|foreignObject|linearGradient|radialGradient|filter|use)\b/, `${id} uses an element the set does not allow`);
    assert.doesNotMatch(src, /url\(|href=|#[0-9a-fA-F]{3,8}\b/, `${id} points at a file or uses a raw colour instead of its tones`);
  }
});

test('each family of subjects has its own hue', () => {
  const block = artSrc.slice(artSrc.indexOf('STREAM_HUES'), artSrc.indexOf('export function hueFor'));
  const hues = Object.fromEntries([...block.matchAll(/^ {2}'?([a-z-]+)'?: '([a-z]+)'/gm)].map((m) => [m[1], m[2]]));
  const streams = [...new Set(tree.subjects.map((s) => s.stream))];
  for (const s of streams) assert.ok(hues[s], `stream ${s} has no hue in STREAM_HUES`);
  const used = streams.map((s) => hues[s]);
  assert.equal(new Set(used).size, used.length, `two streams share a hue: ${JSON.stringify(hues)}`);
});
