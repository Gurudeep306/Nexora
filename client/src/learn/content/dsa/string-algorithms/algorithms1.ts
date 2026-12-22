import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * String algorithms, part 1: naive matching, the prefix function, KMP, the
 * border chain and the Z-function.
 */

/** A learner's string, checked: letters, digits and a few separators, 1..max long. */
export function word(raw: unknown, name: string, max: number, min = 1): string {
  const s = String(raw ?? '').trim()
  if (s.length < min) throw new Error(`${name} needs at least ${min} character${min > 1 ? 's' : ''}.`)
  if (s.length > max) throw new Error(`${name} can be at most ${max} characters long here, so every step stays visible.`)
  if (!/^[A-Za-z0-9#$|_]+$/.test(s)) throw new Error(`${name}: use letters and digits only (no spaces).`)
  return s
}

/** A random string over a small alphabet, so repeats (the interesting case) are common. */
export const rstr = (n: number, abc = 'ab') => Array.from({ length: n }, () => abc[rint(0, abc.length - 1)]).join('')

/** Text on top, pattern below at shift s (empty cells elsewhere): the classic sliding picture. */
function slideRows(text: string, pat: string, s: number) {
  const row = Array.from({ length: text.length }, (_, c) => (c >= s && c - s < pat.length ? pat[c - s] : null))
  return [text.split(''), row]
}

/* ───────────────────────── Naive matching ───────────────────────── */

export const salNaive: Algorithm = {
  id: 'sal-naive',
  title: 'Naive matching: try every shift',
  blurb: 'Slide the pattern one place at a time and compare from its first letter. Watch the comparison counter.',
  legend: { found: 'match', removed: 'mismatch', compare: 'comparing' },
  inputs: [
    { name: 'text', label: 'Text', type: 'string', default: 'aaaaaaab' },
    { name: 'pat', label: 'Pattern', type: 'string', default: 'aaab' },
  ],
  random: () => ({ text: rstr(rint(8, 12)), pat: rstr(rint(2, 4)) }),
  code: {
    pseudo: `
function naive(T, P)
  for s ← 0 to n − m                   // @shift
    j ← 0
    while j < m and T[s + j] = P[j]
      j ← j + 1                        // @match
    if j = m: report s                 // @found
    // else T[s + j] ≠ P[j]             // @mismatch`,
    cpp: `
vector<int> naive(const string& T, const string& P) {
    int n = T.size(), m = P.size();
    vector<int> out;
    for (int s = 0; s + m <= n; s++) {          // @shift
        int j = 0;
        while (j < m && T[s + j] == P[j]) j++;  // @match
        if (j == m) out.push_back(s);           // @found
        // otherwise T[s+j] != P[j]             // @mismatch
    }
    return out;
}`,
    java: `
static List<Integer> naive(String T, String P) {
    int n = T.length(), m = P.length();
    List<Integer> out = new ArrayList<>();
    for (int s = 0; s + m <= n; s++) {                       // @shift
        int j = 0;
        while (j < m && T.charAt(s + j) == P.charAt(j)) j++; // @match
        if (j == m) out.add(s);                              // @found
        // otherwise T[s+j] != P[j]                          // @mismatch
    }
    return out;
}`,
    python: `
def naive(T, P):
    n, m = len(T), len(P)
    out = []
    for s in range(n - m + 1):              # @shift
        j = 0
        while j < m and T[s + j] == P[j]:
            j += 1                          # @match
        if j == m:
            out.append(s)                   # @found
        # otherwise T[s+j] != P[j]          # @mismatch
    return out`,
    js: `
function naive(T, P) {
  const n = T.length, m = P.length, out = [];
  for (let s = 0; s + m <= n; s++) {          // @shift
    let j = 0;
    while (j < m && T[s + j] === P[j]) j++;   // @match
    if (j === m) out.push(s);                 // @found
    // otherwise T[s+j] !== P[j]              // @mismatch
  }
  return out;
}`,
    c: `
int naive(const char* T, const char* P, int* out) {
    int n = strlen(T), m = strlen(P), k = 0;
    for (int s = 0; s + m <= n; s++) {          // @shift
        int j = 0;
        while (j < m && T[s + j] == P[j]) j++;  // @match
        if (j == m) out[k++] = s;               // @found
        /* otherwise T[s+j] != P[j] */          // @mismatch
    }
    return k;
}`,
  },
  run: ({ text, pat }) =>
    trace((t) => {
      const T = word(text, 'Text', 14)
      const P = word(pat, 'Pattern', 8)
      const n = T.length
      const m = P.length
      if (m > n) throw new Error('The pattern must not be longer than the text.')
      const g = t.grid('G', slideRows(T, P, 0), { label: 'text on top, pattern below at shift s', rowLabels: ['T', 'P'], colLabels: [...Array(n).keys()].map(String) })
      const meter = t.meter('cmp', 'letter comparisons', [
        { label: 'n + m', value: n + m },
        { label: '(n−m+1)·m', value: (n - m + 1) * m },
      ])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the letters
      let cmps = 0
      let hits = 0
      for (let s = 0; s + m <= n; s++) {
        g.rows = slideRows(T, P, s)
        g.clear()
        t.step('shift', `Shift ${s}: put the pattern under text positions ${s}..${s + m - 1} and start again from its first letter.`, { s, comparisons: cmps })
        let j = 0
        while (j < m) {
          cmps++
          meter.add()
          const ok = T[s + j] === P[j]
          g.role(0, s + j, ok ? 'found' : 'removed').role(1, s + j, ok ? 'found' : 'compare')
          if (!ok) {
            t.step('mismatch', `T[${s + j}] = ${T[s + j]} but P[${j}] = ${P[j]}: this shift fails. Everything we just learned is thrown away.`, { s, j, comparisons: cmps })
            break
          }
          t.step('match', `T[${s + j}] = P[${j}] = ${P[j]}. Move to the next letter.`, { s, j, comparisons: cmps })
          j++
        }
        if (j === m) {
          hits++
          t.step('found', `All ${m} letters matched: the pattern occurs at position ${s}.`, { s, found: hits, comparisons: cmps })
        }
      }
      g.clear()
      t.step('shift', `Done: ${hits} match${hits === 1 ? '' : 'es'} with ${cmps} comparisons. The worst case is (n − m + 1)·m = ${(n - m + 1) * m}.`, { comparisons: cmps, found: hits })
    }),
}

/* ───────────────────────── Prefix function ───────────────────────── */

export const salPrefix: Algorithm = {
  id: 'sal-prefix',
  title: 'The prefix function π',
  blurb: 'π[i] is the length of the longest border of s[0..i]: a proper prefix that is also a suffix. Each new π reuses the old ones.',
  legend: { window: 'the border so far', compare: 'comparing', found: 'extends', removed: 'differs', write: 'π just set' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'aabaaab' }],
  random: () => ({ s: rstr(rint(7, 10)) }),
  code: {
    pseudo: `
function prefixFunction(s)
  π[0] ← 0                                    // @init
  for i ← 1 to n − 1
    j ← π[i − 1]                              // @start
    while j > 0 and s[i] ≠ s[j]               // @cmp
      j ← π[j − 1]                            // @fall
    if s[i] = s[j]: j ← j + 1                 // @extend
    π[i] ← j                                  // @set
  return π`,
    cpp: `
vector<int> prefixFunction(const string& s) {
    int n = s.size();
    vector<int> pi(n, 0);                         // @init
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];                        // @start
        while (j > 0 && s[i] != s[j])             // @cmp
            j = pi[j - 1];                        // @fall
        if (s[i] == s[j]) j++;                    // @extend
        pi[i] = j;                                // @set
    }
    return pi;
}`,
    java: `
static int[] prefixFunction(String s) {
    int n = s.length();
    int[] pi = new int[n];                                   // @init
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];                                   // @start
        while (j > 0 && s.charAt(i) != s.charAt(j))          // @cmp
            j = pi[j - 1];                                   // @fall
        if (s.charAt(i) == s.charAt(j)) j++;                 // @extend
        pi[i] = j;                                           // @set
    }
    return pi;
}`,
    python: `
def prefix_function(s):
    n = len(s)
    pi = [0] * n                        # @init
    for i in range(1, n):
        j = pi[i - 1]                   # @start
        while j > 0 and s[i] != s[j]:   # @cmp
            j = pi[j - 1]               # @fall
        if s[i] == s[j]:
            j += 1                      # @extend
        pi[i] = j                       # @set
    return pi`,
    js: `
function prefixFunction(s) {
  const n = s.length, pi = new Array(n).fill(0);   // @init
  for (let i = 1; i < n; i++) {
    let j = pi[i - 1];                             // @start
    while (j > 0 && s[i] !== s[j])                 // @cmp
      j = pi[j - 1];                               // @fall
    if (s[i] === s[j]) j++;                        // @extend
    pi[i] = j;                                     // @set
  }
  return pi;
}`,
    c: `
void prefix_function(const char* s, int n, int* pi) {
    pi[0] = 0;                                    // @init
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];                        // @start
        while (j > 0 && s[i] != s[j])             // @cmp
            j = pi[j - 1];                        // @fall
        if (s[i] == s[j]) j++;                    // @extend
        pi[i] = j;                                // @set
    }
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 12, 2)
      const n = S.length
      const A = t.array('s', S.split(''), { label: 's' })
      const pi = t.array('pi', Array(n).fill(null) as (number | null)[], { label: 'π' })
      pi.set(0, 0)
      pi.role(0, 'write')
      t.step('init', 'π[0] = 0: a single letter has no proper prefix that is also a suffix.')
      const borders = (j: number, i: number) => {
        A.range(j > 0 ? [{ from: 0, to: j - 1, role: 'window', label: 'prefix' }, { from: i - j, to: i - 1, role: 'window', label: 'suffix' }] : [])
      }
      for (let i = 1; i < n; i++) {
        let j = pi.get(i - 1) as number
        A.clear().ptr('i', i).ptr('j', j)
        pi.clear()
        borders(j, i)
        t.step('start', `i = ${i}. The best border of s[0..${i - 1}] has length π[${i - 1}] = ${j}; try to extend it by s[${i}] = ${S[i]}.`, { i, j })
        while (j > 0 && S[i] !== S[j]) {
          A.clear().role(i, 'removed').role(j, 'compare').ptr('j', j)
          t.step('cmp', `s[${i}] = ${S[i]} differs from s[${j}] = ${S[j]}, so the border of length ${j} cannot grow.`, { i, j })
          const oj = j
          const nj = pi.get(j - 1) as number
          pi.clear().role(j - 1, 'compare')
          j = nj
          A.clear().ptr('j', j)
          borders(j, i)
          t.step('fall', `Fall back to the next shorter border: j = π[${oj - 1}] = ${j}. It is already known, so nothing is re-read.`, { i, j })
        }
        pi.clear()
        if (S[i] === S[j]) {
          A.clear().role(i, 'found').role(j, 'found')
          j++
          t.step('extend', `s[${i}] = s[${j - 1}] = ${S[i]}: the border grows to length ${j}.`, { i, j })
        } else {
          A.clear().role(i, 'removed').role(0, 'compare')
          t.step('cmp', `j = 0 and s[${i}] = ${S[i]} differs from s[0] = ${S[0]}: no border at all.`, { i, j })
        }
        pi.set(i, j)
        pi.role(i, 'write')
        borders(j, i + 1)
        t.step('set', `π[${i}] = ${j}${j ? `: "${S.slice(0, j)}" is both a prefix and a suffix of "${S.slice(0, i + 1)}"` : ''}.`, { i, j })
      }
      A.clear().range([]).ptr('i', null).ptr('j', null)
      pi.clear()
      t.step('set', `Done: π = [${(pi.values() as number[]).join(', ')}]. j rises by at most 1 per letter, so all the falls together cost at most n: O(n).`)
    }),
}

/* ───────────────────────── KMP search ───────────────────────── */

function prefixOf(P: string) {
  const pi = Array(P.length).fill(0)
  for (let i = 1; i < P.length; i++) {
    let j = pi[i - 1]
    while (j > 0 && P[i] !== P[j]) j = pi[j - 1]
    if (P[i] === P[j]) j++
    pi[i] = j
  }
  return pi
}

export const salKmp: Algorithm = {
  id: 'sal-kmp',
  title: 'KMP: slide the pattern by what you already know',
  blurb: 'The text pointer i never moves back. On a mismatch the pattern jumps so its longest matched border lines up, using π.',
  legend: { found: 'matched', compare: 'comparing', removed: 'mismatch' },
  inputs: [
    { name: 'text', label: 'Text', type: 'string', default: 'abcabcabd' },
    { name: 'pat', label: 'Pattern', type: 'string', default: 'abcabd' },
  ],
  random: () => ({ text: rstr(rint(9, 13), 'abc'), pat: rstr(rint(3, 5), 'ab') }),
  code: {
    pseudo: `
function kmp(T, P)
  π ← prefixFunction(P); j ← 0               // @init
  for i ← 0 to n − 1
    while j > 0 and T[i] ≠ P[j]
      j ← π[j − 1]                           // @fall
    if T[i] = P[j]: j ← j + 1                // @match
    if j = m
      report i − m + 1                       // @found
      j ← π[j − 1]`,
    cpp: `
vector<int> kmp(const string& T, const string& P) {
    vector<int> pi = prefixFunction(P), out;      // @init
    int n = T.size(), m = P.size(), j = 0;
    for (int i = 0; i < n; i++) {
        while (j > 0 && T[i] != P[j]) j = pi[j - 1];   // @fall
        if (T[i] == P[j]) j++;                         // @match
        if (j == m) {
            out.push_back(i - m + 1);                  // @found
            j = pi[j - 1];
        }
    }
    return out;
}`,
    java: `
static List<Integer> kmp(String T, String P) {
    int[] pi = prefixFunction(P);                              // @init
    List<Integer> out = new ArrayList<>();
    int n = T.length(), m = P.length(), j = 0;
    for (int i = 0; i < n; i++) {
        while (j > 0 && T.charAt(i) != P.charAt(j)) j = pi[j - 1]; // @fall
        if (T.charAt(i) == P.charAt(j)) j++;                       // @match
        if (j == m) {
            out.add(i - m + 1);                                    // @found
            j = pi[j - 1];
        }
    }
    return out;
}`,
    python: `
def kmp(T, P):
    pi, out, j = prefix_function(P), [], 0       # @init
    for i, ch in enumerate(T):
        while j > 0 and ch != P[j]:
            j = pi[j - 1]                        # @fall
        if ch == P[j]:
            j += 1                               # @match
        if j == len(P):
            out.append(i - len(P) + 1)           # @found
            j = pi[j - 1]
    return out`,
    js: `
function kmp(T, P) {
  const pi = prefixFunction(P), out = [];           // @init
  let j = 0;
  for (let i = 0; i < T.length; i++) {
    while (j > 0 && T[i] !== P[j]) j = pi[j - 1];   // @fall
    if (T[i] === P[j]) j++;                         // @match
    if (j === P.length) {
      out.push(i - P.length + 1);                   // @found
      j = pi[j - 1];
    }
  }
  return out;
}`,
    c: `
int kmp(const char* T, const char* P, int* pi, int* out) {
    int n = strlen(T), m = strlen(P), j = 0, k = 0;
    prefix_function(P, m, pi);                       // @init
    for (int i = 0; i < n; i++) {
        while (j > 0 && T[i] != P[j]) j = pi[j - 1]; // @fall
        if (T[i] == P[j]) j++;                       // @match
        if (j == m) {
            out[k++] = i - m + 1;                    // @found
            j = pi[j - 1];
        }
    }
    return k;
}`,
  },
  run: ({ text, pat }) =>
    trace((t) => {
      const T = word(text, 'Text', 14)
      const P = word(pat, 'Pattern', 8)
      const n = T.length
      const m = P.length
      if (m > n) throw new Error('The pattern must not be longer than the text.')
      const pv = prefixOf(P)
      const g = t.grid('G', slideRows(T, P, 0), { label: 'text on top, pattern below at shift i − j', rowLabels: ['T', 'P'], colLabels: [...Array(n).keys()].map(String) })
      const pi = t.array('pi', pv, { label: 'π of the pattern' })
      const meter = t.meter('cmp', 'letter comparisons', [
        { label: 'n + m', value: n + m },
        { label: '(n−m+1)·m', value: (n - m + 1) * m },
      ])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the letters
      let cmps = 0
      let j = 0
      let hits = 0
      const keep = (s: number, k: number) => {
        g.clear()
        for (let c = 0; c < k; c++) g.role(0, s + c, 'found').role(1, s + c, 'found')
      }
      t.step('init', `π of "${P}" is [${pv.join(', ')}]. j counts how many pattern letters currently match; it starts at 0.`, { i: 0, j })
      for (let i = 0; i < n; i++) {
        while (j > 0 && T[i] !== P[j]) {
          cmps++
          meter.add()
          g.rows = slideRows(T, P, i - j)
          keep(i - j, j)
          g.role(0, i, 'removed').role(1, i, 'compare')
          pi.clear().role(j - 1, 'compare')
          t.step('fall', `T[${i}] = ${T[i]} but P[${j}] = ${P[j]}. The last ${j} letters "${P.slice(0, j)}" matched, and their longest border is π[${j - 1}] = ${pv[j - 1]}.`, { i, j, comparisons: cmps })
          j = pv[j - 1]
          g.rows = slideRows(T, P, i - j)
          keep(i - j, j)
          pi.clear()
          t.step('fall', `Slide the pattern so that border lines up: j = ${j}. i stays at ${i}; no text letter is read twice.`, { i, j, comparisons: cmps })
        }
        cmps++
        meter.add()
        g.rows = slideRows(T, P, i - j)
        keep(i - j, j)
        pi.clear()
        if (T[i] === P[j]) {
          g.role(0, i, 'found').role(1, i, 'found')
          j++
          t.step('match', `T[${i}] = P[${j - 1}] = ${T[i]}: now ${j} letter${j > 1 ? 's' : ''} match.`, { i, j, comparisons: cmps })
        } else {
          g.role(0, i, 'removed').role(1, i, 'compare')
          t.step('match', `T[${i}] = ${T[i]} differs from P[0] = ${P[0]}: nothing matches; move to the next text letter.`, { i, j, comparisons: cmps })
        }
        if (j === m) {
          hits++
          g.clear()
          for (let c = i - m + 1; c <= i; c++) g.role(0, c, 'found').role(1, c, 'found')
          t.step('found', `All ${m} letters match: an occurrence starts at ${i - m + 1}. Continue from the border, j = π[${m - 1}] = ${pv[m - 1]}.`, { i, j, found: hits, comparisons: cmps })
          j = pv[m - 1]
        }
      }
      g.clear()
      t.step('found', `Done: ${hits} occurrence${hits === 1 ? '' : 's'}, ${cmps} comparisons. KMP never makes more than 2n of them.`, { found: hits, comparisons: cmps })
    }),
}

/* ───────────────────────── The border chain ───────────────────────── */

export const salBorders: Algorithm = {
  id: 'sal-borders',
  title: 'Every border, from the longest down',
  blurb: 'The borders of s are π[n−1], then π of that, and so on to 0. Each one is a period: n − border.',
  legend: { window: 'border', found: 'border found' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'abacabaabacaba' }],
  random: () => ({ s: (() => { const b = rstr(rint(2, 4)); return (b + rstr(rint(0, 2)) + b + b).slice(0, 14) })() }),
  code: {
    pseudo: `
function borders(s)
  π ← prefixFunction(s)                  // @init
  b ← π[n − 1]
  while b > 0
    report b   (period n − b)            // @border
    b ← π[b − 1]                         // @next
  // only the empty border is left       // @done`,
    cpp: `
vector<int> borders(const string& s) {
    vector<int> pi = prefixFunction(s), out;   // @init
    int b = pi[s.size() - 1];
    while (b > 0) {
        out.push_back(b);                      // @border
        b = pi[b - 1];                         // @next
    }
    return out;                                // @done
}`,
    java: `
static List<Integer> borders(String s) {
    int[] pi = prefixFunction(s);              // @init
    List<Integer> out = new ArrayList<>();
    int b = pi[s.length() - 1];
    while (b > 0) {
        out.add(b);                            // @border
        b = pi[b - 1];                         // @next
    }
    return out;                                // @done
}`,
    python: `
def borders(s):
    pi = prefix_function(s)                    # @init
    out, b = [], pi[-1]
    while b > 0:
        out.append(b)                          # @border
        b = pi[b - 1]                          # @next
    return out                                 # @done`,
    js: `
function borders(s) {
  const pi = prefixFunction(s), out = [];      // @init
  let b = pi[s.length - 1];
  while (b > 0) {
    out.push(b);                               // @border
    b = pi[b - 1];                             // @next
  }
  return out;                                  // @done
}`,
    c: `
int borders(const char* s, int n, int* pi, int* out) {
    prefix_function(s, n, pi);                 // @init
    int b = pi[n - 1], k = 0;
    while (b > 0) {
        out[k++] = b;                          // @border
        b = pi[b - 1];                         // @next
    }
    return k;                                  // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 16, 2)
      const n = S.length
      const pv = prefixOf(S)
      const A = t.array('s', S.split(''), { label: 's' })
      const pi = t.array('pi', pv, { label: 'π' })
      pi.role(n - 1, 'active')
      t.step('init', `Compute π once. The longest border of the whole string is π[${n - 1}] = ${pv[n - 1]}.`, { n })
      let b = pv[n - 1]
      const found: number[] = []
      while (b > 0) {
        found.push(b)
        A.clear().range([
          { from: 0, to: b - 1, role: 'window', label: 'prefix' },
          { from: n - b, to: n - 1, role: 'found', label: 'suffix' },
        ])
        pi.clear()
        t.step('border', `"${S.slice(0, b)}" (length ${b}) is a border, so the string repeats with period ${n} − ${b} = ${n - b}.`, { b, period: n - b })
        const nb = pv[b - 1]
        pi.clear().role(b - 1, 'active')
        t.step('next', `A border of a border is a border. The next shorter one is π[${b - 1}] = ${nb}.`, { b: nb })
        b = nb
      }
      A.clear().range([])
      pi.clear()
      t.step('done', found.length ? `All borders: ${found.join(', ')}. All periods: ${found.map((x) => n - x).join(', ')} and ${n}.` : `No border except the empty one, so the only period is ${n}.`)
    }),
}

/* ───────────────────────── Z-function ───────────────────────── */

export const salZ: Algorithm = {
  id: 'sal-z',
  title: 'The Z-function and its Z-box',
  blurb: 'z[i] is how far s[i..] agrees with the start of s. The Z-box [l, r) is the rightmost match found so far; inside it, answers are copied, not recomputed.',
  legend: { window: 'Z-box [l, r)', compare: 'copied from', found: 'extends', removed: 'stops', write: 'z just set' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'aabxaabxcaab' }],
  random: () => ({ s: rstr(rint(8, 12)) }),
  code: {
    pseudo: `
function zFunction(s)
  z[0] ← n; l ← 0; r ← 0                    // @init
  for i ← 1 to n − 1
    if i < r: z[i] ← min(r − i, z[i − l])   // @copy
    while i + z[i] < n and s[z[i]] = s[i + z[i]]
      z[i] ← z[i] + 1                       // @extend
    if i + z[i] > r: l ← i; r ← i + z[i]    // @box
  return z                                  // @done`,
    cpp: `
vector<int> zFunction(const string& s) {
    int n = s.size(), l = 0, r = 0;
    vector<int> z(n, 0); z[0] = n;                     // @init
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);        // @copy
        while (i + z[i] < n && s[z[i]] == s[i + z[i]])
            z[i]++;                                    // @extend
        if (i + z[i] > r) { l = i; r = i + z[i]; }     // @box
    }
    return z;                                          // @done
}`,
    java: `
static int[] zFunction(String s) {
    int n = s.length(), l = 0, r = 0;
    int[] z = new int[n]; z[0] = n;                           // @init
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = Math.min(r - i, z[i - l]);          // @copy
        while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i]))
            z[i]++;                                           // @extend
        if (i + z[i] > r) { l = i; r = i + z[i]; }            // @box
    }
    return z;                                                 // @done
}`,
    python: `
def z_function(s):
    n = len(s)
    z = [0] * n; z[0] = n; l = r = 0            # @init
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])         # @copy
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1                           # @extend
        if i + z[i] > r:
            l, r = i, i + z[i]                  # @box
    return z                                    # @done`,
    js: `
function zFunction(s) {
  const n = s.length, z = new Array(n).fill(0);
  z[0] = n; let l = 0, r = 0;                          // @init
  for (let i = 1; i < n; i++) {
    if (i < r) z[i] = Math.min(r - i, z[i - l]);       // @copy
    while (i + z[i] < n && s[z[i]] === s[i + z[i]])
      z[i]++;                                          // @extend
    if (i + z[i] > r) { l = i; r = i + z[i]; }         // @box
  }
  return z;                                            // @done
}`,
    c: `
void z_function(const char* s, int n, int* z) {
    int l = 0, r = 0;
    for (int i = 0; i < n; i++) z[i] = 0;
    z[0] = n;                                          // @init
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = (r - i < z[i - l]) ? r - i : z[i - l];   // @copy
        while (i + z[i] < n && s[z[i]] == s[i + z[i]])
            z[i]++;                                    // @extend
        if (i + z[i] > r) { l = i; r = i + z[i]; }     // @box
    }
}                                                      // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 16, 2)
      const n = S.length
      const A = t.array('s', S.split(''), { label: 's' })
      const z = t.array('z', Array(n).fill(null) as (number | null)[], { label: 'z' })
      const meter = t.meter('cmp', 'letter comparisons', [{ label: '2n', value: 2 * n }])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the letters
      let cmps = 0
      let l = 0
      let r = 0
      z.set(0, n)
      z.role(0, 'write')
      t.step('init', `z[0] = ${n} by convention (the whole string matches itself). The Z-box [l, r) starts empty.`, { l, r })
      const box = () => A.range(r > l ? [{ from: l, to: r - 1, role: 'window', label: 'Z-box' }] : [])
      for (let i = 1; i < n; i++) {
        let zi = 0
        A.clear().ptr('i', i)
        z.clear()
        box()
        if (i < r) {
          zi = Math.min(r - i, z.get(i - l) as number)
          z.role(i - l, 'compare')
          z.set(i, zi)
          z.role(i, 'write')
          A.role(i - l, 'compare')
          t.step('copy', `i = ${i} lies inside the Z-box [${l}, ${r}), which equals s[0..${r - l - 1}]. So s[${i}..] starts like s[${i - l}..]: copy z[${i - l}] = ${z.get(i - l)}, capped by r − i = ${r - i}. z[${i}] starts at ${zi}.`, { i, l, r, 'z[i]': zi })
        } else z.set(i, 0)
        while (i + zi < n && S[zi] === S[i + zi]) {
          cmps++
          meter.add()
          A.clear().role(zi, 'found').role(i + zi, 'found')
          zi++
          z.clear().set(i, zi)
          z.role(i, 'write')
          t.step('extend', `s[${zi - 1}] = s[${i + zi - 1}] = ${S[zi - 1]}: z[${i}] grows to ${zi}.`, { i, l, r, 'z[i]': zi })
        }
        if (i + zi < n) {
          cmps++
          meter.add()
          A.clear().role(zi, 'removed').role(i + zi, 'compare')
          z.clear().role(i, 'write')
          t.step('extend', `s[${zi}] = ${S[zi]} but s[${i + zi}] = ${S[i + zi]}: the match stops. z[${i}] = ${zi}.`, { i, l, r, 'z[i]': zi })
        }
        if (i + zi > r) {
          l = i
          r = i + zi
          A.clear()
          box()
          t.step('box', `The match reaches ${r}, past the old box: the Z-box becomes [${l}, ${r}).`, { i, l, r, 'z[i]': zi })
        }
      }
      A.clear().ptr('i', null)
      z.clear()
      t.step('done', `z = [${(z.values() as number[]).join(', ')}] with ${cmps} comparisons. r only moves right, so the work is O(n).`, { l, r })
    }),
}

export const algorithms1 = [salNaive, salPrefix, salKmp, salBorders, salZ]
