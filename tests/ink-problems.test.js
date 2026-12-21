// Nexora Ink: Problems and problem sets (docs/redesign/04-practice-gate.md §2.1, §2.2).
// The pure rules behind the pages: filters in the address, the chips, the
// difficulty bars, source ids, the progress line, set sections and "Continue".
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const CLIENT = path.join(__dirname, '..', 'client', 'src');
const load = () => import(pathToFileURL(path.join(CLIENT, 'pages', 'problems', 'problemsLogic.ts')).href);

test('filters round-trip through the address, defaults left out', async () => {
  const L = await load();
  const f = L.fromParams(new URLSearchParams('q=graphs&min=1600&max=1200&status=solved&platform=codeforces&topic=dp,graphs,dp&sort=title&dir=desc'));
  assert.deepEqual(f, { q: 'graphs', min: 1200, max: 1600, status: 'solved', platform: 'codeforces', topics: ['dp', 'graphs'], sort: 'title', dir: 'desc' });
  assert.deepEqual(L.fromParams(L.toParams(f)), f);
  // Unknown values fall back; ratings snap to hundreds inside 800–3500.
  const d = L.fromParams(new URLSearchParams('status=bogus&sort=nope&min=99999&max=abc'));
  assert.equal(d.status, '');
  assert.equal(d.sort, 'rating');
  assert.equal(d.min, 3500);
  assert.equal(d.max, null);
  assert.equal(L.toParams(L.fromParams(new URLSearchParams())).toString(), '');
  // Other parameters (a tab, ?ink=1) survive.
  assert.equal(L.toParams({ ...f, q: '' }, new URLSearchParams('ink=1')).get('ink'), '1');
});

test('the API query carries the filters and the page', async () => {
  const L = await load();
  const f = L.fromParams(new URLSearchParams('min=1200&topic=dp&status=attempted'));
  assert.deepEqual(L.apiQuery(f, 100, 100), { search: undefined, minRating: 1200, maxRating: undefined, status: 'attempted', platform: undefined, topic: 'dp', sort: 'rating', order: 'asc', limit: 100, offset: 100 });
});

test('chips name each filter; removing one keeps the rest', async () => {
  const L = await load();
  const f = L.fromParams(new URLSearchParams('min=1200&max=1600&status=unsolved&platform=leetcode&topic=dp,graphs'));
  const names = { platform: (id) => ({ leetcode: 'LeetCode' })[id] ?? id, topic: (id) => ({ dp: 'Dynamic programming', graphs: 'Graphs' })[id] ?? id };
  const t = L.tokens(f, names);
  assert.deepEqual(t.map((x) => x.label), ['Difficulty 1200–1600', 'Not tried', 'LeetCode', 'Dynamic programming', 'Graphs']);
  const g = L.withoutToken(f, 'topic:dp');
  assert.deepEqual(g.topics, ['graphs']);
  assert.equal(L.withoutToken(f, 'difficulty').min, null);
  assert.equal(L.hasFilters(L.clearFilters(f)), false);
  assert.equal(L.ratingRange(1900, null), '1900+');
  assert.equal(L.ratingRange(null, 1100), 'up to 1100');
  // No results: the line names the filters, and a broader difficulty is offered.
  assert.equal(L.noMatchLine(L.fromParams(new URLSearchParams('min=2400&topic=graphs')), L.tokens(L.fromParams(new URLSearchParams('min=2400&topic=graphs')), names)), 'No problems match 2400+ · Graphs');
  assert.equal(L.broader(L.fromParams(new URLSearchParams('min=2400'))).min, 2000);
  assert.equal(L.broader(L.fromParams(new URLSearchParams('min=1200&max=1600'))).max, null);
  assert.equal(L.broader(L.fromParams(new URLSearchParams(''))), null);
});

