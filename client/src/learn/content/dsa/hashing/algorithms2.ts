import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Hashing, part 2: the patterns — a seen-set, counting, two-sum, grouping
 * by a key, and the longest run of consecutive numbers.
 */

const words = (s: string, max = 8) => {
  const w = String(s).trim().toLowerCase().split(/[\s,]+/).filter(Boolean)
  if (!w.length || w.length > max) throw new Error(`Give 1 to ${max} words.`)
  if (w.some((x) => !/^[a-z]{1,8}$/.test(x))) throw new Error('Use words of 1 to 8 letters a–z.')
  return w
}
const letters = (s: string, max = 12) => {
  const w = String(s).trim().toLowerCase()
  if (!/^[a-z]+$/.test(w) || w.length > max) throw new Error(`Type 1 to ${max} letters a–z.`)
  return w
}

/* ───────────────────────── Seen before? (first repeat) ───────────────────────── */

export const hashSeen: Algorithm = {
  id: 'hash-seen',
  title: 'Have I seen this before? A set remembers',
  blurb: 'Walk the array once. Before adding a value, ask the set if it is already there: the first "yes" is the first repeat.',
  legend: { active: 'current value', compare: 'looked up', found: 'repeat found' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '4 9 2 7 5 1 8 9 4 3', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 9)) }),
  code: {
    pseudo: `
function firstRepeat(a)
  seen ← empty set                           // @init
  for i ← 0 to n − 1
    if a[i] in seen: return a[i]             // @look,hit
    add a[i] to seen                         // @add
  return none                                // @none`,
    cpp: `
int firstRepeat(const vector<int>& a) {
    unordered_set<int> seen;                          // @init
    for (int x : a) {
        if (seen.count(x)) return x;                  // @look,hit
        seen.insert(x);                               // @add
    }
    return -1;                                        // @none
}`,
    java: `
static int firstRepeat(int[] a) {
    Set<Integer> seen = new HashSet<>();              // @init
    for (int x : a) {
        if (seen.contains(x)) return x;               // @look,hit
        seen.add(x);                                  // @add
    }
    return -1;                                        // @none
}`,
    python: `
def first_repeat(a):
    seen = set()                 # @init
    for x in a:
        if x in seen: return x   # @look,hit
        seen.add(x)              # @add
    return -1                    # @none`,
    js: `
function firstRepeat(a) {
  const seen = new Set();                              // @init
  for (const x of a) {
    if (seen.has(x)) return x;                         // @look,hit
    seen.add(x);                                       // @add
  }
  return -1;                                           // @none
}`,
    c: `
/* values are 0..MAXV, so a boolean array is a perfect hash set */
int first_repeat(const int *a, int n) {
    static char seen[MAXV + 1];                       // @init
    for (int i = 0; i < n; i++) {
        if (seen[a[i]]) return a[i];                  // @look,hit
        seen[a[i]] = 1;                               // @add
    }
    return -1;                                        // @none
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      if (!a.length) throw new Error('Give at least one value.')
      const A = t.array('a', a, { label: 'a' })
      const S = t.map('seen', { label: 'seen (value → index first seen)' })
      t.step('init', 'The set starts empty.')
      for (let i = 0; i < a.length; i++) {
        const x = a[i]
        A.clear().role(i, 'active').ptr('i', i)
        S.clear()
        if (S.has(x)) {
          S.mark(x, 'found')
          A.arrow(S.get(x) as number, i, 'same')
          t.step('hit', `Is ${x} in the set? Yes, it was seen at index ${S.get(x)}. ${x} is the first value to repeat.`, { i, x })
          return
        }
        t.step('look', `Is ${x} in the set? No: one O(1) lookup, no scanning back.`, { i, x })
        S.set(x, i).mark(x, 'compare')
        t.step('add', `Remember ${x} (seen at index ${i}).`, { i, x })
      }
      A.clear().ptr('i', null)
      S.clear()
      t.step('none', 'Reached the end: every value is distinct.')
    }),
}

/* ───────────────────────── Counting with a map ───────────────────────── */

export const hashFreq: Algorithm = {
  id: 'hash-freq',
  title: 'Counting letters, then the first unique one',
  blurb: 'Pass 1 counts every letter in a map. Pass 2 walks the word again and stops at the first letter whose count is 1.',
  legend: { active: 'current letter', compare: 'its count', found: 'answer' },
  inputs: [{ name: 's', label: 'Word', type: 'string', default: 'loveleetcode' }],
  random: () => ({ s: Array.from({ length: rint(5, 9) }, () => 'abcde'[rint(0, 4)]).join('') }),
  code: {
    pseudo: `
function firstUnique(s)
  count ← empty map                          // @init
  for each c in s: count[c] ← count[c] + 1   // @count
  for i ← 0 to |s| − 1
    if count[s[i]] = 1: return i             // @check,found
  return −1                                  // @none`,
    cpp: `
int firstUnique(const string& s) {
    unordered_map<char, int> count;                   // @init
    for (char c : s) count[c]++;                      // @count
    for (int i = 0; i < (int)s.size(); i++)
        if (count[s[i]] == 1) return i;               // @check,found
    return -1;                                        // @none
}`,
    java: `
static int firstUnique(String s) {
    Map<Character, Integer> count = new HashMap<>();  // @init
    for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum); // @count
    for (int i = 0; i < s.length(); i++)
        if (count.get(s.charAt(i)) == 1) return i;    // @check,found
    return -1;                                        // @none
}`,
    python: `
from collections import Counter
def first_unique(s):
    count = Counter()                 # @init
    for c in s: count[c] += 1         # @count
    for i, c in enumerate(s):
        if count[c] == 1: return i    # @check,found
    return -1                         # @none`,
    js: `
function firstUnique(s) {
  const count = new Map();                             // @init
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1); // @count
  for (let i = 0; i < s.length; i++)
    if (count.get(s[i]) === 1) return i;               // @check,found
  return -1;                                           // @none
}`,
    c: `
int first_unique(const char *s) {
    int count[26] = {0};                              // @init
    for (const char *p = s; *p; p++) count[*p - 'a']++; // @count
    for (int i = 0; s[i]; i++)
        if (count[s[i] - 'a'] == 1) return i;         // @check,found
    return -1;                                        // @none
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const w = letters(String(s))
      const A = t.array('s', [...w], { label: 's' })
      const C = t.map('count', { label: 'count (letter → times)' })
      t.step('init', 'Pass 1: count every letter.')
      ;[...w].forEach((c, i) => {
        C.clear().set(c, ((C.get(c) as number) ?? 0) + 1).mark(c, 'compare')
        A.clear().role(i, 'active').ptr('i', i)
        t.step('count', `'${c}' seen: count['${c}'] = ${C.get(c)}.`, { i, c })
      })
      for (let i = 0; i < w.length; i++) {
        const c = w[i]
        A.clear().role(i, 'active').ptr('i', i)
        C.clear().mark(c, 'compare')
        if (C.get(c) === 1) {
          A.clear().role(i, 'found')
          C.clear().mark(c, 'found')
          t.step('found', `Pass 2: count['${c}'] = 1, so index ${i} ('${c}') is the first unique letter.`, { i, c })
          return
        }
        t.step('check', `Pass 2: count['${c}'] = ${C.get(c)}, a repeat; move on.`, { i, c })
      }
      A.clear().ptr('i', null)
      C.clear()
      t.step('none', 'Every letter repeats, so the answer is −1.')
    }),
}

/* ───────────────────────── Anagram check ───────────────────────── */

export const hashAnagram: Algorithm = {
  id: 'hash-anagram',
  title: 'Are two words anagrams?',
  blurb: 'Add one for every letter of the first word, subtract one for every letter of the second. Anagrams leave every count at zero.',
  legend: { active: 'current letter', compare: 'count changed', found: 'zero', removed: 'not zero' },
  inputs: [
    { name: 's', label: 'First word', type: 'string', default: 'listen' },
    { name: 't', label: 'Second word', type: 'string', default: 'silent' },
  ],
  random: () => {
    const base = Array.from({ length: rint(4, 6) }, () => 'abcdef'[rint(0, 5)])
    const other = [...base].sort(() => Math.random() - 0.5)
    if (Math.random() < 0.4) other[0] = 'abcdef'[rint(0, 5)]
    return { s: base.join(''), t: other.join('') }
  },
  code: {
    pseudo: `
function isAnagram(s, t)
  if |s| ≠ |t|: return false                  // @len
  count ← empty map
  for each c in s: count[c] ← count[c] + 1    // @add
  for each c in t: count[c] ← count[c] − 1    // @sub
  return every count is 0                     // @check,yes,no`,
    cpp: `
bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;           // @len
    int count[26] = {0};
    for (char c : s) count[c - 'a']++;                // @add
    for (char c : t) count[c - 'a']--;                // @sub
    for (int x : count) if (x) return false;          // @check,no
    return true;                                      // @yes
}`,
    java: `
static boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;       // @len
    int[] count = new int[26];
    for (char c : s.toCharArray()) count[c - 'a']++;  // @add
    for (char c : t.toCharArray()) count[c - 'a']--;  // @sub
    for (int x : count) if (x != 0) return false;     // @check,no
    return true;                                      // @yes
}`,
    python: `
def is_anagram(s, t):
    if len(s) != len(t): return False     # @len
    count = {}
    for c in s: count[c] = count.get(c, 0) + 1   # @add
    for c in t: count[c] = count.get(c, 0) - 1   # @sub
    return all(v == 0 for v in count.values())   # @check,yes,no`,
    js: `
function isAnagram(s, t) {
  if (s.length !== t.length) return false;            // @len
  const count = new Map();
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1); // @add
  for (const c of t) count.set(c, (count.get(c) ?? 0) - 1); // @sub
  return [...count.values()].every((v) => v === 0);   // @check,yes,no
}`,
    c: `
int is_anagram(const char *s, const char *t) {
    if (strlen(s) != strlen(t)) return 0;             // @len
    int count[26] = {0};
    for (; *s; s++) count[*s - 'a']++;                // @add
    for (; *t; t++) count[*t - 'a']--;                // @sub
    for (int i = 0; i < 26; i++) if (count[i]) return 0; // @check,no
    return 1;                                         // @yes
}`,
  },
  run: ({ s, t: tt }) =>
    trace((t) => {
      const a = letters(String(s), 10)
      const b = letters(String(tt), 10)
      const A = t.array('s', [...a], { label: 's' })
      const B = t.array('t', [...b], { label: 't' })
      const C = t.map('count', { label: 'count (letter → +s −t)' })
      if (a.length !== b.length) {
        t.step('len', `Lengths ${a.length} and ${b.length} differ, so they cannot be anagrams.`)
        return
      }
      t.step('len', `Both have ${a.length} letters, so they might be anagrams.`)
      ;[...a].forEach((c, i) => {
        C.clear().set(c, ((C.get(c) as number) ?? 0) + 1).mark(c, 'compare')
        A.clear().role(i, 'active')
        B.clear()
        t.step('add', `s has '${c}': count['${c}'] = ${C.get(c)}.`)
      })
      A.clear()
      ;[...b].forEach((c, i) => {
        C.clear().set(c, ((C.get(c) as number) ?? 0) - 1).mark(c, 'compare')
        B.clear().role(i, 'active')
        t.step('sub', `t has '${c}': count['${c}'] = ${C.get(c)}.`)
      })
      B.clear()
      C.clear()
      const bad = C.entries.filter((e) => e.v !== 0)
      for (const e of C.entries) if (e.v === 0) C.mark(e.k, 'found')
      if (bad.length) {
        C.mark(bad[0].k, 'removed')
        t.step('no', `count['${bad[0].k}'] = ${bad[0].v}, not 0: the letters differ, so not anagrams.`)
      } else t.step('yes', 'Every count is back to 0: same letters, same numbers of each. Anagrams.')
    }),
}

