import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Start here, lessons 6–9: the judge, the toolkit, loops and patterns, how to practise. */

/* ── 6. The judge runs your program on every test ──────────────────────── */

const JUDGE_TESTS: [number, number][] = [
  [2, 3],
  [-7, 10],
  [100000, 250000],
  [2000000000, 2000000000],
  [-1500000000, -1500000000],
]

const wrap32 = (x: number) => {
  const m = ((x % 2 ** 32) + 2 ** 32) % 2 ** 32
  return m >= 2 ** 31 ? m - 2 ** 32 : m
}

export const stJudge: Algorithm = {
  id: 'st-judge',
  title: 'How the judge checks a + b',
  blurb: 'Your program runs on every test; one wrong line and the verdict is Wrong Answer.',
  inputs: [{ name: 'type', label: 'Store the sum in (int or long)', type: 'string', default: 'int' }],
  random: () => ({ type: Math.random() < 0.5 ? 'int' : 'long' }),
  legend: { found: 'passed', removed: 'failed', active: 'running now' },
  code: {
    pseudo: `
for each test                         // @run
  run the program on the test input   // @run
  compare its output with expected    // @compare
  if different: verdict ← Wrong Answer, stop   // @wa
verdict ← Accepted                    // @ac`,
    cpp: `
// your program (int: 32 bits, overflows past 2,147,483,647)
int a, b; cin >> a >> b;              // @run
int s = a + b;                        // @run
cout << s << "\\n";                   // @compare
// the judge: a different line → Wrong Answer   // @wa
// every test matches → Accepted                // @ac`,
    java: `
// your program (int: 32 bits, overflows past 2,147,483,647)
int a = in.nextInt(), b = in.nextInt();   // @run
int s = a + b;                            // @run
System.out.println(s);                    // @compare
// the judge: a different line → Wrong Answer   // @wa
// every test matches → Accepted                // @ac`,
    python: `
# Python ints never overflow, so this passes every test
a, b = map(int, input().split())   # @run
s = a + b                          # @run
print(s)                           # @compare
# the judge: a different line → Wrong Answer   # @wa
# every test matches → Accepted                # @ac`,
    js: `
// JS numbers are exact up to 2^53, enough for these tests
const [a, b] = input.split(/\\s+/).map(Number);   // @run
const s = a + b;                                 // @run
console.log(s);                                  // @compare
// the judge: a different line → Wrong Answer   // @wa
// every test matches → Accepted                // @ac`,
    c: `
// your program (int: 32 bits, overflows past 2,147,483,647)
int a, b; scanf("%d %d", &a, &b);     // @run
int s = a + b;                        // @run
printf("%d\\n", s);                   // @compare
// the judge: a different line → Wrong Answer   // @wa
// every test matches → Accepted                // @ac`,
  },
  run: ({ type }) =>
    trace((t) => {
      const kind = String(type).trim().toLowerCase()
      if (kind !== 'int' && kind !== 'long') throw new Error('Type int or long.')
      // One row per test; a and b of the test running now are in the variables beside it.
      const rows: Scalar[][] = JUDGE_TESTS.map(([a, b]) => [a + b, '', ''])
      const G = t.grid('tests', rows, {
        label: `the judge's tests (sum stored in ${kind})`,
        rowLabels: JUDGE_TESTS.map((_, i) => `test ${i + 1}`),
        colLabels: ['expected', 'printed', 'verdict'],
      })
      for (let i = 0; i < JUDGE_TESTS.length; i++) {
        const [a, b] = JUDGE_TESTS[i]
        const got = kind === 'int' ? wrap32(a + b) : a + b
        G.clear().role(i, 1, 'active')
        t.step('run', `Run your program on test ${i + 1}: input "${a} ${b}".`, { test: i + 1, a, b })
        G.set(i, 1, got)
        G.clear().role(i, 0, 'compare').role(i, 1, 'compare')
        t.step('compare', `It prints ${got}; the expected answer is ${a + b}.`, { test: i + 1, a, b })
        if (got !== a + b) {
          G.set(i, 2, 'WA')
          G.clear().role(i, 1, 'removed')
          t.step('wa', `Different, so the verdict is Wrong Answer on test ${i + 1}. ${a} + ${b} does not fit in a 32-bit int, so it wrapped around.`, { test: i + 1, a, b })
          return
        }
        G.set(i, 2, 'ok')
        G.clear().role(i, 2, 'found')
      }
      t.step('ac', 'Every test matches: Accepted.', { test: JUDGE_TESTS.length })
    }),
}