test('difficulty is one number and three ink bars (D27)', async () => {
  const L = await load();
  assert.deepEqual([0, 800, 1199, 1200, 1899, 1900, 3500].map(L.difficultyBars), [0, 1, 1, 2, 2, 3, 3]);
  assert.equal(L.difficultyWord(1400), 'medium');
  assert.equal(L.difficultyWord(null), 'unrated');
  // No colour in the meter's CSS: ink and the hairline only.
  const css = fs.readFileSync(path.join(CLIENT, 'components', 'ink', 'practice.css'), 'utf8');
  const bars = css.split('\n').filter((l) => l.includes('ipr-diff-bars'));
  for (const l of bars) assert.doesNotMatch(l, /--(ok|warn|err|link)\b|#[0-9a-f]{3,6}\b/i, l);
});

test('source ids, statuses, counts and the progress line', async () => {
  const L = await load();
  assert.equal(L.sourceId('codeforces', '1915C'), 'CF 1915C');
  assert.equal(L.sourceId('leetcode', 'LC42'), 'LC 42');
  assert.equal(L.sourceId('atcoder', 'abc301_d'), 'AC abc301_d');
  assert.equal(L.sourceId('somejudge', 'x1'), 'somejudge x1');
  assert.deepEqual(['solved', 'examples', 'attempted', 'unsolved', undefined].map(L.statusOf), ['solved', 'seen', 'tried', 'none', 'none']);
  assert.equal(L.countLine(124, 5210, true), '124 of 5,210 problems');
  assert.equal(L.countLine(5210, 5210, false), '5,210 problems');
  assert.equal(L.countLine(1, null, true), '1 problem');
  assert.deepEqual(L.progressParts({ total: 1254, solved: 38, attempted: 12 }).map((p) => p.label), ['38 solved', '12 tried', '1,204 to go']);
  assert.deepEqual(L.progressParts({ total: 100, solved: 0, attempted: 0 }), []);
});

test('sets: sections in order, Continue, progress and the company index', async () => {
  const L = await load();
  const items = [
    { position: 2, section: 'Arrays', problem: { id: 3, title: 'C', platform: 'leetcode', rating: 900 }, status: 'unsolved' },
    { position: 0, section: 'Arrays', problem: { id: 1, title: 'A', platform: 'leetcode', rating: 900 }, status: 'solved' },
    { position: 1, section: 'Arrays', link: { title: 'B', url: 'https://leetcode.com/problems/b/' } },
    { position: 3, section: 'Graphs', problem: { id: 4, title: 'D', platform: 'codeforces', rating: 1500 }, status: 'attempted' },
  ];
  const s = L.sections(items);
  assert.deepEqual(s.map((x) => [x.name, x.items.map((i) => i.position), x.solved, x.hosted]), [['Arrays', [0, 1, 2], 1, 2], ['Graphs', [3], 0, 1]]);
  assert.equal(L.nextUnsolved(items).problem.id, 3);
  assert.equal(L.nextUnsolved(items.map((i) => ({ ...i, status: 'solved' }))), null);
  assert.equal(L.allExternal([{ position: 0, section: '', link: { title: 'x', url: 'u' } }]), true);
  assert.equal(L.allExternal(items), false);
  assert.deepEqual(L.setProgress(12, 150), { text: '12 / 150', share: 0.08 });
  assert.deepEqual(L.setProgress(5, 0), { text: '0 / 0', share: 0 });
  const az = L.byLetter([{ title: 'Zoho' }, { title: 'amazon' }, { title: 'Adobe' }, { title: '3M' }]);
  assert.deepEqual(az.map((g) => [g.letter, g.items.map((i) => i.title)]), [['A', ['Adobe', 'amazon']], ['Z', ['Zoho']], ['#', ['3M']]]);
  assert.equal(L.setTab('company'), 'company');
  assert.equal(L.setTab('bogus'), 'series');
});

test('the Ink pages are their own chunks behind useInk()', () => {
  for (const [page, ink] of [['ProblemsPage', 'ProblemsInk'], ['ProblemSetsPage', 'ProblemSetsInk'], ['ProblemSetPage', 'ProblemSetInk']]) {
    const src = fs.readFileSync(path.join(CLIENT, 'pages', `${page}.tsx`), 'utf8');
    assert.match(src, new RegExp(`(?:lazy|pageLazy)\\(\\(\\) => import\\('\\./problems/${ink}'\\)[,)]`), page);
    // Problems has one look since lane P-B removed its old side; the sets pages still choose.
    if (page === 'ProblemsPage') assert.doesNotMatch(src, /useInk|ClassicProblems/, page);
    else assert.match(src, /useInk\(\)/, page);
  }
  // Every rule in the new CSS sits under the Ink switch.
  for (const f of [path.join(CLIENT, 'pages', 'problems', 'problems-ink.css'), path.join(CLIENT, 'components', 'ink', 'practice.css')]) {
    const css = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) {
      for (const sel of m[1].split(/,(?![^()]*\))/)) assert.match(sel.trim(), /^:root\[data-ui='ink'\]/, `${path.basename(f)}: ${sel.trim()}`);
    }
  }
});