/* ───────────────────────── Two-sum ───────────────────────── */

export const hashTwoSum: Algorithm = {
  id: 'hash-two-sum',
  title: 'Two-sum in one pass',
  blurb: 'For each value x, the partner it needs is target − x. Ask the map whether that partner has been seen; if not, remember x and move on.',
  legend: { active: 'current x', compare: 'partner looked up', found: 'the pair' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '8 3 11 6 2 9 4 12 5', maxLen: 12 },
    { name: 'target', label: 'Target', type: 'number', default: '21' },
  ],
  random: () => {
    const a = rarr(rint(6, 10), 1, 20)
    return { arr: list(a), target: String(a[rint(0, 2)] + a[rint(3, a.length - 1)]) }
  },
  code: {
    pseudo: `
function twoSum(a, target)
  pos ← empty map                             // @init
  for j ← 0 to n − 1
    need ← target − a[j]                      // @need
    if need in pos: return (pos[need], j)     // @found
    pos[a[j]] ← j                             // @store
  return none                                 // @none`,
    cpp: `
pair<int,int> twoSum(const vector<int>& a, int target) {
    unordered_map<int, int> pos;                      // @init
    for (int j = 0; j < (int)a.size(); j++) {
        int need = target - a[j];                     // @need
        auto it = pos.find(need);
        if (it != pos.end()) return {it->second, j};  // @found
        pos.emplace(a[j], j);                         // @store
    }
    return {-1, -1};                                  // @none
}`,
    java: `
static int[] twoSum(int[] a, int target) {
    Map<Integer, Integer> pos = new HashMap<>();      // @init
    for (int j = 0; j < a.length; j++) {
        int need = target - a[j];                     // @need
        Integer i = pos.get(need);
        if (i != null) return new int[]{i, j};        // @found
        pos.putIfAbsent(a[j], j);                     // @store
    }
    return new int[]{-1, -1};                         // @none
}`,
    python: `
def two_sum(a, target):
    pos = {}                          # @init
    for j, x in enumerate(a):
        need = target - x             # @need
        if need in pos:
            return pos[need], j       # @found
        pos.setdefault(x, j)          # @store
    return -1, -1                     # @none`,
    js: `
function twoSum(a, target) {
  const pos = new Map();                               // @init
  for (let j = 0; j < a.length; j++) {
    const need = target - a[j];                        // @need
    if (pos.has(need)) return [pos.get(need), j];      // @found
    if (!pos.has(a[j])) pos.set(a[j], j);              // @store
  }
  return [-1, -1];                                     // @none
}`,
    c: `
/* pos[v] = first index of value v + 1 (0 = not seen); values in 0..MAXV */
void two_sum(const int *a, int n, int target, int *i_out, int *j_out) {
    static int pos[MAXV + 1];                          // @init
    for (int j = 0; j < n; j++) {
        int need = target - a[j];                      // @need
        if (need >= 0 && need <= MAXV && pos[need]) {
            *i_out = pos[need] - 1; *j_out = j; return; // @found
        }
        if (!pos[a[j]]) pos[a[j]] = j + 1;             // @store
    }
    *i_out = *j_out = -1;                              // @none
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = arr as number[]
      const T = target as number
      if (!a.length) throw new Error('Give at least one value.')
      const A = t.array('a', a, { label: `a, target = ${T}` })
      const P = t.map('pos', { label: 'pos (value → index)' })
      t.step('init', `We want two values adding to ${T}. The map of seen values starts empty.`)
      for (let j = 0; j < a.length; j++) {
        const need = T - a[j]
        A.clear().role(j, 'active').ptr('j', j)
        P.clear()
        if (P.has(need)) P.mark(need, 'compare')
        t.step('need', `x = ${a[j]}, so its partner must be ${T} − ${a[j]} = ${need}. Is ${need} in the map?`, { j, x: a[j], need })
        if (P.has(need)) {
          const i = P.get(need) as number
          A.clear().role(i, 'found').role(j, 'found').arrow(i, j, `${a[i]} + ${a[j]} = ${T}`)
          P.clear().mark(need, 'found')
          t.step('found', `Yes: ${need} was at index ${i}. The pair is (${i}, ${j}).`, { j, x: a[j], need })
          return
        }
        if (!P.has(a[j])) P.set(a[j], j)
        P.clear().mark(a[j], 'compare')
        t.step('store', `No. Remember ${a[j]} at index ${j}, in case a later value needs it.`, { j, x: a[j], need })
      }
      A.clear().ptr('j', null)
      P.clear()
      t.step('none', `No two values add up to ${T}.`)
    }),
}

export const hashTwoSumNaive: Algorithm = {
  id: 'hash-two-sum-naive',
  title: 'Two-sum by trying every pair',
  blurb: 'The brute force checks every pair i < j. Watch the comparison meter: about n²/2 checks, against at most n map lookups.',
  legend: { compare: 'pair being tried', found: 'the pair' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '8 3 11 6 2 9 4 12 5', maxLen: 10 },
    { name: 'target', label: 'Target', type: 'number', default: '21' },
  ],
  random: () => {
    const a = rarr(rint(6, 9), 1, 20)
    return { arr: list(a), target: String(a[a.length - 2] + a[a.length - 1]) }
  },
  code: {
    pseudo: `
function twoSumSlow(a, target)
  for i ← 0 to n − 1
    for j ← i + 1 to n − 1
      if a[i] + a[j] = target: return (i, j)   // @cmp,found
  return none                                  // @none`,
    cpp: `
pair<int,int> twoSumSlow(const vector<int>& a, int target) {
    for (int i = 0; i < (int)a.size(); i++)
        for (int j = i + 1; j < (int)a.size(); j++)
            if (a[i] + a[j] == target) return {i, j}; // @cmp,found
    return {-1, -1};                                  // @none
}`,
    java: `
static int[] twoSumSlow(int[] a, int target) {
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] + a[j] == target) return new int[]{i, j}; // @cmp,found
    return new int[]{-1, -1};                         // @none
}`,
    python: `
def two_sum_slow(a, target):
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == target: return i, j   # @cmp,found
    return -1, -1                                   # @none`,
    js: `
function twoSumSlow(a, target) {
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++)
      if (a[i] + a[j] === target) return [i, j];      // @cmp,found
  return [-1, -1];                                    // @none
}`,
    c: `
void two_sum_slow(const int *a, int n, int target, int *io, int *jo) {
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] + a[j] == target) { *io = i; *jo = j; return; } // @cmp,found
    *io = *jo = -1;                                   // @none
}`,
  },
  run: ({ arr, target }) =>
    trace((t) => {
      const a = arr as number[]
      const T = target as number
      if (a.length < 2) throw new Error('Give at least two values.')
      const A = t.array('a', a, { label: `a, target = ${T}` })
      const M = t.meter('checks', 'pairs checked', [
        { label: 'n (hash map)', value: a.length },
        { label: 'n²/2', value: Math.round((a.length * a.length) / 2) },
      ])
      M.role = 'done'
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++) {
          M.add()
          A.clear().role(i, 'compare').role(j, 'compare').ptr('i', i).ptr('j', j)
          if (a[i] + a[j] === T) {
            A.clear().role(i, 'found').role(j, 'found')
            t.step('found', `${a[i]} + ${a[j]} = ${T}. Found after ${M.value} checks.`, { i, j, checks: M.value })
            return
          }
          t.step('cmp', `${a[i]} + ${a[j]} = ${a[i] + a[j]} ≠ ${T}.`, { i, j, checks: M.value })
        }
      A.clear().ptr('i', null).ptr('j', null)
      t.step('none', `All ${M.value} pairs tried; none adds to ${T}.`, { checks: M.value })
    }),
}

