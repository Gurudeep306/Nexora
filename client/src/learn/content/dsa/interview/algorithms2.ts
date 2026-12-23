import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rint } from '../../../algorithms/util'
import { checkArray, clampInt } from './kit'

/*
 * Interview playbook, part 2: recognising the pattern, talking through a
 * solution, testing it, and sizing it against the constraints.
 */

/* ───────────── The pattern finder: a decision tree over the whole course ───────────── */

type Q = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'q8' | 'q9'
const QUESTIONS: Record<Q, { label: string; ask: string; yes: Q | string; no: Q | string }> = {
  q1: { label: 'sorted?', ask: 'Is the input sorted, or is there a yes/no answer that flips only once?', yes: 'Binary search', no: 'q2' },
  q2: { label: 'contiguous?', ask: 'Is it about a contiguous subarray or substring?', yes: 'q3', no: 'q4' },
  q3: { label: 'only grows?', ask: 'Does widening the window only ever make it worse (no negative values to undo it)?', yes: 'Window', no: 'q-prefix' },
  q4: { label: 'connected?', ask: 'Are things connected to things: a grid, a network, a list of dependencies?', yes: 'q5', no: 'q6' },
  q5: { label: 'fewest steps?', ask: 'Does it ask for the fewest steps or the shortest route?', yes: 'BFS', no: 'DFS' },
  q6: { label: 'choices?', ask: 'Is the answer built from choices (take or skip, place or not)?', yes: 'q7', no: 'q8' },
  q7: { label: 'list all?', ask: 'Must you list every solution, not just count or optimise?', yes: 'Backtrack', no: 'DP' },
  q8: { label: 'nearest bigger?', ask: 'Does each item need its nearest bigger or smaller neighbour, or a matching bracket?', yes: 'Mono stack', no: 'q9' },
  q9: { label: 'min/max often?', ask: 'Do you need the smallest or largest item again and again?', yes: 'Heap', no: 'Hash map' },
}
const LEAF_NAME: Record<string, string> = {
  'Binary search': 'binary search',
  Window: 'a sliding window',
  'q-prefix': 'prefix sums with a hash map',
  BFS: 'breadth-first search',
  DFS: 'depth-first search or union-find',
  Backtrack: 'backtracking',
  DP: 'dynamic programming',
  'Mono stack': 'a monotonic stack',
  Heap: 'a heap',
  'Hash map': 'counting with a hash map',
}
/** The ten problems the finder knows: each answer comes with its reason. */
const PROBLEMS: { name: string; answers: Partial<Record<Q, [boolean, string]>> }[] = [
  { name: 'find a value in a rotated sorted array', answers: { q1: [true, 'it is sorted, only rotated, so one half is always in order'] } },
  {
    name: 'longest substring with at most k distinct letters',
    answers: { q1: [false, 'letters are in any order'], q2: [true, 'a substring is contiguous'], q3: [true, 'adding letters can only add distinct ones'] },
  },
  {
    name: 'count subarrays with sum exactly k, values may be negative',
    answers: { q1: [false, 'values are in any order'], q2: [true, 'a subarray is contiguous'], q3: [false, 'a negative value can pull a big sum back down'] },
  },
  {
    name: 'fewest knight moves between two squares',
    answers: { q1: [false, 'nothing is sorted'], q2: [false, 'no subarray here'], q4: [true, 'squares are linked by knight moves'], q5: [true, 'it asks for the fewest moves'] },
  },
  {
    name: 'count the islands in a map of land and water',
    answers: { q1: [false, 'nothing is sorted'], q2: [false, 'no subarray here'], q4: [true, 'land cells touch land cells'], q5: [false, 'it counts groups, no distances'] },
  },
  {
    name: 'list every way to place n queens safely',
    answers: { q1: [false, 'nothing is sorted'], q2: [false, 'no subarray here'], q4: [false, 'no network'], q6: [true, 'each row is a choice of column'], q7: [true, 'it wants every board'] },
  },
  {
    name: 'fewest coins that make an amount',
    answers: { q1: [false, 'nothing is sorted'], q2: [false, 'no subarray here'], q4: [false, 'no network'], q6: [true, 'each coin is taken or not'], q7: [false, 'only the best count is asked'] },
  },
  {
    name: 'for each day, how many days until a warmer one',
    answers: { q1: [false, 'temperatures go up and down'], q2: [false, 'one answer per day, not a range'], q4: [false, 'no network'], q6: [false, 'nothing to choose'], q8: [true, 'it is the nearest bigger value to the right'] },
  },
  {
    name: 'the k points closest to the origin',
    answers: {
      q1: [false, 'points come in any order'], q2: [false, 'no subarray here'], q4: [false, 'no network'], q6: [false, 'nothing to choose'], q8: [false, 'no neighbours involved'],
      q9: [true, 'keep the k best, dropping the farthest again and again'],
    },
  },
  {
    name: 'do two words use exactly the same letters',
    answers: {
      q1: [false, 'letters are in any order'], q2: [false, 'whole words, not ranges'], q4: [false, 'no network'], q6: [false, 'nothing to choose'], q8: [false, 'no neighbours involved'],
      q9: [false, 'just compare letter counts'],
    },
  },
]