/* ── 7. The toolkit: a dynamic array that grows, then a library sort ───── */

export const stPushSort: Algorithm = {
  id: 'st-push-sort',
  title: 'A list that grows, then one call sorts it',
  inputs: [{ name: 'arr', label: 'Values to add', type: 'array', default: '42 7 19 3 25 11', maxLen: 9, min: -999, max: 999 }],
  random: () => ({ arr: list(rarr(rint(4, 8), 1, 60)) }),
  legend: { new: 'just added' },
  code: {
    pseudo: `
v ← empty list             // @init
for each x: append x to v  // @push
sort v                     // @sort
print v                    // @done`,
    cpp: `
vector<int> v;                       // @init
for (int x : input) v.push_back(x);  // @push
sort(v.begin(), v.end());            // @sort
for (int x : v) cout << x << ' ';    // @done`,
    java: `
ArrayList<Integer> v = new ArrayList<>();  // @init
for (int x : input) v.add(x);              // @push
Collections.sort(v);                       // @sort
System.out.println(v);                     // @done`,
    python: `
v = []                     # @init
for x in data: v.append(x) # @push
v.sort()                   # @sort
print(*v)                  # @done`,
    js: `
const v = [];                       // @init
for (const x of input) v.push(x);   // @push
v.sort((p, q) => p - q);            // @sort
console.log(v.join(' '));           // @done`,
    c: `
int v[100], n = 0;                       // @init
for (int i = 0; i < m; i++) v[n++] = input[i];   // @push
qsort(v, n, sizeof(int), cmp);           // @sort
for (int i = 0; i < n; i++) printf("%d ", v[i]);   // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      let cap = 1
      const V = t.array('v', [], { label: 'v', capacity: cap })
      t.step('init', 'Start with an empty list. Behind the scenes it has room for 1.', { size: 0, capacity: cap })
      for (let i = 0; i < a.length; i++) {
        let grew = false
        if (V.length === cap) {
          cap *= 2
          V.capacity = cap
          grew = true
        }
        V.push(a[i])
        V.clear().role(i, 'new')
        t.step('push', grew ? `Full, so it doubles its room to ${cap}, then appends ${a[i]}.` : `Append ${a[i]} at the end.`, { size: V.length, capacity: cap })
      }
      const sorted = [...a].sort((x, y) => x - y)
      const ids = V.cells.map((c) => ({ ...c })).sort((x, y) => (x.v as number) - (y.v as number))
      V.cells = ids
      V.clear()
      for (let i = 0; i < sorted.length; i++) V.role(i, 'done')
      t.step('sort', 'One library call sorts it, in O(n log n) time.', { size: V.length, capacity: cap })
      t.print(sorted.join(' '))
      t.step('done', `Print it: ${sorted.join(' ')}.`, { size: V.length, capacity: cap })
    }),
}

/** A map from word to count: the hash map in every language. */
export const stWordCount: Algorithm = {
  id: 'st-word-count',
  title: 'Count words with a map',
  inputs: [{ name: 'text', label: 'Words', type: 'string', default: 'to be or not to be', hint: 'Up to 10 words' }],
  random: () => {
    const w = ['red', 'blue', 'red', 'green', 'blue', 'red', 'tea', 'tea']
    return { text: Array.from({ length: rint(5, 9) }, () => w[rint(0, w.length - 1)]).join(' ') }
  },
  legend: { new: 'new key', write: 'count went up' },
  code: {
    pseudo: `
count ← empty map              // @init
for each word w                // @read
  count[w] ← count[w] + 1      // @add
print each word and its count  // @done`,
    cpp: `
map<string, int> count;            // @init
string w;
while (cin >> w)                   // @read
    count[w]++;                    // @add
for (auto& [k, c] : count) cout << k << ' ' << c << '\\n';   // @done`,
    java: `
TreeMap<String, Integer> count = new TreeMap<>();   // @init
for (String w : words)                              // @read
    count.merge(w, 1, Integer::sum);                // @add
count.forEach((k, c) -> System.out.println(k + " " + c));   // @done`,
    python: `
count = {}                               # @init
for w in words:                          # @read
    count[w] = count.get(w, 0) + 1       # @add
for k in sorted(count): print(k, count[k])   # @done`,
    js: `
const count = new Map();                         // @init
for (const w of words)                           // @read
  count.set(w, (count.get(w) ?? 0) + 1);         // @add
[...count].sort().forEach(([k, c]) => console.log(k, c));   // @done`,
    c: `
// C has no built-in map: sort the words, then count runs of equal words
qsort(words, n, sizeof(char *), cmp);    // @init
for (int i = 0; i < n; ) {               // @read
    int j = i; while (j < n && !strcmp(words[i], words[j])) j++;   // @add
    printf("%s %d\\n", words[i], j - i); i = j;   // @done
}`,
  },
  run: ({ text }) =>
    trace((t) => {
      const words = String(text).trim().split(/\s+/).filter(Boolean)
      if (!words.length) throw new Error('Type a few words.')
      if (words.length > 10) throw new Error('At most 10 words keep the animation readable.')
      const W = t.array('w', words, { label: 'words' })
      const M = t.map('count', { label: 'count: word → times' })
      t.step('init', 'Start with an empty map.')
      for (let i = 0; i < words.length; i++) {
        const w = words[i]
        W.clear().role(i, 'active').ptr('w', i)
        M.clear()
        t.step('read', `Next word: "${w}". ${M.has(w) ? 'It is already a key.' : 'It is not a key yet.'}`)
        const isNew = !M.has(w)
        W.clear().role(i, 'compare').ptr('w', i)
        M.add(w, 1).mark(w, isNew ? 'new' : 'write')
        t.step('add', isNew ? `Add "${w}" with count 1.` : `"${w}" goes up to ${M.get(w)}.`)
      }
      W.clear().ptr('w', null)
      M.clear()
      const keys = M.entries.map((e) => String(e.k)).sort()
      for (const k of keys) t.print(`${k} ${M.get(k)}`)
      t.step('done', `${words.length} words, ${keys.length} different. Print them in sorted order.`)
    }),
}