/* ───────────────────────── Counting pairs with a running map ───────────────────────── */

export const hashPairCount: Algorithm = {
  id: 'hash-pair-count',
  title: 'Counting pairs that add to k',
  blurb: 'Each new value pairs with every earlier copy of its partner. Add count[k − x] to the answer, then count x itself.',
  legend: { active: 'current x', compare: 'partner count used' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '1 5 3 3 5 1 3', maxLen: 12 },
    { name: 'k', label: 'k', type: 'number', default: '6' },
  ],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 6)), k: String(rint(4, 9)) }),
  code: {
    pseudo: `
function countPairs(a, k)
  count ← empty map; pairs ← 0                // @init
  for each x in a
    pairs ← pairs + count[k − x]              // @pair
    count[x] ← count[x] + 1                   // @add
  return pairs                                // @done`,
    cpp: `
long long countPairs(const vector<long long>& a, long long k) {
    unordered_map<long long, long long> count; long long pairs = 0; // @init
    for (long long x : a) {
        auto it = count.find(k - x);
        if (it != count.end()) pairs += it->second;   // @pair
        count[x]++;                                   // @add
    }
    return pairs;                                     // @done
}`,
    java: `
static long countPairs(long[] a, long k) {
    Map<Long, Long> count = new HashMap<>(); long pairs = 0; // @init
    for (long x : a) {
        pairs += count.getOrDefault(k - x, 0L);       // @pair
        count.merge(x, 1L, Long::sum);                // @add
    }
    return pairs;                                     // @done
}`,
    python: `
def count_pairs(a, k):
    count, pairs = {}, 0                  # @init
    for x in a:
        pairs += count.get(k - x, 0)      # @pair
        count[x] = count.get(x, 0) + 1    # @add
    return pairs                          # @done`,
    js: `
function countPairs(a, k) {
  const count = new Map(); let pairs = 0;              // @init
  for (const x of a) {
    pairs += count.get(k - x) ?? 0;                    // @pair
    count.set(x, (count.get(x) ?? 0) + 1);             // @add
  }
  return pairs;                                        // @done
}`,
    c: `
/* values in 0..MAXV */
long long count_pairs(const int *a, int n, int k) {
    static long long count[MAXV + 1]; long long pairs = 0;   // @init
    for (int i = 0; i < n; i++) {
        int need = k - a[i];
        if (need >= 0 && need <= MAXV) pairs += count[need]; // @pair
        count[a[i]]++;                                       // @add
    }
    return pairs;                                            // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = arr as number[]
      const K = k as number
      if (!a.length) throw new Error('Give at least one value.')
      const A = t.array('a', a, { label: `a, k = ${K}` })
      const C = t.map('count', { label: 'count (value → copies so far)' })
      let pairs = 0
      t.step('init', `Count the pairs i < j with a[i] + a[j] = ${K}.`, { pairs })
      a.forEach((x, i) => {
        A.clear().role(i, 'active').ptr('j', i)
        const c = (C.get(K - x) as number) ?? 0
        C.clear()
        if (c) C.mark(K - x, 'compare')
        pairs += c
        t.step('pair', c ? `x = ${x} pairs with each of the ${c} earlier ${K - x}${c > 1 ? 's' : ''}: pairs += ${c}.` : `x = ${x} needs ${K - x}; none seen yet, so pairs stays ${pairs}.`, { x, need: K - x, pairs })
        C.clear().set(x, ((C.get(x) as number) ?? 0) + 1).mark(x, 'compare')
        t.step('add', `Now count[${x}] = ${C.get(x)}.`, { x, need: K - x, pairs })
      })
      A.clear().ptr('j', null)
      C.clear()
      t.step('done', `${pairs} pair${pairs === 1 ? '' : 's'} in one pass. Counting first and then looking up would count a value with itself.`, { pairs })
    }),
}

/* ───────────────────────── Grouping anagrams by a key ───────────────────────── */

export const hashGroup: Algorithm = {
  id: 'hash-group',
  title: 'Group anagrams by a shared key',
  blurb: 'Give every word a key that all its anagrams share: its letters sorted. Words with the same key land in the same group.',
  legend: { active: 'current word', compare: 'its group' },
  inputs: [{ name: 'words', label: 'Words', type: 'string', default: 'eat tea tan ate nat bat' }],
  random: () => ({ words: ['eat tea ate tan nat bat', 'stop pots tops opts post', 'rat tar art car arc', 'note tone ten net stone'][rint(0, 3)] }),
  code: {
    pseudo: `
function groupAnagrams(words)
  groups ← empty map (key → list)             // @init
  for each w in words
    key ← letters of w, sorted                // @key
    append w to groups[key]                   // @add,new
  return the lists in groups                  // @done`,
    cpp: `
vector<vector<string>> groupAnagrams(const vector<string>& words) {
    unordered_map<string, vector<string>> groups;     // @init
    for (const string& w : words) {
        string key = w; sort(key.begin(), key.end()); // @key
        groups[key].push_back(w);                     // @add,new
    }
    vector<vector<string>> out;
    for (auto& [k, g] : groups) out.push_back(g);
    return out;                                       // @done
}`,
    java: `
static List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>(); // @init
    for (String w : words) {
        char[] c = w.toCharArray(); Arrays.sort(c);
        String key = new String(c);                   // @key
        groups.computeIfAbsent(key, x -> new ArrayList<>()).add(w); // @add,new
    }
    return new ArrayList<>(groups.values());          // @done
}`,
    python: `
from collections import defaultdict
def group_anagrams(words):
    groups = defaultdict(list)        # @init
    for w in words:
        key = ''.join(sorted(w))      # @key
        groups[key].append(w)         # @add,new
    return list(groups.values())      # @done`,
    js: `
function groupAnagrams(words) {
  const groups = new Map();                           // @init
  for (const w of words) {
    const key = [...w].sort().join('');               // @key
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);                          // @add,new
  }
  return [...groups.values()];                        // @done
}`,
    c: `
/* sort each word's letters into key[i]; then sort indices by key so equal keys sit together */
static char key[MAXN][MAXL];
int by_key(const void *x, const void *y) { return strcmp(key[*(int*)x], key[*(int*)y]); }
int by_char(const void *x, const void *y) { return *(char*)x - *(char*)y; }
void group_anagrams(char words[][MAXL], int n, int *order) {
    for (int i = 0; i < n; i++) order[i] = i;          // @init
    for (int i = 0; i < n; i++) {
        strcpy(key[i], words[i]);
        qsort(key[i], strlen(key[i]), 1, by_char);    // @key
    }
    qsort(order, n, sizeof(int), by_key);             // @add,new
}                                                     // @done`,
  },
  run: ({ words: ws }) =>
    trace((t) => {
      const w = words(String(ws))
      const A = t.array('w', w, { label: 'words' })
      const G = t.map('groups', { label: 'groups (sorted letters → words)' })
      t.step('init', 'No groups yet.')
      w.forEach((word, i) => {
        const key = [...word].sort().join('')
        A.clear().role(i, 'active').ptr('w', i)
        G.clear()
        if (G.has(key)) G.mark(key, 'compare')
        t.step('key', `Sort the letters of "${word}": the key is "${key}".`, { word, key })
        const fresh = !G.has(key)
        G.set(key, fresh ? word : `${G.get(key)}, ${word}`).clear().mark(key, 'compare')
        A.clear().role(i, 'done')
        t.step(fresh ? 'new' : 'add', fresh ? `No group has key "${key}" yet: start one with "${word}".` : `Group "${key}" exists: add "${word}" to it.`, { word, key })
      })
      A.clear().ptr('w', null)
      G.clear()
      for (const e of G.entries) G.mark(e.k, 'found')
      t.step('done', `${G.size} group${G.size === 1 ? '' : 's'}. Each word was handled once; the key did all the matching.`, { groups: G.size })
    }),
}