export const intPatternTree: Algorithm = {
  id: 'int-pattern-tree',
  title: 'The pattern finder',
  blurb: 'Nine yes/no questions lead from a problem to the technique that fits it.',
  legend: { compare: 'question being asked', active: 'path so far', found: 'the pattern' },
  inputs: [
    {
      name: 'problems', label: 'Problems (1–10)', type: 'array', default: '1 3 4 7 8', maxLen: 6,
      hint: '1 rotated search · 2 k distinct letters · 3 subarray sum k · 4 knight moves · 5 islands · 6 n queens · 7 fewest coins · 8 warmer day · 9 k closest · 10 same letters',
    },
  ],
  random: () => {
    const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort(() => Math.random() - 0.5)
    return { problems: list(all.slice(0, rint(3, 5))) }
  },
  code: {
    pseudo: `
function pattern(p)                                  // @card
  if p is sorted or monotone: return BINARY SEARCH   // @ask,leaf
  if p asks about a contiguous range                 // @ask
    if widening only makes it worse: return WINDOW   // @ask,leaf
    return PREFIX SUMS + MAP                         // @leaf
  if p connects things (grid, graph, dependencies)   // @ask
    if p asks for fewest steps: return BFS           // @ask,leaf
    return DFS / UNION-FIND                          // @leaf
  if p builds an answer from choices                 // @ask
    if p must list every solution: return BACKTRACK  // @ask,leaf
    return DP                                        // @leaf
  if p needs nearest bigger/smaller: return STACK    // @ask,leaf
  if p needs min/max repeatedly: return HEAP         // @ask,leaf
  return HASH MAP                                    // @leaf`,
    cpp: `
string pattern(const Problem& p) {                         // @card
    if (p.sortedOrMonotone) return "binary search";        // @ask,leaf
    if (p.contiguousRange) {                               // @ask
        if (p.wideningOnlyWorse) return "sliding window";  // @ask,leaf
        return "prefix sums + hash map";                   // @leaf
    }
    if (p.connected) {                                     // @ask
        if (p.fewestSteps) return "BFS";                   // @ask,leaf
        return "DFS / union-find";                         // @leaf
    }
    if (p.choices) {                                       // @ask
        if (p.listAll) return "backtracking";              // @ask,leaf
        return "dynamic programming";                      // @leaf
    }
    if (p.nearestBigger) return "monotonic stack";         // @ask,leaf
    if (p.minMaxOften) return "heap";                      // @ask,leaf
    return "hash map";                                     // @leaf
}`,
    java: `
static String pattern(Problem p) {                         // @card
    if (p.sortedOrMonotone) return "binary search";        // @ask,leaf
    if (p.contiguousRange) {                               // @ask
        if (p.wideningOnlyWorse) return "sliding window";  // @ask,leaf
        return "prefix sums + hash map";                   // @leaf
    }
    if (p.connected) {                                     // @ask
        if (p.fewestSteps) return "BFS";                   // @ask,leaf
        return "DFS / union-find";                         // @leaf
    }
    if (p.choices) {                                       // @ask
        if (p.listAll) return "backtracking";              // @ask,leaf
        return "dynamic programming";                      // @leaf
    }
    if (p.nearestBigger) return "monotonic stack";         // @ask,leaf
    if (p.minMaxOften) return "heap";                      // @ask,leaf
    return "hash map";                                     // @leaf
}`,
    python: `
def pattern(p):                                       # @card
    if p.sorted_or_monotone: return "binary search"   # @ask,leaf
    if p.contiguous_range:                            # @ask
        if p.widening_only_worse: return "sliding window"   # @ask,leaf
        return "prefix sums + hash map"               # @leaf
    if p.connected:                                   # @ask
        if p.fewest_steps: return "BFS"               # @ask,leaf
        return "DFS / union-find"                     # @leaf
    if p.choices:                                     # @ask
        if p.list_all: return "backtracking"          # @ask,leaf
        return "dynamic programming"                  # @leaf
    if p.nearest_bigger: return "monotonic stack"     # @ask,leaf
    if p.min_max_often: return "heap"                 # @ask,leaf
    return "hash map"                                 # @leaf`,
    js: `
function pattern(p) {                                      // @card
  if (p.sortedOrMonotone) return 'binary search';          // @ask,leaf
  if (p.contiguousRange) {                                 // @ask
    if (p.wideningOnlyWorse) return 'sliding window';      // @ask,leaf
    return 'prefix sums + hash map';                       // @leaf
  }
  if (p.connected) {                                       // @ask
    if (p.fewestSteps) return 'BFS';                       // @ask,leaf
    return 'DFS / union-find';                             // @leaf
  }
  if (p.choices) {                                         // @ask
    if (p.listAll) return 'backtracking';                  // @ask,leaf
    return 'dynamic programming';                          // @leaf
  }
  if (p.nearestBigger) return 'monotonic stack';           // @ask,leaf
  if (p.minMaxOften) return 'heap';                        // @ask,leaf
  return 'hash map';                                       // @leaf
}`,
    c: `
const char *pattern(const struct problem *p) {             // @card
    if (p->sorted_or_monotone) return "binary search";     // @ask,leaf
    if (p->contiguous_range) {                             // @ask
        if (p->widening_only_worse) return "sliding window";   // @ask,leaf
        return "prefix sums + hash map";                   // @leaf
    }
    if (p->connected) {                                    // @ask
        if (p->fewest_steps) return "BFS";                 // @ask,leaf
        return "DFS / union-find";                         // @leaf
    }
    if (p->choices) {                                      // @ask
        if (p->list_all) return "backtracking";            // @ask,leaf
        return "dynamic programming";                      // @leaf
    }
    if (p->nearest_bigger) return "monotonic stack";       // @ask,leaf
    if (p->min_max_often) return "heap";                   // @ask,leaf
    return "hash map";                                     // @leaf
}`,
  },
  run: ({ problems }) =>
    trace((t) => {
      const ps = checkArray(problems, 'Problems', 1, 6, 1, 10)
      const T = t.tree('finder', { binary: true, label: 'which technique?' })
      const ids: Record<string, string> = {}
      const build = (key: string): string => {
        const q = QUESTIONS[key as Q]
        if (!q) {
          const id = T.node(key === 'q-prefix' ? 'Prefix + map' : key)
          ids[key] = id
          return id
        }
        const id = T.node(q.label)
        ids[key] = id
        T.setChild(id, 0, build(q.yes), 'yes')
        T.setChild(id, 1, build(q.no), 'no')
        return id
      }
      T.setRoot(build('q1'))
      for (const num of ps) {
        const p = PROBLEMS[num - 1]
        T.clear()
        t.step('card', `Problem ${num}: ${p.name}. Start at the top and answer each question.`, { problem: num })
        let key: string = 'q1'
        while (QUESTIONS[key as Q]) {
          const q = QUESTIONS[key as Q]
          const [yes, why] = p.answers[key as Q] ?? [false, 'no']
          const next = yes ? q.yes : q.no
          T.role(ids[key], 'compare')
          T.edgeRole(ids[key], ids[next], 'active')
          t.step('ask', `${q.ask} ${yes ? 'Yes' : 'No'}: ${why}.`, { problem: num })
          T.role(ids[key], 'done') // answered: the path stays quiet, one node is lit at a time
          key = next
        }
        T.role(ids[key], 'found')
        t.print(`${num}. ${p.name} → ${LEAF_NAME[key]}`)
        t.step('leaf', `Problem ${num} lands on ${LEAF_NAME[key]}. That is the first idea to try, and to say out loud.`, { problem: num })
      }
    }),
}