/* ── 8. Loops and patterns ─────────────────────────────────────────────── */

export const stTriangle: Algorithm = {
  id: 'st-triangle',
  title: 'A star triangle: row i prints i stars',
  inputs: [{ name: 'n', label: 'Rows n', type: 'number', default: '4', min: 1, max: 7 }],
  random: () => ({ n: String(rint(3, 6)) }),
  legend: { new: 'just printed' },
  code: {
    pseudo: `
for i ← 1 to n                 // @row
  for j ← 1 to i               // @star
    print "*"                  // @star
  print a line break           // @newline`,
    cpp: `
for (int i = 1; i <= n; i++) {          // @row
    for (int j = 1; j <= i; j++)        // @star
        cout << '*';                    // @star
    cout << '\\n';                      // @newline
}`,
    java: `
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= n; i++) {          // @row
    for (int j = 1; j <= i; j++)        // @star
        sb.append('*');                 // @star
    sb.append('\\n');                   // @newline
}`,
    python: `
for i in range(1, n + 1):      # @row
    for j in range(i):         # @star
        print('*', end='')     # @star
    print()                    # @newline`,
    js: `
const out = [];
for (let i = 1; i <= n; i++) {          // @row
  let line = '';
  for (let j = 1; j <= i; j++)          // @star
    line += '*';                        // @star
  out.push(line);                       // @newline
}`,
    c: `
for (int i = 1; i <= n; i++) {          // @row
    for (int j = 1; j <= i; j++)        // @star
        putchar('*');                   // @star
    putchar('\\n');                     // @newline
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = n as number
      const G = t.grid('screen', Array.from({ length: N }, () => Array(N).fill('')), { label: 'the screen', rowLabels: Array.from({ length: N }, (_, i) => `i=${i + 1}`) })
      for (let i = 1; i <= N; i++) {
        G.clear()
        t.step('row', `Row i = ${i}: the inner loop will print ${i} star${i > 1 ? 's' : ''}.`, { i })
        for (let j = 1; j <= i; j++) {
          G.set(i - 1, j - 1, '*')
          G.clear().role(i - 1, j - 1, 'new')
          t.step('star', `j = ${j}: print one star.`, { i, j })
        }
        G.clear()
        t.print('*'.repeat(i))
        t.step('newline', `j would be ${i + 1} > ${i}, so the row ends: print a line break.`, { i })
      }
    }),
}

export const stPyramid: Algorithm = {
  id: 'st-pyramid',
  title: 'A pyramid: n − i spaces, then 2i − 1 stars',
  inputs: [{ name: 'n', label: 'Rows n', type: 'number', default: '4', min: 1, max: 6 }],
  random: () => ({ n: String(rint(3, 5)) }),
  legend: { dim: 'space' },
  code: {
    pseudo: `
for i ← 1 to n                       // @row
  print (n − i) spaces               // @space
  print (2i − 1) stars               // @star
  print a line break                 // @newline`,
    cpp: `
for (int i = 1; i <= n; i++) {                       // @row
    cout << string(n - i, ' ');                      // @space
    cout << string(2 * i - 1, '*');                  // @star
    cout << '\\n';                                   // @newline
}`,
    java: `
for (int i = 1; i <= n; i++) {                       // @row
    sb.append(" ".repeat(n - i));                    // @space
    sb.append("*".repeat(2 * i - 1));                // @star
    sb.append('\\n');                                // @newline
}`,
    python: `
for i in range(1, n + 1):          # @row
    line = ' ' * (n - i)           # @space
    line += '*' * (2 * i - 1)      # @star
    print(line)                    # @newline`,
    js: `
for (let i = 1; i <= n; i++) {                       // @row
  let line = ' '.repeat(n - i);                      // @space
  line += '*'.repeat(2 * i - 1);                     // @star
  out.push(line);                                    // @newline
}`,
    c: `
for (int i = 1; i <= n; i++) {                       // @row
    for (int s = 0; s < n - i; s++) putchar(' ');    // @space
    for (int k = 0; k < 2 * i - 1; k++) putchar('*');   // @star
    putchar('\\n');                                  // @newline
}`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = n as number
      const W = 2 * N - 1
      const G = t.grid('screen', Array.from({ length: N }, () => Array(W).fill('')), { label: 'the screen', rowLabels: Array.from({ length: N }, (_, i) => `i=${i + 1}`) })
      for (let i = 1; i <= N; i++) {
        G.clear()
        t.step('row', `Row ${i}: ${N - i} space${N - i === 1 ? '' : 's'}, then ${2 * i - 1} star${i > 1 ? 's' : ''}.`, { i, spaces: N - i, stars: 2 * i - 1 })
        for (let c = 0; c < N - i; c++) {
          G.set(i - 1, c, '·')
          G.role(i - 1, c, 'dim')
        }
        if (N - i > 0) t.step('space', `${N - i} spaces push the stars to the middle.`, { i, spaces: N - i, stars: 2 * i - 1 })
        for (let c = N - i; c < N - i + 2 * i - 1; c++) {
          G.set(i - 1, c, '*')
        }
        t.step('star', `${2 * i - 1} stars: row ${i} is ${2 * i - 1} wide, 2 more than the row above.`, { i, spaces: N - i, stars: 2 * i - 1 })
        t.print(' '.repeat(N - i) + '*'.repeat(2 * i - 1))
        t.step('newline', 'Line break; the next row starts.', { i, spaces: N - i, stars: 2 * i - 1 })
      }
    }),
}