/* ───────────────────────── Longest consecutive run ───────────────────────── */

export const hashConsecutive: Algorithm = {
  id: 'hash-consecutive',
  title: 'Longest run of consecutive numbers',
  blurb: 'Put every value in a set. Only start counting at x when x − 1 is missing; then walk x + 1, x + 2, … while they are in the set.',
  legend: { active: 'start of a run', compare: 'run being walked', best: 'longest run', dim: 'not a start' },
  inputs: [{ name: 'arr', label: 'Values', type: 'array', default: '100 4 200 1 3 2 101', maxLen: 12 }],
  random: () => ({ arr: list(rarr(rint(7, 11), 1, 15)) }),
  code: {
    pseudo: `
function longestRun(a)
  S ← set of a; best ← 0                      // @init
  for each x in S
    if x − 1 in S: skip x                     // @skip
    len ← 1                                   // @start
    while x + len in S: len ← len + 1         // @walk
    best ← max(best, len)                     // @best
  return best                                 // @done`,
    cpp: `
int longestRun(const vector<int>& a) {
    unordered_set<int> S(a.begin(), a.end()); int best = 0; // @init
    for (int x : S) {
        if (S.count(x - 1)) continue;                 // @skip
        int len = 1;                                  // @start
        while (S.count(x + len)) len++;               // @walk
        best = max(best, len);                        // @best
    }
    return best;                                      // @done
}`,
    java: `
static int longestRun(int[] a) {
    Set<Integer> S = new HashSet<>(); for (int x : a) S.add(x); int best = 0; // @init
    for (int x : S) {
        if (S.contains(x - 1)) continue;              // @skip
        int len = 1;                                  // @start
        while (S.contains(x + len)) len++;            // @walk
        best = Math.max(best, len);                   // @best
    }
    return best;                                      // @done
}`,
    python: `
def longest_run(a):
    S, best = set(a), 0             # @init
    for x in S:
        if x - 1 in S: continue     # @skip
        n = 1                       # @start
        while x + n in S: n += 1    # @walk
        best = max(best, n)         # @best
    return best                     # @done`,
    js: `
function longestRun(a) {
  const S = new Set(a); let best = 0;                 // @init
  for (const x of S) {
    if (S.has(x - 1)) continue;                       // @skip
    let len = 1;                                      // @start
    while (S.has(x + len)) len++;                     // @walk
    best = Math.max(best, len);                       // @best
  }
  return best;                                        // @done
}`,
    c: `
/* C has no set: sort, then count runs, skipping duplicates */
int longest_run(int *a, int n) {
    qsort(a, n, sizeof(int), cmp_int); int best = 0, len = 0; // @init
    for (int i = 0; i < n; i++) {
        if (i && a[i] == a[i - 1]) continue;          // @skip
        if (i && a[i] == a[i - 1] + 1) len++;         // @walk
        else len = 1;                                 // @start
        if (len > best) best = len;                   // @best
    }
    return best;                                      // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      if (!a.length) throw new Error('Give at least one value.')
      const S = [...new Set(a)]
      const A = t.array('S', S, { label: 'the set (each value once)' })
      const idx = new Map(S.map((v, i) => [v, i]))
      let best = 0
      let bestFrom = -1
      t.step('init', `Put the ${a.length} values in a set: ${S.length} distinct. Lookups are now O(1).`, { best })
      for (let i = 0; i < S.length; i++) {
        const x = S[i]
        A.clear().ptr('x', i)
        if (idx.has(x - 1)) {
          A.role(i, 'dim')
          t.step('skip', `${x} − 1 = ${x - 1} is in the set, so ${x} sits inside a run that starts lower. Skip it.`, { x, best })
          continue
        }
        A.role(i, 'active')
        t.step('start', `${x} − 1 = ${x - 1} is missing, so a run starts at ${x}.`, { x, len: 1, best })
        let len = 1
        while (idx.has(x + len)) {
          A.clear().role(i, 'done').role(idx.get(x + len)!, 'compare')
          len++
          t.step('walk', `${x + len - 1} is in the set: the run grows to length ${len}.`, { x, len, best })
        }
        if (len > best) {
          best = len
          bestFrom = x
        }
        A.clear()
        for (let k = 0; k < best; k++) A.role(idx.get(bestFrom + k)!, 'best')
        t.step('best', `${x + len} is missing, so the run from ${x} has length ${len}. Best so far: ${best}.`, { x, len, best })
      }
      A.clear().ptr('x', null)
      for (let k = 0; k < best; k++) A.role(idx.get(bestFrom + k)!, 'best')
      t.step('done', `Longest run: ${bestFrom} to ${bestFrom + best - 1}, length ${best}. Each value is walked at most once, so the total is O(n).`, { best })
    }),
}

/* ───────────────────────── Isomorphic strings: two maps ───────────────────────── */

export const hashIsomorphic: Algorithm = {
  id: 'hash-isomorphic',
  title: 'Same pattern? Two maps keep a one-to-one match',
  blurb: 'Map each letter of s to the letter of t at the same place, and each letter of t back to s. A clash in either map means the patterns differ.',
  legend: { active: 'current position', compare: 'mapping checked', removed: 'clash' },
  inputs: [
    { name: 's', label: 's', type: 'string', default: 'paper' },
    { name: 't', label: 't', type: 'string', default: 'title' },
  ],
  random: () => [{ s: 'paper', t: 'title' }, { s: 'egg', t: 'add' }, { s: 'foo', t: 'bar' }, { s: 'abca', t: 'zxyz' }, { s: 'badc', t: 'baba' }][rint(0, 4)],
  code: {
    pseudo: `
function sameShape(s, t)
  st ← empty map; ts ← empty map              // @init
  for i ← 0 to |s| − 1
    a ← s[i]; b ← t[i]                        // @pair
    if st[a] exists and ≠ b: return false     // @clash
    if ts[b] exists and ≠ a: return false     // @clash
    st[a] ← b; ts[b] ← a                      // @map
  return true                                 // @yes`,
    cpp: `
bool sameShape(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    unordered_map<char, char> st, ts;                 // @init
    for (size_t i = 0; i < s.size(); i++) {
        char a = s[i], b = t[i];                      // @pair
        if (st.count(a) && st[a] != b) return false;  // @clash
        if (ts.count(b) && ts[b] != a) return false;  // @clash
        st[a] = b; ts[b] = a;                         // @map
    }
    return true;                                      // @yes
}`,
    java: `
static boolean sameShape(String s, String t) {
    if (s.length() != t.length()) return false;
    Map<Character, Character> st = new HashMap<>(), ts = new HashMap<>(); // @init
    for (int i = 0; i < s.length(); i++) {
        char a = s.charAt(i), b = t.charAt(i);        // @pair
        if (st.containsKey(a) && st.get(a) != b) return false; // @clash
        if (ts.containsKey(b) && ts.get(b) != a) return false; // @clash
        st.put(a, b); ts.put(b, a);                   // @map
    }
    return true;                                      // @yes
}`,
    python: `
def same_shape(s, t):
    if len(s) != len(t): return False
    st, ts = {}, {}                              # @init
    for a, b in zip(s, t):                       # @pair
        if st.get(a, b) != b: return False       # @clash
        if ts.get(b, a) != a: return False       # @clash
        st[a], ts[b] = b, a                      # @map
    return True                                  # @yes`,
    js: `
function sameShape(s, t) {
  if (s.length !== t.length) return false;
  const st = new Map(), ts = new Map();               // @init
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];                         // @pair
    if (st.has(a) && st.get(a) !== b) return false;   // @clash
    if (ts.has(b) && ts.get(b) !== a) return false;   // @clash
    st.set(a, b); ts.set(b, a);                       // @map
  }
  return true;                                        // @yes
}`,
    c: `
int same_shape(const char *s, const char *t) {
    if (strlen(s) != strlen(t)) return 0;
    char st[256] = {0}, ts[256] = {0};                // @init
    for (; *s; s++, t++) {
        unsigned char a = *s, b = *t;                 // @pair
        if (st[a] && st[a] != b) return 0;            // @clash
        if (ts[b] && ts[b] != a) return 0;            // @clash
        st[a] = b; ts[b] = a;                         // @map
    }
    return 1;                                         // @yes
}`,
  },
  run: ({ s, t: tt }) =>
    trace((t) => {
      const a = letters(String(s), 10)
      const b = letters(String(tt), 10)
      if (a.length !== b.length) throw new Error('Give two words of the same length.')
      const A = t.array('s', [...a], { label: 's' })
      const B = t.array('t', [...b], { label: 't' })
      const ST = t.map('st', { label: 's → t' })
      const TS = t.map('ts', { label: 't → s' })
      t.step('init', 'Both maps start empty.')
      for (let i = 0; i < a.length; i++) {
        const x = a[i]
        const y = b[i]
        A.clear().role(i, 'active').ptr('i', i)
        B.clear().role(i, 'done').ptr('i', i)
        ST.clear()
        TS.clear()
        t.step('pair', `Position ${i}: '${x}' must match '${y}'.`, { i, a: x, b: y })
        if (ST.has(x) && ST.get(x) !== y) {
          ST.mark(x, 'removed')
          t.step('clash', `But '${x}' already matches '${ST.get(x)}', not '${y}'. Different patterns.`, { i, a: x, b: y })
          return
        }
        if (TS.has(y) && TS.get(y) !== x) {
          TS.mark(y, 'removed')
          t.step('clash', `But '${y}' already comes from '${TS.get(y)}', not '${x}'. Different patterns.`, { i, a: x, b: y })
          return
        }
        ST.set(x, y)
        TS.set(y, x).mark(y, 'compare')
        t.step('map', `Record '${x}' → '${y}' and '${y}' → '${x}'.`, { i, a: x, b: y })
      }
      A.clear().ptr('i', null)
      B.clear().ptr('i', null)
      ST.clear()
      TS.clear()
      t.step('yes', `No clash in ${a.length} positions: "${a}" and "${b}" have the same shape.`)
    }),
}

export const algorithms2 = [hashSeen, hashFreq, hashAnagram, hashTwoSum, hashTwoSumNaive, hashPairCount, hashGroup, hashConsecutive, hashIsomorphic]