/* ───────────── Talking while you code: the window, narrated ───────────── */

export const intNarratedWindow: Algorithm = {
  id: 'int-narrated-window',
  title: 'Longest stretch with no repeated letter, said out loud',
  blurb: 'Each frame is what you would say to the interviewer at that moment.',
  legend: { window: 'current window', active: 'new letter', compare: 'its earlier copy', found: 'best window' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: 'abcbdeafbc' }],
  random: () => ({ s: Array.from({ length: rint(7, 11) }, () => 'abcdef'[rint(0, 5)]).join('') }),
  code: {
    pseudo: `
function longestUnique(s)
  last ← empty map; left ← 0; best ← 0           // @init
  for right ← 0 to n − 1
    c ← s[right]
    if c in last and last[c] ≥ left              // @jump
      left ← last[c] + 1
    last[c] ← right                              // @see
    best ← max(best, right − left + 1)           // @best
  return best                                    // @done`,
    cpp: `
int longestUnique(const string& s) {
    unordered_map<char,int> last;
    int left = 0, best = 0;                                  // @init
    for (int right = 0; right < (int)s.size(); right++) {
        char c = s[right];
        auto it = last.find(c);
        if (it != last.end() && it->second >= left)          // @jump
            left = it->second + 1;
        last[c] = right;                                     // @see
        best = max(best, right - left + 1);                  // @best
    }
    return best;                                             // @done
}`,
    java: `
static int longestUnique(String s) {
    Map<Character,Integer> last = new HashMap<>();
    int left = 0, best = 0;                                  // @init
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        Integer at = last.get(c);
        if (at != null && at >= left)                        // @jump
            left = at + 1;
        last.put(c, right);                                  // @see
        best = Math.max(best, right - left + 1);             // @best
    }
    return best;                                             // @done
}`,
    python: `
def longest_unique(s):
    last, left, best = {}, 0, 0                   # @init
    for right, c in enumerate(s):
        if last.get(c, -1) >= left:               # @jump
            left = last[c] + 1
        last[c] = right                           # @see
        best = max(best, right - left + 1)        # @best
    return best                                   # @done`,
    js: `
function longestUnique(s) {
  const last = new Map();
  let left = 0, best = 0;                                    // @init
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (last.has(c) && last.get(c) >= left)                  // @jump
      left = last.get(c) + 1;
    last.set(c, right);                                      // @see
    best = Math.max(best, right - left + 1);                 // @best
  }
  return best;                                               // @done
}`,
    c: `
int longest_unique(const char *s) {
    int last[256], left = 0, best = 0;                       // @init
    for (int k = 0; k < 256; k++) last[k] = -1;
    for (int right = 0; s[right]; right++) {
        unsigned char c = (unsigned char)s[right];
        if (last[c] >= left)                                 // @jump
            left = last[c] + 1;
        last[c] = right;                                     // @see
        if (right - left + 1 > best) best = right - left + 1;   // @best
    }
    return best;                                             // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s ?? '').replace(/\s+/g, '')
      if (!str.length) throw new Error('Type at least one letter')
      if (str.length > 14) throw new Error('Keep the text to 14 letters or fewer here')
      const chars = [...str]
      const A = t.array('s', chars, { label: 's' })
      const last = t.map('last', { label: 'last seen: letter → index' })
      let left = 0
      let best = 0
      let bl = 0
      let br = -1
      t.step('init', 'Say: "I keep a window with no repeats. right walks forward; left only moves forward too, so it is one pass."', { left, best })
      for (let right = 0; right < chars.length; right++) {
        const c = chars[right]
        const paint = () => {
          A.clear().range([{ from: left, to: right, role: 'window', label: 'window' }, ...(br >= 0 ? [{ from: bl, to: br, role: 'found' as const, label: 'best' }] : [])])
          A.ptr('left', left).ptr('right', right).role(right, 'active')
        }
        last.clear()
        const at = last.has(c) ? (last.get(c) as number) : -1
        if (at >= left) {
          paint()
          A.role(at, 'compare')
          last.mark(c, 'found')
          t.step('jump', `Say: "'${c}' was last at ${at}, inside my window, so left jumps to ${at + 1}. Everything before that would repeat it."`, { left: at + 1, right, best })
          left = at + 1
        }
        last.set(c, right).mark(c, 'best') // map rows stay quiet: a lit row lights key and value
        paint()
        t.step('see', `Say: "Window is now ${left} to ${right}: '${chars.slice(left, right + 1).join('')}', length ${right - left + 1}."`, { left, right, best })
        if (right - left + 1 > best) {
          best = right - left + 1
          bl = left
          br = right
          paint()
          t.step('best', `Say: "That is the longest so far: ${best}."`, { left, right, best })
        }
      }
      A.clear().ptr('right', null).ptr('left', null).range([{ from: bl, to: br, role: 'found', label: 'best' }])
      last.clear()
      t.step('done', `Say: "The answer is ${best}, the window '${chars.slice(bl, br + 1).join('')}'. Each index entered and left the window at most once, so O(n) time and O(alphabet) space."`, { best })
    }),
}

/* ───────────── Stress testing: brute force against the fast answer ───────────── */

const bruteRun = (a: number[]) => {
  let best = -Infinity
  for (let i = 0; i < a.length; i++) {
    let s = 0
    for (let j = i; j < a.length; j++) best = Math.max(best, (s += a[j]))
  }
  return best
}
const buggyRun = (a: number[]) => {
  let cur = 0
  let best = 0
  for (const x of a) {
    cur = Math.max(0, cur + x)
    best = Math.max(best, cur)
  }
  return best
}

export const intStressTest: Algorithm = {
  id: 'int-stress-test',
  title: 'Stress test: a slow sure answer against a fast one',
  blurb: 'Random small tests, checked by brute force, until the fast solution slips.',
  legend: { active: 'this test', removed: 'the failing test' },
  inputs: [
    { name: 'seed', label: 'Random seed', type: 'number', default: '17', min: 1, max: 9999 },
    { name: 'maxLen', label: 'Longest test', type: 'number', default: '4', min: 1, max: 6 },
  ],
  random: () => ({ seed: String(rint(1, 9999)), maxLen: String(rint(2, 5)) }),
  code: {
    pseudo: `
// fast(a): the solution under test (keeps best ← 0 at the start)
// brute(a): every subarray, obviously right
for test ← 1 to 1000                        // @init
  a ← random array, length 1..L, values −5..5   // @gen
  want ← brute(a)                           // @brute
  got ← fast(a)                             // @fast
  if want = got: continue                   // @ok
  print a, want, got; stop                  // @fail
print "no difference found"                 // @done`,
    cpp: `
mt19937 rng(seed);
for (int test = 1; test <= 1000; test++) {                  // @init
    int n = 1 + rng() % L; vector<long long> a(n);
    for (auto& x : a) x = (long long)(rng() % 11) - 5;       // @gen
    long long want = brute(a);                               // @brute
    long long got = fast(a);                                 // @fast
    if (want == got) continue;                               // @ok
    printf("test %d fails: want %lld, got %lld\\n", test, want, got); return 0;   // @fail
}
puts("no difference found");                                 // @done`,
    java: `
Random rng = new Random(seed);
for (int test = 1; test <= 1000; test++) {                  // @init
    long[] a = new long[1 + rng.nextInt(L)];
    for (int i = 0; i < a.length; i++) a[i] = rng.nextInt(11) - 5;   // @gen
    long want = brute(a);                                    // @brute
    long got = fast(a);                                      // @fast
    if (want == got) continue;                               // @ok
    System.out.println("test " + test + " fails: " + Arrays.toString(a)); return;   // @fail
}
System.out.println("no difference found");                   // @done`,
    python: `
import random
random.seed(seed)
for test in range(1, 1001):                            # @init
    a = [random.randint(-5, 5) for _ in range(random.randint(1, L))]   # @gen
    want = brute(a)                                    # @brute
    got = fast(a)                                      # @fast
    if want == got: continue                           # @ok
    print("test", test, "fails:", a, want, got); break # @fail
else:
    print("no difference found")                       # @done`,
    js: `
let x = seed;
const rnd = (m) => (x = (x * 48271) % 2147483647) % m;
let failed = false;
for (let test = 1; test <= 1000 && !failed; test++) {       // @init
  const a = Array.from({ length: 1 + rnd(L) }, () => rnd(11) - 5);   // @gen
  const want = brute(a);                                     // @brute
  const got = fast(a);                                       // @fast
  if (want === got) continue;                                // @ok
  console.log('test', test, 'fails:', a, want, got); failed = true;   // @fail
}
if (!failed) console.log('no difference found');            // @done`,
    c: `
srand(seed);
for (int test = 1; test <= 1000; test++) {                  // @init
    int n = 1 + rand() % L; long long a[8];
    for (int i = 0; i < n; i++) a[i] = rand() % 11 - 5;      // @gen
    long long want = brute(a, n);                            // @brute
    long long got = fast(a, n);                              // @fast
    if (want == got) continue;                               // @ok
    printf("test %d fails: want %lld, got %lld\\n", test, want, got); return 0;   // @fail
}
puts("no difference found");                                 // @done`,
  },
  run: ({ seed, maxLen }) =>
    trace((t) => {
      let x = clampInt(seed, 1, 9999, 'Seed')
      const L = clampInt(maxLen, 1, 6, 'Longest test')
      const rnd = (m: number) => (x = (x * 48271) % 2147483647) % m
      const A = t.array('a', [], { label: 'the current test' })
      t.step('init', 'The fast solution keeps best = 0 at the start. A brute force over every subarray is slow but surely right. Compare them on many tiny random tests.', { test: 0 })
      for (let test = 1; test <= 12; test++) {
        const n = 1 + rnd(L)
        const a = Array.from({ length: n }, () => rnd(11) - 5)
        while (A.length) A.remove(0)
        for (const v of a) A.push(v)
        A.clear()
        A.range([{ from: 0, to: n - 1, role: 'window', label: 'test' }])
        t.step('gen', `Test ${test}: [${a.join(', ')}].`, { test })
        const want = bruteRun(a)
        t.step('brute', `Brute force tries every subarray: the largest sum is ${want}.`, { test, want })
        const got = buggyRun(a)
        t.step('fast', `The fast solution says ${got}.`, { test, want, got })
        if (want === got) {
          t.print(`test ${test}: [${a.join(', ')}] → ${got} ok`)
          t.step('ok', `Both say ${got}. Passing proves nothing yet; on to the next test.`, { test, want, got })
          continue
        }
        A.clear()
        A.range([{ from: 0, to: n - 1, role: 'removed', label: 'fails' }])
        t.print(`test ${test}: [${a.join(', ')}] → want ${want}, got ${got}`)
        t.step('fail', `Mismatch: want ${want}, got ${got}. Every subarray here sums below 0, but best = 0 claims a sum nobody can make. Start best at a[0], not 0.`, { test, want, got })
        return
      }
      A.clear()
      t.step('done', 'Twelve tests and no difference. Try another seed: some bugs need an unlucky input, and a stress test finds it in seconds.', {})
    }),
}

