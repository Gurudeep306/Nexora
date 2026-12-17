/*
  Nexora Ink 3.8 (docs/redesign/02-shell.md §6): ⌘K ranking. Exact and
  prefix beat fuzzy; aliases and spoken phrases (Hinglish too) find actions;
  "g <key>" puts its place first; rare actions only when typed; at most 8
  rows, a "More" count for the rest, and the best group first.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const rankMod = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'components', 'shell', 'palette', 'rank.ts')).href);

test('text match: exact > prefix > word start > inside > fuzzy; fuzzy only for names', async () => {
  const { textScore } = await rankMod();
  const s = (t, q) => textScore(t, q);
  assert.ok(s('Saved', 'saved') > s('Saved items', 'saved'));
  assert.ok(s('Saved items', 'saved') > s('My saved items', 'saved'));
  assert.ok(s('My saved items', 'saved') > s('Unsaved', 'saved'));
  assert.ok(s('Unsaved', 'saved') > s('Settings', 'sttgs'));
  assert.ok(s('Settings', 'sttgs') > 0, 'letters in order');
  assert.equal(textScore('Settings', 'sttgs', false), 0, 'no fuzzy for keywords');
  assert.equal(s('Courses', 'zzz'), 0);
  assert.ok(s('Lower bound search', 'search lower') > 0, 'words in any order');
});

test('aliases and spoken phrases find actions, with the alias shown', async () => {
  const { rank } = await rankMod();
  const items = [
    { id: 'home', source: 'place', label: 'Home', keywords: ['home', 'go home', 'ghar', 'home pe jao'] },
    { id: 'run', source: 'page-action', label: 'Run code', keywords: ['run', 'chalao', 'code chalao'] },
    { id: 'theme', source: 'action', label: 'Theme', keywords: ['light', 'dark'] },
  ];
  assert.equal(rank(items, 'ghar')[0].item.id, 'home');
  assert.equal(rank(items, 'ghar')[0].alias, 'ghar');
  assert.equal(rank(items, 'chalao')[0].item.id, 'run');
  assert.equal(rank(items, 'dark')[0].item.id, 'theme');
});

test('Hinglish and English commands from the voice test set rank their own action first among all global actions', async () => {
  const { rank, promote } = await rankMod();
  const { matchCommand } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'voice', 'actions', 'match.ts')).href);
  const { GLOBAL_SPECS } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'voice', 'actions', 'globalSpecs.ts')).href);
  const set = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'voice', 'tests', 'commands.json'), 'utf8'));
  // The palette indexes each action by its own spoken phrases (slot-free ones, as Palette.tsx does).
  const items = GLOBAL_SPECS.filter((a) => !Object.keys(a.args ?? {}).length).map((a) => ({
    id: a.id,
    source: 'action',
    label: a.id,
    keywords: [...a.say.en, ...(a.say.hi ?? [])].filter((p) => !p.includes('{')),
  }));
  const ids = new Set(items.map((i) => i.id));
  const cases = set.cases.filter((c) => c.expect && ids.has(c.expect) && !c.args);
  assert.ok(cases.length >= 10, `enough cases (${cases.length})`);
  // As Palette.tsx does: rank by text, then the voice matcher's command (never an irreversible one) goes first.
  const specs = GLOBAL_SPECS.filter((a) => !Object.keys(a.args ?? {}).length && a.risk !== 'irreversible');
  const top = (say) => {
    const best = matchCommand(say, specs).best;
    return promote(rank(items, say), items, best && !Object.keys(best.args ?? {}).length ? best.id : null)[0];
  };
  const misses = cases.filter((c) => top(c.say)?.item.id !== c.expect).map((c) => `${c.say} → ${top(c.say)?.item.id ?? 'nothing'} (want ${c.expect})`);
  // The palette is a typed search, not the voice matcher: allow a small share of misses, never a wrong irreversible action.
  assert.ok(misses.length / cases.length <= 0.1, `${misses.length}/${cases.length} missed:\n${misses.join('\n')}`);
  for (const c of cases) {
    if (top(c.say)?.item.id === 'auth.logout') assert.equal(c.expect, 'auth.logout', `"${c.say}" must not reach sign out`);
  }
});

test('"g r" puts its place first; rare actions only when typed', async () => {
  const { rank } = await rankMod();
  const items = [
    { id: 'review', source: 'place', label: 'Review queue', go: 'r' },
    { id: 'reports', source: 'place', label: 'Report', go: 'x' },
    { id: 'signout', source: 'action', label: 'Sign out', typedOnly: true },
  ];
  assert.equal(rank(items, 'g r')[0].item.id, 'review');
  assert.ok(!rank(items, '').some((r) => r.item.id === 'signout'), 'not on the empty palette');
  assert.equal(rank(items, 'sign')[0].item.id, 'signout');
});

test('at most 8 rows, 5 per group, More counts the rest, best group first', async () => {
  const { capRows, ROW_CAP } = await rankMod();
  const rows = (n, base) => Array.from({ length: n }, (_, i) => ({ item: { id: `${base}${i}`, source: 'lesson', label: `${base}${i}` }, score: base === 'b' ? 5 - i * 0.1 : 2 - i * 0.1 }));
  const out = capRows([
    { title: 'A', rows: rows(9, 'a') },
    { title: 'B', rows: rows(4, 'b') },
  ]);
  const shown = out.reduce((n, g) => n + g.rows.length, 0);
  assert.equal(shown, ROW_CAP);
  assert.equal(out[0].title, 'B', 'the group with the best row comes first');
  assert.equal(out.find((g) => g.title === 'A').more, 9 - out.find((g) => g.title === 'A').rows.length);
  assert.ok(out.every((g) => g.rows.length <= 5));
});

test('frecency favours recent visits and is capped', async () => {
  const { frecency } = await rankMod();
  const now = Date.UTC(2026, 11, 17);
  const day = 86_400_000;
  assert.ok(frecency([now - day], now) > frecency([now - 20 * day], now));
  assert.equal(frecency([now - 40 * day], now), 0);
  assert.ok(frecency(Array(500).fill(now), now) <= 0.5);
});
