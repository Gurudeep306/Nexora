// Dry run, the expression lens: a step's line with its values filled in and
// worked out (x = 8 + 12 → x = 20; if (a[j] > a[j+1]) → 5 > 1 → true), with
// each language's own division and remainder, and no result where it cannot
// be worked out honestly (a call, a method). Runs the client's TypeScript.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

let L;
test.before(async () => {
  L = await import(path.join(__dirname, '..', 'client', 'src', 'components', 'solve', 'dryrun', 'lens.ts'));
});

const env = (vars) => (name) => vars[name];
const lens = (line, lang, before = {}, after = before) => L.lensFor({ line, lang, before: env(before), after: env(after) });

test('a declaration works out its right side', () => {
  assert.deepEqual(lens('  int x = 8 + 12;', 'cpp', {}, { x: 20 }).parts, ['x = 8 + 12', 'x = 20']);
  assert.deepEqual(lens('x = a + b', 'python', { a: 8, b: 12 }, { a: 8, b: 12, x: 20 }).parts, ['x = a + b', 'x = 8 + 12', 'x = 20']);
});

test('conditions read the cells they compare', () => {
  // A one-line if with its body: the lens shows the test.
  assert.deepEqual(lens('      if(a[j]>a[j+1]) swap(a[j],a[j+1]);', 'cpp', { a: [5, 1, 4], j: 0 }).parts, ['a[j]>a[j+1]', '5>1', 'true']);
  assert.deepEqual(lens('if x > 2: y += 1', 'python', { x: 3 }).parts, ['x > 2', '3 > 2', 'True']);
  const c = lens('if (a[j] > a[j+1]) {', 'cpp', { a: [5, 1, 4], j: 0 });
  assert.deepEqual(c.parts, ['a[j] > a[j+1]', '5 > 1', 'true']);
  assert.equal(c.kind, 'cond');
  assert.deepEqual(lens('while lo <= hi:', 'python', { lo: 3, hi: 2 }).parts, ['lo <= hi', '3 <= 2', 'False']);
  assert.deepEqual(lens('} else if (x % 2 == 0) {', 'java', { x: 7 }).parts, ['x % 2 == 0', '7 % 2 == 0', 'false']);
});

test('a for header tests its condition with the updated values', () => {
  assert.deepEqual(lens('for(int j=0;j+1<n-i;j++)', 'cpp', { j: 0, n: 5, i: 0 }, { j: 1, n: 5, i: 0 }).parts, ['j+1<n-i', '1+1<5-0', 'true']);
});

test('compound assignment shows the old value', () => {
  assert.deepEqual(lens('total += a[i] * 2;', 'cpp', { total: 10, a: [1, 2], i: 1 }, { total: 14 }).parts, ['total += a[i] * 2', 'total = 10 + (2 * 2)', 'total = 14']);
  assert.deepEqual(lens('i++;', 'cpp', { i: 3 }, { i: 4 }).parts, ['i++', 'i = 3 + 1', 'i = 4']);
});

test("each language's division and remainder", () => {
  assert.equal(L.evaluate('7 / 2', 'cpp'), 3);
  assert.equal(L.evaluate('-7 / 2', 'java'), -3);
  assert.equal(L.evaluate('7 / 2', 'python'), 3.5);
  assert.equal(L.evaluate('-7 // 2', 'python'), -4);
  assert.equal(L.evaluate('-7 % 3', 'python'), 2);
  assert.equal(L.evaluate('-7 % 3', 'cpp'), -1);
  assert.equal(L.evaluate('7 / 2', 'js'), 3.5);
  assert.equal(L.evaluate('2 ** 10', 'python'), 1024);
  assert.equal(L.evaluate('1 << 4', 'cpp'), 16);
  assert.equal(L.evaluate('max(3, 9, 4) - min(2, 1)', 'python'), 8);
  assert.equal(L.evaluate('not (1 < 2) or 3 == 3', 'python'), true);
});

test('2-D cells, negative Python indexes and text', () => {
  assert.deepEqual(lens('best = g[r][c] + 1', 'python', { g: [[1, 2], [3, 4]], r: 1, c: 0 }, { best: 4 }).parts, ['best = g[r][c] + 1', 'best = 3 + 1', 'best = 4']);
  assert.deepEqual(lens('last = a[-1]', 'python', { a: [4, 9] }, { last: 9 }).parts, ['last = a[-1]', 'last = 9']);
  assert.deepEqual(lens('if s == "abc":', 'python', { s: 'abc' }).parts, ['s == "abc"', '"abc" == "abc"', 'True']);
});

test('calls are never worked out; the stored value is shown instead', () => {
  assert.deepEqual(lens('x = len(a) + k', 'python', { a: [1, 2], k: 1 }, { x: 3 }).parts, ['x = len(a) + k', 'x = len(a) + 1', 'x = 3']);
  assert.equal(L.evaluate('foo(2)', 'cpp'), undefined);
});

test('lines that are not one assignment, condition or return have no lens', () => {
  assert.equal(lens('cin >> n;', 'cpp'), null);
  assert.equal(lens('print(*a)', 'python'), null);
  assert.equal(lens('int n; cin>>n;', 'cpp'), null);
  assert.equal(lens('for x in range(n):', 'python'), null);
});

test('returns', () => {
  assert.deepEqual(lens('return n * fact(n - 1);', 'cpp', { n: 4 }).parts, ['return n * fact(n - 1)', 'return 4 * fact(4 - 1)']);
  assert.deepEqual(lens('return a + b', 'python', { a: 2, b: 3 }).parts, ['return a + b', 'return 2 + 3', 'return 5']);
});

test('maps and dicts are read by key', () => {
  const dict = (o) => ({ dict: true, get: (k) => o[k] });
  assert.deepEqual(lens('freq[c]++;', 'cpp', { freq: dict({ a: 1 }), c: 'a' }, { freq: dict({ a: 2 }), c: 'a' }).parts, ['freq[c]++', "freq['a'] = 1 + 1", "freq['a'] = 2"]);
  assert.deepEqual(lens('freq[c] += 1', 'python', { freq: dict({ a: 1 }), c: 'a' }, { freq: dict({ a: 2 }) }).parts, ['freq[c] += 1', 'freq["a"] = 1 + 1', 'freq["a"] = 2']);
  assert.deepEqual(lens('if seen[x]:', 'python', { seen: dict({ 4: true }), x: 4 }).parts, ['seen[x]', 'True', 'True'].slice(0, 2));
});