/* ───────────── Reading constraints: which complexity fits? ───────────── */

const CLASSES: { name: string; log10: (n: number) => number }[] = [
  { name: 'O(1)', log10: () => 0 },
  { name: 'O(log n)', log10: (n) => Math.log10(Math.max(1, Math.log2(n))) },
  { name: 'O(n)', log10: (n) => Math.log10(n) },
  { name: 'O(n log n)', log10: (n) => Math.log10(n) + Math.log10(Math.max(1, Math.log2(n))) },
  { name: 'O(n√n)', log10: (n) => 1.5 * Math.log10(n) },
  { name: 'O(n²)', log10: (n) => 2 * Math.log10(n) },
  { name: 'O(n³)', log10: (n) => 3 * Math.log10(n) },
  { name: 'O(2ⁿ)', log10: (n) => n * Math.log10(2) },
  {
    name: 'O(n!)',
    log10: (n) => {
      if (n > 5000) return n * Math.log10(n / Math.E) + 0.5 * Math.log10(2 * Math.PI * n)
      let s = 0
      for (let k = 2; k <= n; k++) s += Math.log10(k)
      return s
    },
  },
]
const showOps = (lg: number) => {
  if (lg < 6) return String(Math.round(10 ** lg))
  if (lg > 99) return `10^${Math.round(lg)}`
  const e = Math.floor(lg)
  return `${(10 ** (lg - e)).toFixed(1)}×10^${e}`
}