/* ── 9. How to practise: brute force first, then improve ───────────────── */

const PAIRS_IN = [
  { name: 'arr', label: 'Numbers', type: 'array' as const, default: '1 5 7 3 4 6 2', maxLen: 9, min: -99, max: 99 },
  { name: 'k', label: 'Target sum k', type: 'number' as const, default: '10', min: -200, max: 200 },
]

export const stPairsBrute: Algorithm = {
  id: 'st-pairs-brute',
  title: 'Brute force: try every pair',
  inputs: PAIRS_IN,
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 9)), k: String(rint(6, 12)) }),
  legend: { compare: 'pair being tried', found: 'adds up to k' },
  code: {
    pseudo: `
count ← 0                              // @init
for i ← 0 to n−1                       // @pair
  for j ← i+1 to n−1                   // @pair
    if a[i] + a[j] = k: count += 1     // @hit
print count                            // @done`,
    cpp: `
long long count = 0;                         // @init
for (int i = 0; i < n; i++)                  // @pair
    for (int j = i + 1; j < n; j++)          // @pair
        if (a[i] + a[j] == k) count++;       // @hit
cout << count;                               // @done`,
    java: `
long count = 0;                              // @init
for (int i = 0; i < n; i++)                  // @pair
    for (int j = i + 1; j < n; j++)          // @pair
        if (a[i] + a[j] == k) count++;       // @hit
System.out.println(count);                   // @done`,
    python: `
count = 0                                  # @init
for i in range(n):                         # @pair
    for j in range(i + 1, n):              # @pair
        if a[i] + a[j] == k: count += 1    # @hit
print(count)                               # @done`,
    js: `
let count = 0;                               // @init
for (let i = 0; i < n; i++)                  // @pair
  for (let j = i + 1; j < n; j++)            // @pair
    if (a[i] + a[j] === k) count++;          // @hit
console.log(count);                          // @done`,
    c: `
long long count = 0;                         // @init
for (int i = 0; i < n; i++)                  // @pair
    for (int j = i + 1; j < n; j++)          // @pair
        if (a[i] + a[j] == k) count++;       // @hit
printf("%lld\\n", count);                    // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = arr as number[]
      const K = k as number
      const A = t.array('a', a, { label: 'a' })
      const M = t.meter('work', 'pairs tried')
      let count = 0
      t.step('init', `Try every pair i < j and count those that add up to ${K}.`, { count })
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++) {
          M.add(1)
          A.clear().role(i, 'compare').role(j, 'compare').ptr('i', i).ptr('j', j)
          if (a[i] + a[j] === K) {
            count++
            A.role(i, 'found').role(j, 'found')
            t.step('hit', `${a[i]} + ${a[j]} = ${K}: count is now ${count}.`, { i, j, count })
          } else t.step('pair', `${a[i]} + ${a[j]} = ${a[i] + a[j]}, not ${K}.`, { i, j, count })
        }
      A.clear().ptr('i', null).ptr('j', null)
      t.step('done', `${count} pair${count === 1 ? '' : 's'}, after trying all ${M.value} = n(n−1)/2 pairs. For n = 200,000 that is 20 billion.`, { count })
    }),
}

export const stPairsFast: Algorithm = {
  id: 'st-pairs-fast',
  title: 'Better: sort, then walk two pointers inward',
  inputs: PAIRS_IN,
  random: () => ({ arr: list(rarr(rint(5, 8), 1, 9)), k: String(rint(6, 12)) }),
  legend: { compare: 'the two ends', found: 'adds up to k', dim: 'ruled out' },
  code: {
    pseudo: `
sort a; l ← 0; r ← n−1; count ← 0      // @init
while l < r
  if a[l] + a[r] < k: l ← l + 1        // @left
  else if a[l] + a[r] > k: r ← r − 1   // @right
  else: count the equal pairs, move both   // @hit
print count                            // @done`,
    cpp: `
sort(a.begin(), a.end()); int l = 0, r = n - 1;   // @init
while (l < r) {
    long long s = a[l] + a[r];
    if (s < k) l++;                               // @left
    else if (s > k) r--;                          // @right
    else { /* count runs of equal values */ }     // @hit
}
cout << count;                                    // @done`,
    java: `
Arrays.sort(a); int l = 0, r = n - 1;             // @init
while (l < r) {
    long s = a[l] + a[r];
    if (s < k) l++;                               // @left
    else if (s > k) r--;                          // @right
    else { /* count runs of equal values */ }     // @hit
}
System.out.println(count);                        // @done`,
    python: `
a.sort(); l, r = 0, n - 1                  # @init
while l < r:
    s = a[l] + a[r]
    if s < k: l += 1                       # @left
    elif s > k: r -= 1                     # @right
    else: ...  # count runs of equal values   # @hit
print(count)                               # @done`,
    js: `
a.sort((p, q) => p - q); let l = 0, r = n - 1;   // @init
while (l < r) {
  const s = a[l] + a[r];
  if (s < k) l++;                                 // @left
  else if (s > k) r--;                            // @right
  else { /* count runs of equal values */ }       // @hit
}
console.log(count);                               // @done`,
    c: `
qsort(a, n, sizeof(int), cmp); int l = 0, r = n - 1;   // @init
while (l < r) {
    long long s = (long long)a[l] + a[r];
    if (s < k) l++;                                    // @left
    else if (s > k) r--;                               // @right
    else { /* count runs of equal values */ }          // @hit
}
printf("%lld\\n", count);                              // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = [...(arr as number[])].sort((x, y) => x - y)
      const K = k as number
      const A = t.array('a', a, { label: 'a, sorted' })
      const M = t.meter('work', 'steps taken')
      let l = 0
      let r = a.length - 1
      let count = 0
      const look = () => {
        A.clear().role(l, 'compare').role(r, 'compare').ptr('l', l).ptr('r', r)
        for (let x = 0; x < l; x++) A.role(x, 'dim')
        for (let x = r + 1; x < a.length; x++) A.role(x, 'dim')
      }
      if (a.length > 1) look()
      t.step('init', `Sorted: ${a.join(' ')}. l starts at the smallest, r at the largest.`, { l, r, count })
      while (l < r) {
        M.add(1)
        const s = a[l] + a[r]
        look()
        if (s < K) {
          t.step('left', `${a[l]} + ${a[r]} = ${s} < ${K}. Even the largest partner is too small for ${a[l]}, so drop it: l moves right.`, { l, r, count })
          l++
        } else if (s > K) {
          t.step('right', `${a[l]} + ${a[r]} = ${s} > ${K}. Even the smallest partner is too big for ${a[r]}, so drop it: r moves left.`, { l, r, count })
          r--
        } else if (a[l] === a[r]) {
          const m = r - l + 1
          count += (m * (m - 1)) / 2
          for (let x = l; x <= r; x++) A.role(x, 'found')
          t.step('hit', `Every value from l to r is ${a[l]}: that is ${m} equal values, ${(m * (m - 1)) / 2} pairs. count = ${count}.`, { l, r, count })
          break
        } else {
          let cl = 1
          let cr = 1
          while (l + cl < r && a[l + cl] === a[l]) cl++
          while (r - cr > l + cl - 1 && a[r - cr] === a[r]) cr++
          count += cl * cr
          for (let x = l; x < l + cl; x++) A.role(x, 'found')
          for (let x = r - cr + 1; x <= r; x++) A.role(x, 'found')
          t.step('hit', `${a[l]} + ${a[r]} = ${K}: ${cl} × ${cr} pair${cl * cr === 1 ? '' : 's'}. count = ${count}. Move both inward.`, { l, r, count })
          l += cl
          r -= cr
        }
      }
      A.clear().ptr('l', null).ptr('r', null)
      t.step('done', `${count} pair${count === 1 ? '' : 's'} in ${M.value} steps after sorting: O(n log n) instead of O(n²).`, { count })
    }),
}

export const algorithms2 = [stJudge, stPushSort, stWordCount, stTriangle, stPyramid, stPairsBrute, stPairsFast]