export const intBudget: Algorithm = {
  id: 'int-budget',
  title: 'Which complexity fits the limit?',
  blurb: 'About 10⁸ simple steps run in one second. Size each complexity class against n.',
  legend: { found: 'fits', compare: 'risky', removed: 'too slow', active: 'checking' },
  inputs: [{ name: 'n', label: 'n (from the constraints)', type: 'number', default: '200000', min: 1, max: 1000000000 }],
  random: () => ({ n: String([12, 20, 500, 5000, 100000, 1000000, 1000000000][rint(0, 6)]) }),
  code: {
    pseudo: `
budget ← 10⁸ simple steps per second           // @init
for each class f in [1, log n, n, n log n, n√n, n², n³, 2ⁿ, n!]
  steps ← f(n)                                  // @try
  if steps ≤ budget: fits                       // @fits
  else if steps ≤ 10 × budget: risky            // @risky
  else: too slow                                // @slow
aim for the slowest class that fits             // @done`,
    cpp: `
// work in log10 so 2^n and n! never overflow
double lg[9] = {0, log10(log2(n)), log10(n), log10(n * log2(n)), 1.5 * log10(n),
                2 * log10(n), 3 * log10(n), n * log10(2), lgamma(n + 1) / log(10)};
const char* name[9] = {"1","log n","n","n log n","n sqrt n","n^2","n^3","2^n","n!"};   // @init
for (int k = 0; k < 9; k++) {
    double steps = lg[k];                                         // @try
    if (steps <= 8) printf("%s fits\\n", name[k]);                 // @fits
    else if (steps <= 9) printf("%s is risky\\n", name[k]);        // @risky
    else printf("%s is too slow\\n", name[k]);                     // @slow
}                                                                 // @done`,
    java: `
double[] lg = {0, Math.log10(Math.log(n) / Math.log(2)), Math.log10(n),
    Math.log10(n * Math.log(n) / Math.log(2)), 1.5 * Math.log10(n), 2 * Math.log10(n),
    3 * Math.log10(n), n * Math.log10(2), logFactorial10(n)};
String[] name = {"1","log n","n","n log n","n sqrt n","n^2","n^3","2^n","n!"};   // @init
for (int k = 0; k < 9; k++) {
    double steps = lg[k];                                         // @try
    if (steps <= 8) System.out.println(name[k] + " fits");        // @fits
    else if (steps <= 9) System.out.println(name[k] + " is risky");   // @risky
    else System.out.println(name[k] + " is too slow");            // @slow
}                                                                 // @done`,
    python: `
from math import log2, log10, lgamma, log
lg = [0, log10(max(1, log2(n))), log10(n), log10(n * max(1, log2(n))), 1.5 * log10(n),
      2 * log10(n), 3 * log10(n), n * log10(2), lgamma(n + 1) / log(10)]
names = ["1", "log n", "n", "n log n", "n sqrt n", "n^2", "n^3", "2^n", "n!"]   # @init
for name, steps in zip(names, lg):                     # @try
    if steps <= 8: print(name, "fits")                 # @fits
    elif steps <= 9: print(name, "is risky")           # @risky
    else: print(name, "is too slow")                   # @slow
# pick the slowest class that fits                     # @done`,
    js: `
const lf = (n) => { let s = 0; for (let k = 2; k <= Math.min(n, 1e6); k++) s += Math.log10(k); return s; };
const lg = [0, Math.log10(Math.max(1, Math.log2(n))), Math.log10(n), Math.log10(n * Math.max(1, Math.log2(n))),
  1.5 * Math.log10(n), 2 * Math.log10(n), 3 * Math.log10(n), n * Math.log10(2), lf(n)];
const names = ['1', 'log n', 'n', 'n log n', 'n sqrt n', 'n^2', 'n^3', '2^n', 'n!'];   // @init
names.forEach((name, k) => {
  const steps = lg[k];                                            // @try
  if (steps <= 8) console.log(name, 'fits');                      // @fits
  else if (steps <= 9) console.log(name, 'is risky');             // @risky
  else console.log(name, 'is too slow');                          // @slow
});                                                               // @done`,
    c: `
double lg[9] = {0, log10(log2(n)), log10(n), log10(n * log2(n)), 1.5 * log10(n),
                2 * log10(n), 3 * log10(n), n * log10(2), lgamma(n + 1) / log(10)};
const char *name[9] = {"1","log n","n","n log n","n sqrt n","n^2","n^3","2^n","n!"};   // @init
for (int k = 0; k < 9; k++) {
    double steps = lg[k];                                         // @try
    if (steps <= 8) printf("%s fits\\n", name[k]);                 // @fits
    else if (steps <= 9) printf("%s is risky\\n", name[k]);        // @risky
    else printf("%s is too slow\\n", name[k]);                     // @slow
}                                                                 // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = clampInt(n, 1, 1000000000, 'n')
      const G = t.grid('table', CLASSES.map((c) => [c.name, '', '']), { label: `n = ${N}`, colLabels: ['class', 'steps', 'verdict'] })
      const meter = t.meter('steps', 'steps, as a power of 10 (capped at 12)', [{ label: '10⁸ ≈ 1 second', value: 8 }, { label: '10⁹', value: 9 }])
      t.step('init', `A judge runs roughly 10⁸ simple steps per second. With n = ${N}, how many steps would each complexity take?`, { n: N })
      meter.role = 'done' // a quiet gauge: the table row carries the step
      let pick = ''
      const settled = () => {
        // Earlier verdicts stay as words in their cells; only fitting rows keep a mark.
        G.clear()
        CLASSES.forEach((_, k) => {
          if (G.rows[k][2] === 'fits') G.role(k, 2, 'found')
          else if (G.rows[k][2]) G.role(k, 2, 'dim')
        })
      }
      CLASSES.forEach((c, r) => {
        const lg = c.log10(N)
        settled()
        G.role(r, 0, 'active')
        G.set(r, 1, showOps(lg))
        meter.value = Math.round(Math.min(12, lg) * 10) / 10
        t.step('try', `${c.name} with n = ${N} is about ${showOps(lg)} steps.`, { n: N })
        if (lg <= 8) {
          G.set(r, 2, 'fits')
          G.role(r, 2, 'found')
          pick = c.name
          t.step('fits', `${c.name} is within 10⁸: it fits in a second.`, { n: N })
        } else if (lg <= 9) {
          G.set(r, 2, 'risky')
          G.role(r, 2, 'compare')
          t.step('risky', `${c.name} needs up to 10× the budget: only with a very simple inner loop.`, { n: N })
        } else {
          G.set(r, 2, 'too slow')
          G.role(r, 2, 'removed')
          t.step('slow', `${c.name} is far past 10⁸: a solution this slow gets Time Limit Exceeded.`, { n: N })
        }
      })
      settled()
      t.step('done', `For n = ${N}, aim for ${pick} or faster. The constraints quietly tell you the intended solution.`, { n: N })
    }),
}

export const algorithms2: Algorithm[] = [intPatternTree, intNarratedWindow, intStressTest, intBudget]
