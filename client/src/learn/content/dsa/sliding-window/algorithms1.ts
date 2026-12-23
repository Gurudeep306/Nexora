import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Sliding window, part 1: fixed windows (why sliding beats re-adding, the best
 * block of k, vowels in every window, a window on a ring) and variable windows
 * (shortest block with sum ≥ S, longest run of ones with k flips).
 */

export const nums = (v: unknown, lo = 1, hi = 12, min = -999) => {
  const a = v as number[]
  if (!Array.isArray(a) || a.length < lo || a.length > hi) throw new Error(`Give ${lo} to ${hi} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || x < min || x > 999)) throw new Error(`Use whole numbers between ${min} and 999.`)
  return a
}

export const int = (v: unknown, name: string, lo: number, hi: number) => {
  const x = Number(v)
  if (!Number.isInteger(x) || x < lo || x > hi) throw new Error(`${name} must be a whole number from ${lo} to ${hi}.`)
  return x
}

export const text = (v: unknown, max = 14) => {
  const s = String(v ?? '').trim()
  if (!s.length || s.length > max) throw new Error(`Give 1 to ${max} characters.`)
  return s
}

const bits = (v: unknown) => {
  const a = nums(v, 2, 12, 0)
  if (a.some((x) => x !== 0 && x !== 1)) throw new Error('Use only 0 and 1.')
  return a
}

/* ───────────────────────── Fixed window: re-add or slide ───────────────────────── */

export const swBruteVsSlide: Algorithm = {
  id: 'sw-brute-vs-slide',
  title: 'Every window sum: re-add k values, or add one and drop one',
  blurb: 'Neighbouring windows share k − 1 values. Re-adding them costs k per window; sliding costs 2. The two counters show the difference.',
  legend: { window: 'the current window', active: 'value entering', removed: 'value leaving' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '4 2 7 1 8 3 5 6 2 9', maxLen: 12 },
    { name: 'k', label: 'Window size k', type: 'number', default: '4', min: 1, max: 8 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 12), 1, 9)), k: String(rint(3, 5)) }),
  code: {
    pseudo: `
function windowSums(a, k)
  s ← a[0] + a[1] + … + a[k − 1]          // @first
  for r ← k to n − 1
    s ← s + a[r] − a[r − k]                // @window
  // re-adding every window instead: k work each, O(n·k) in total
  return                                   // @done`,
    cpp: `
vector<long long> windowSums(const vector<int>& a, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];             // @first
    vector<long long> out{s};
    for (int r = k; r < (int)a.size(); r++) {
        s += a[r] - a[r - k];                          // @window
        out.push_back(s);
    }
    return out;                                        // @done
}`,
    java: `
static long[] windowSums(int[] a, int k) {
    long s = 0;
    for (int i = 0; i < k; i++) s += a[i];             // @first
    long[] out = new long[a.length - k + 1];
    out[0] = s;
    for (int r = k; r < a.length; r++) {
        s += a[r] - a[r - k];                          // @window
        out[r - k + 1] = s;
    }
    return out;                                        // @done
}`,
    python: `
def window_sums(a, k):
    s = sum(a[:k])                          # @first
    out = [s]
    for r in range(k, len(a)):
        s += a[r] - a[r - k]                # @window
        out.append(s)
    return out                              # @done`,
    js: `
function windowSums(a, k) {
  let s = 0;
  for (let i = 0; i < k; i++) s += a[i];               // @first
  const out = [s];
  for (let r = k; r < a.length; r++) {
    s += a[r] - a[r - k];                              // @window
    out.push(s);
  }
  return out;                                          // @done
}`,
    c: `
void window_sums(const int *a, int n, int k, long long *out) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];             // @first
    out[0] = s;
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];                          // @window
        out[r - k + 1] = s;
    }
}                                                      // @done`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      const n = a.length
      const K = int(k, 'k', 1, n)
      const A = t.array('a', a, { label: 'a' })
      let brute = 0
      let slide = 0
      let s = 0
      for (let i = 0; i < K; i++) s += a[i]
      brute += K
      slide += K
      A.ptr('l', 0).ptr('r', K - 1).range([{ from: 0, to: K - 1, role: 'window', label: `sum ${s}` }])
      t.step('first', `The first window a[0..${K - 1}] costs ${K} additions either way: sum ${s}.`, { l: 0, r: K - 1, sum: s, 're-adding work': brute, 'sliding work': slide })
      for (let r = K; r < n; r++) {
        const out = a[r - K]
        s += a[r] - out
        brute += K
        slide += 2
        A.clear().ptr('l', r - K + 1).ptr('r', r).role(r, 'active').role(r - K, 'removed')
        A.range([{ from: r - K + 1, to: r, role: 'window', label: `sum ${s}` }])
        t.step('window', `Slide: add a[${r}] = ${a[r]}, drop a[${r - K}] = ${out}, sum ${s}. Re-adding would cost ${K} more (total ${brute}); sliding cost 2 (total ${slide}).`, { l: r - K + 1, r, sum: s, 're-adding work': brute, 'sliding work': slide })
      }
      A.clear().ptr('l', null).ptr('r', null).range([])
      const windows = n - K + 1
      t.step('done', `${windows} window${windows === 1 ? '' : 's'}: re-adding did ${brute} operations (about n · k), sliding did ${slide} (about 2n). With n = 10⁵ and k = 10⁴ that is 10⁹ against 2·10⁵.`, { windows, 're-adding work': brute, 'sliding work': slide })
    }),
}

/* ───────────────────────── Fixed window: best block of k ───────────────────────── */

export const swFixedSum: Algorithm = {
  id: 'sw-fixed-sum',
  title: 'Best block of k: slide the window and keep the largest sum',
  blurb: 'Build the first window once, then every slide adds the value entering on the right and drops the one leaving on the left. O(n) for any k.',
  legend: { window: 'the current window', best: 'best window so far', active: 'value entering', removed: 'value leaving' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '2 -1 3 4 -2 6 -5 1 4', maxLen: 12 },
    { name: 'k', label: 'Window size k', type: 'number', default: '3', min: 1, max: 8 },
  ],
  random: () => ({ arr: list(rarr(rint(7, 11), -6, 9)), k: String(rint(2, 4)) }),
  code: {
    pseudo: `
function bestBlock(a, k)
  s ← a[0] + … + a[k − 1]; best ← s       // @first
  for r ← k to n − 1
    s ← s + a[r] − a[r − k]                // @slide
    best ← max(best, s)                    // @slide
  return best                              // @done`,
    cpp: `
long long bestBlock(const vector<int>& a, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;                                // @first
    for (int r = k; r < (int)a.size(); r++) {
        s += a[r] - a[r - k];                          // @slide
        best = max(best, s);                           // @slide
    }
    return best;                                       // @done
}`,
    java: `
static long bestBlock(int[] a, int k) {
    long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long best = s;                                     // @first
    for (int r = k; r < a.length; r++) {
        s += a[r] - a[r - k];                          // @slide
        best = Math.max(best, s);                      // @slide
    }
    return best;                                       // @done
}`,
    python: `
def best_block(a, k):
    s = sum(a[:k])
    best = s                                # @first
    for r in range(k, len(a)):
        s += a[r] - a[r - k]                # @slide
        best = max(best, s)                 # @slide
    return best                             # @done`,
    js: `
function bestBlock(a, k) {
  let s = 0;
  for (let i = 0; i < k; i++) s += a[i];
  let best = s;                                        // @first
  for (let r = k; r < a.length; r++) {
    s += a[r] - a[r - k];                              // @slide
    best = Math.max(best, s);                          // @slide
  }
  return best;                                         // @done
}`,
    c: `
long long best_block(const int *a, int n, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;                                // @first
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];                          // @slide
        if (s > best) best = s;                        // @slide
    }
    return best;                                       // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = nums(arr, 1, 12)
      const n = a.length
      const K = int(k, 'k', 1, n)
      const A = t.array('a', a, { label: 'a' })
      let s = 0
      for (let i = 0; i < K; i++) s += a[i]
      let best = s
      let bl = 0
      A.ptr('l', 0).ptr('r', K - 1).range([{ from: 0, to: K - 1, role: 'window', label: `sum ${s}` }])
      t.step('first', `Build the first window once: a[0..${K - 1}] adds to ${s}. It is the best so far.`, { l: 0, r: K - 1, sum: s, best })
      for (let r = K; r < n; r++) {
        const l = r - K + 1
        const out = a[r - K]
        s += a[r] - out
        const better = s > best
        if (better) {
          best = s
          bl = l
        }
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active').role(r - K, 'removed')
        const ranges: { from: number; to: number; role: 'window' | 'best'; label?: string }[] = [{ from: l, to: r, role: 'window', label: `sum ${s}` }]
        if (!better) ranges.push({ from: bl, to: bl + K - 1, role: 'best', label: `best ${best}` })
        A.range(ranges)
        t.step('slide', `Add a[${r}] = ${a[r]}, drop a[${r - K}] = ${out}: sum ${s}. ${better ? `A new best, ${best}.` : `The best stays ${best}.`}`, { l, r, sum: s, best })
      }
      A.clear().ptr('l', null).ptr('r', null).range([{ from: bl, to: bl + K - 1, role: 'best', label: `best ${best}` }])
      t.step('done', `The best block of ${K} is a[${bl}..${bl + K - 1}] with sum ${best}. One pass, two operations per slide: O(n).`, { best })
    }),
}

/* ───────────────────────── Fixed window: vowels in every window ───────────────────────── */

const VOW = new Set(['a', 'e', 'i', 'o', 'u'])

export const swVowels: Algorithm = {
  id: 'sw-vowels',
  title: 'Most vowels in any k letters: a window that keeps a count',
  blurb: 'The window does not need a sum; any count that can be updated when one letter enters and one leaves works the same way.',
  legend: { window: 'the current window', found: 'a vowel', active: 'letter entering', removed: 'letter leaving' },
  inputs: [
    { name: 's', label: 'Text (lowercase)', type: 'string', default: 'abciiidef' },
    { name: 'k', label: 'Window size k', type: 'number', default: '3', min: 1, max: 8 },
  ],
  random: () => ({ s: ['leetcode', 'rhythms', 'weallloveyou', 'aeiouxyz', 'tryhard', 'queueing', 'education'][rint(0, 6)], k: String(rint(2, 4)) }),
  code: {
    pseudo: `
function mostVowels(s, k)
  c ← number of vowels in s[0..k − 1]; best ← c     // @first
  for r ← k to n − 1
    c ← c + isVowel(s[r]) − isVowel(s[r − k])        // @slide
    best ← max(best, c)                              // @slide
  return best                                        // @done`,
    cpp: `
int mostVowels(const string& s, int k) {
    auto v = [](char ch) { return string("aeiou").find(ch) != string::npos; };
    int c = 0;
    for (int i = 0; i < k; i++) c += v(s[i]);
    int best = c;                                      // @first
    for (int r = k; r < (int)s.size(); r++) {
        c += v(s[r]) - v(s[r - k]);                    // @slide
        best = max(best, c);                           // @slide
    }
    return best;                                       // @done
}`,
    java: `
static int mostVowels(String s, int k) {
    int c = 0;
    for (int i = 0; i < k; i++) c += v(s.charAt(i));
    int best = c;                                      // @first
    for (int r = k; r < s.length(); r++) {
        c += v(s.charAt(r)) - v(s.charAt(r - k));      // @slide
        best = Math.max(best, c);                      // @slide
    }
    return best;                                       // @done
}
static int v(char ch) { return "aeiou".indexOf(ch) >= 0 ? 1 : 0; }`,
    python: `
def most_vowels(s, k):
    v = lambda ch: ch in 'aeiou'
    c = sum(v(ch) for ch in s[:k])
    best = c                                # @first
    for r in range(k, len(s)):
        c += v(s[r]) - v(s[r - k])          # @slide
        best = max(best, c)                 # @slide
    return best                             # @done`,
    js: `
function mostVowels(s, k) {
  const v = (ch) => ('aeiou'.includes(ch) ? 1 : 0);
  let c = 0;
  for (let i = 0; i < k; i++) c += v(s[i]);
  let best = c;                                        // @first
  for (let r = k; r < s.length; r++) {
    c += v(s[r]) - v(s[r - k]);                        // @slide
    best = Math.max(best, c);                          // @slide
  }
  return best;                                         // @done
}`,
    c: `
static int v(char ch) { return strchr("aeiou", ch) != NULL && ch != 0; }
int most_vowels(const char *s, int n, int k) {
    int c = 0;
    for (int i = 0; i < k; i++) c += v(s[i]);
    int best = c;                                      // @first
    for (int r = k; r < n; r++) {
        c += v(s[r]) - v(s[r - k]);                    // @slide
        if (c > best) best = c;                        // @slide
    }
    return best;                                       // @done
}`,
  },
  run: ({ s, k }) =>
    trace((t) => {
      const str = text(s).toLowerCase()
      const ch = [...str]
      const n = ch.length
      const K = int(k, 'k', 1, n)
      const A = t.array('s', ch, { label: 's', dense: true })
      const isV = (i: number) => (VOW.has(ch[i]) ? 1 : 0)
      const paint = (skip: number[]) => {
        for (let i = 0; i < n; i++) if (isV(i) && !skip.includes(i)) A.role(i, 'found')
      }
      let c = 0
      for (let i = 0; i < K; i++) c += isV(i)
      let best = c
      paint([])
      A.ptr('l', 0).ptr('r', K - 1).range([{ from: 0, to: K - 1, role: 'window', label: `${c} vowel${c === 1 ? '' : 's'}` }])
      t.step('first', `Count the vowels in the first ${K} letters "${ch.slice(0, K).join('')}": ${c}.`, { l: 0, r: K - 1, vowels: c, best })
      for (let r = K; r < n; r++) {
        const l = r - K + 1
        const inV = isV(r)
        const outV = isV(r - K)
        c += inV - outV
        best = Math.max(best, c)
        A.clear()
        paint([r, r - K])
        A.ptr('l', l).ptr('r', r).role(r, 'active').role(r - K, 'removed')
        A.range([{ from: l, to: r, role: 'window', label: `${c} vowel${c === 1 ? '' : 's'}` }])
        const what = inV && outV ? `Vowel '${ch[r]}' enters and vowel '${ch[r - K]}' leaves: no change` : inV ? `Vowel '${ch[r]}' enters, '${ch[r - K]}' leaves: +1` : outV ? `'${ch[r]}' enters, vowel '${ch[r - K]}' leaves: −1` : `'${ch[r]}' enters, '${ch[r - K]}' leaves: no change`
        t.step('slide', `${what}, count ${c}. Best ${best}.`, { l, r, vowels: c, best })
      }
      A.clear().ptr('l', null).ptr('r', null).range([])
      paint([])
      t.step('done', `The most vowels in any ${K} consecutive letters is ${best}. The count changed by at most 1 per slide, so each step cost O(1).`, { best })
    }),
}

/* ───────────────────────── Fixed window on a ring: group the ones ───────────────────────── */

export const swCircular: Algorithm = {
  id: 'sw-circular',
  title: 'Group all the 1s on a ring: a window as wide as the number of ones',
  blurb: 'If there are m ones, they end up in some block of m seats. The swaps needed for a block are the zeros inside it, so slide a window of size m round the ring and keep the fewest zeros.',
  legend: { window: 'the block of m seats', found: 'a 1', active: 'seat entering', removed: 'seat leaving' },
  inputs: [{ name: 'arr', label: 'Seats (0 or 1), in a ring', type: 'array', default: '1 0 1 0 0 1 1 0 1', maxLen: 12 }],
  random: () => {
    const n = rint(7, 11)
    const a = rarr(n, 0, 1)
    if (!a.includes(1)) a[0] = 1
    return { arr: list(a) }
  },
  code: {
    pseudo: `
function minSwaps(a)
  m ← number of 1s in a                              // @count
  z ← zeros in a[0..m − 1]; best ← z                 // @first
  for s ← 1 to n − 1                                 // window a[s..s + m − 1] mod n
    z ← z + (a[(s + m − 1) mod n] = 0) − (a[s − 1] = 0)   // @slide
    best ← min(best, z)                              // @slide
  return best                                        // @done`,
    cpp: `
int minSwaps(const vector<int>& a) {
    int n = a.size(), m = count(a.begin(), a.end(), 1);   // @count
    if (m == 0) return 0;
    int z = 0;
    for (int i = 0; i < m; i++) z += a[i] == 0;
    int best = z;                                      // @first
    for (int s = 1; s < n; s++) {
        z += (a[(s + m - 1) % n] == 0) - (a[s - 1] == 0);   // @slide
        best = min(best, z);                           // @slide
    }
    return best;                                       // @done
}`,
    java: `
static int minSwaps(int[] a) {
    int n = a.length, m = 0;
    for (int x : a) m += x;                            // @count
    if (m == 0) return 0;
    int z = 0;
    for (int i = 0; i < m; i++) z += a[i] == 0 ? 1 : 0;
    int best = z;                                      // @first
    for (int s = 1; s < n; s++) {
        z += (a[(s + m - 1) % n] == 0 ? 1 : 0) - (a[s - 1] == 0 ? 1 : 0);   // @slide
        best = Math.min(best, z);                      // @slide
    }
    return best;                                       // @done
}`,
    python: `
def min_swaps(a):
    n, m = len(a), sum(a)                   # @count
    if m == 0:
        return 0
    z = a[:m].count(0)
    best = z                                # @first
    for s in range(1, n):
        z += (a[(s + m - 1) % n] == 0) - (a[s - 1] == 0)   # @slide
        best = min(best, z)                 # @slide
    return best                             # @done`,
    js: `
function minSwaps(a) {
  const n = a.length, m = a.reduce((x, y) => x + y, 0);   // @count
  if (m === 0) return 0;
  let z = 0;
  for (let i = 0; i < m; i++) z += a[i] === 0 ? 1 : 0;
  let best = z;                                        // @first
  for (let s = 1; s < n; s++) {
    z += (a[(s + m - 1) % n] === 0) - (a[s - 1] === 0);   // @slide
    best = Math.min(best, z);                          // @slide
  }
  return best;                                         // @done
}`,
    c: `
int min_swaps(const int *a, int n) {
    int m = 0;
    for (int i = 0; i < n; i++) m += a[i];             // @count
    if (m == 0) return 0;
    int z = 0;
    for (int i = 0; i < m; i++) z += a[i] == 0;
    int best = z;                                      // @first
    for (int s = 1; s < n; s++) {
        z += (a[(s + m - 1) % n] == 0) - (a[s - 1] == 0);   // @slide
        if (z < best) best = z;                        // @slide
    }
    return best;                                       // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = bits(arr)
      const n = a.length
      const m = a.reduce((x, y) => x + y, 0)
      if (m === 0) throw new Error('Put at least one 1 in the ring.')
      const A = t.array('a', a, { label: 'a (a ring: the end joins the start)', dense: true })
      const paint = (skip: number[]) => {
        for (let i = 0; i < n; i++) if (a[i] === 1 && !skip.includes(i)) A.role(i, 'found')
      }
      const ranges = (s: number, label: string) => {
        const e = s + m - 1
        if (e < n) return [{ from: s, to: e, role: 'window' as const, label }]
        return [
          { from: s, to: n - 1, role: 'window' as const, label },
          { from: 0, to: e - n, role: 'window' as const },
        ]
      }
      paint([])
      t.step('count', `There are m = ${m} ones. Grouped together they fill some block of ${m} seats in a row, possibly wrapping past the end.`, { m })
      let z = 0
      for (let i = 0; i < m; i++) z += a[i] === 0 ? 1 : 0
      let best = z
      let bs = 0
      A.ptr('s', 0).range(ranges(0, `${z} zero${z === 1 ? '' : 's'}`))
      t.step('first', `Block a[0..${m - 1}] holds ${z} zero${z === 1 ? '' : 's'}. Each zero must swap with a 1 from outside, so this block needs ${z} swap${z === 1 ? '' : 's'}.`, { m, s: 0, zeros: z, best })
      if (m < n) {
        for (let s = 1; s < n; s++) {
          const inI = (s + m - 1) % n
          const outI = s - 1
          z += (a[inI] === 0 ? 1 : 0) - (a[outI] === 0 ? 1 : 0)
          if (z < best) {
            best = z
            bs = s
          }
          A.clear()
          paint([inI, outI])
          A.ptr('s', s).role(inI, 'active').role(outI, 'removed').range(ranges(s, `${z} zero${z === 1 ? '' : 's'}`))
          t.step('slide', `Seat ${inI} enters${inI < s ? ' (wrapping round)' : ''}, seat ${outI} leaves: ${z} zero${z === 1 ? '' : 's'} inside. Fewest so far ${best}.`, { m, s, zeros: z, best })
        }
      }
      A.clear().ptr('s', null)
      paint([])
      A.range(ranges(bs, `${best} swap${best === 1 ? '' : 's'}`))
      t.step('done', `The best block starts at seat ${bs}: ${best} swap${best === 1 ? '' : 's'} ${best === 1 ? 'groups' : 'group'} all ${m} ones. Indices mod n made the ring a plain fixed window, O(n).`, { best })
    }),
}

/* ───────────────────────── Variable window: shortest block with sum ≥ S ───────────────────────── */

export const swMinLen: Algorithm = {
  id: 'sw-min-len',
  title: 'Shortest block with sum ≥ S: grow on the right, shrink on the left',
  blurb: 'With positive values a longer window has a bigger sum. Grow until the sum reaches S, then shrink from the left as long as it stays there, recording each length.',
  legend: { window: 'the current window', active: 'value just added', removed: 'value just dropped', best: 'shortest so far' },
  inputs: [
    { name: 'arr', label: 'Positive values', type: 'array', default: '2 3 1 2 4 3', maxLen: 12 },
    { name: 'S', label: 'Target S', type: 'number', default: '7', min: 1, max: 999 },
  ],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 6)), S: String(rint(6, 14)) }),
  code: {
    pseudo: `
function shortest(a, S)
  l ← 0; s ← 0; best ← ∞
  for r ← 0 to n − 1
    s ← s + a[r]                                 // @grow
    while s ≥ S
      best ← min(best, r − l + 1)                // @shrink
      s ← s − a[l]; l ← l + 1                    // @shrink
  return best (0 if still ∞)                     // @done`,
    cpp: `
int shortest(const vector<int>& a, long long S) {
    int l = 0, best = INT_MAX;
    long long s = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        s += a[r];                                     // @grow
        while (s >= S) {
            best = min(best, r - l + 1);               // @shrink
            s -= a[l++];                               // @shrink
        }
    }
    return best == INT_MAX ? 0 : best;                 // @done
}`,
    java: `
static int shortest(int[] a, long S) {
    int l = 0, best = Integer.MAX_VALUE;
    long s = 0;
    for (int r = 0; r < a.length; r++) {
        s += a[r];                                     // @grow
        while (s >= S) {
            best = Math.min(best, r - l + 1);          // @shrink
            s -= a[l++];                               // @shrink
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;       // @done
}`,
    python: `
def shortest(a, S):
    l, s, best = 0, 0, float('inf')
    for r, x in enumerate(a):
        s += x                              # @grow
        while s >= S:
            best = min(best, r - l + 1)     # @shrink
            s -= a[l]                       # @shrink
            l += 1                          # @shrink
    return 0 if best == float('inf') else best   # @done`,
    js: `
function shortest(a, S) {
  let l = 0, s = 0, best = Infinity;
  for (let r = 0; r < a.length; r++) {
    s += a[r];                                         // @grow
    while (s >= S) {
      best = Math.min(best, r - l + 1);                // @shrink
      s -= a[l++];                                     // @shrink
    }
  }
  return best === Infinity ? 0 : best;                 // @done
}`,
    c: `
int shortest(const int *a, int n, long long S) {
    int l = 0, best = n + 1;
    long long s = 0;
    for (int r = 0; r < n; r++) {
        s += a[r];                                     // @grow
        while (s >= S) {
            if (r - l + 1 < best) best = r - l + 1;    // @shrink
            s -= a[l++];                               // @shrink
        }
    }
    return best == n + 1 ? 0 : best;                   // @done
}`,
  },
  run: ({ arr, S }) =>
    trace((t) => {
      const a = nums(arr, 1, 12, 1)
      const n = a.length
      const T = int(S, 'S', 1, 99999)
      const A = t.array('a', a, { label: 'a' })
      let l = 0
      let s = 0
      let best = Infinity
      let bl = -1
      const bestR = () => (bl >= 0 ? [{ from: bl, to: bl + best - 1, role: 'best' as const, label: `best ${best}` }] : [])
      for (let r = 0; r < n; r++) {
        s += a[r]
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        A.range([{ from: l, to: r, role: 'window', label: `sum ${s}` }, ...bestR()])
        t.step('grow', `Add a[${r}] = ${a[r]}: sum ${s} ${s >= T ? `≥ ${T}, so start shrinking.` : `< ${T}, keep growing.`}`, { l, r, sum: s, best: best === Infinity ? '∞' : best })
        while (s >= T) {
          const len = r - l + 1
          if (len < best) {
            best = len
            bl = l
          }
          const dropped = a[l]
          s -= dropped
          A.clear().role(l, 'removed')
          l++
          A.ptr('l', l).ptr('r', r)
          A.range([...(l <= r ? [{ from: l, to: r, role: 'window' as const, label: `sum ${s}` }] : []), ...bestR()])
          t.step('shrink', `a[${l - 1}..${r}] has sum ${s + dropped} ≥ ${T}, length ${len}: record it (best ${best}). Drop a[${l - 1}] = ${dropped}: sum ${s}${s >= T ? `, still ≥ ${T}.` : `, below ${T} again.`}`, { l, r, sum: s, best })
        }
      }
      A.clear().ptr('l', null).ptr('r', null).range(bestR())
      t.step('done', best === Infinity ? `No block reaches ${T}: the answer is 0.` : `The shortest block with sum ≥ ${T} has length ${best}. Each index entered once and left once: O(n).`, { best: best === Infinity ? 0 : best })
    }),
}

/* ───────────────────────── Variable window: longest ones with k flips ───────────────────────── */

export const swFlips: Algorithm = {
  id: 'sw-flips',
  title: 'Longest run of 1s with at most k flips: a window with at most k zeros',
  blurb: 'Flipping k zeros means finding the longest window that contains at most k zeros. Grow on the right; when a (k + 1)-th zero gets in, shrink from the left until one zero leaves.',
  legend: { window: 'valid window (≤ k zeros)', active: 'value just added', removed: 'value just dropped', best: 'longest so far' },
  inputs: [
    { name: 'arr', label: 'Bits (0 or 1)', type: 'array', default: '1 1 0 0 1 1 1 0 1 1', maxLen: 12 },
    { name: 'k', label: 'Flips k', type: 'number', default: '2', min: 0, max: 6 },
  ],
  random: () => ({ arr: list(rarr(rint(8, 12), 0, 1)), k: String(rint(1, 3)) }),
  code: {
    pseudo: `
function longestOnes(a, k)
  l ← 0; zeros ← 0; best ← 0
  for r ← 0 to n − 1
    zeros ← zeros + (a[r] = 0)                   // @grow
    while zeros > k
      zeros ← zeros − (a[l] = 0); l ← l + 1      // @shrink
    best ← max(best, r − l + 1)                  // @grow
  return best                                    // @done`,
    cpp: `
int longestOnes(const vector<int>& a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        zeros += a[r] == 0;                            // @grow
        while (zeros > k) zeros -= a[l++] == 0;        // @shrink
        best = max(best, r - l + 1);                   // @grow
    }
    return best;                                       // @done
}`,
    java: `
static int longestOnes(int[] a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < a.length; r++) {
        if (a[r] == 0) zeros++;                        // @grow
        while (zeros > k) if (a[l++] == 0) zeros--;    // @shrink
        best = Math.max(best, r - l + 1);              // @grow
    }
    return best;                                       // @done
}`,
    python: `
def longest_ones(a, k):
    l = zeros = best = 0
    for r, x in enumerate(a):
        zeros += x == 0                     # @grow
        while zeros > k:
            zeros -= a[l] == 0              # @shrink
            l += 1                          # @shrink
        best = max(best, r - l + 1)         # @grow
    return best                             # @done`,
    js: `
function longestOnes(a, k) {
  let l = 0, zeros = 0, best = 0;
  for (let r = 0; r < a.length; r++) {
    if (a[r] === 0) zeros++;                           // @grow
    while (zeros > k) if (a[l++] === 0) zeros--;       // @shrink
    best = Math.max(best, r - l + 1);                  // @grow
  }
  return best;                                         // @done
}`,
    c: `
int longest_ones(const int *a, int n, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < n; r++) {
        zeros += a[r] == 0;                            // @grow
        while (zeros > k) zeros -= a[l++] == 0;        // @shrink
        if (r - l + 1 > best) best = r - l + 1;        // @grow
    }
    return best;                                       // @done
}`,
  },
  run: ({ arr, k }) =>
    trace((t) => {
      const a = bits(arr)
      const n = a.length
      const K = int(k, 'k', 0, n)
      const A = t.array('a', a, { label: 'a', dense: true })
      let l = 0
      let zeros = 0
      let best = 0
      let bl = 0
      const bestR = () => (best > 0 ? [{ from: bl, to: bl + best - 1, role: 'best' as const, label: `best ${best}` }] : [])
      for (let r = 0; r < n; r++) {
        if (a[r] === 0) zeros++
        if (zeros > K) {
          A.clear().ptr('l', l).ptr('r', r).role(r, 'active').range([{ from: l, to: r, role: 'window', label: `${zeros} zeros` }, ...bestR()])
          t.step('grow', `Add a[${r}] = 0: that makes ${zeros} zeros, more than k = ${K}. The window must shrink.`, { l, r, zeros, best })
          while (zeros > K) {
            if (a[l] === 0) zeros--
            l++
          }
          A.clear().role(l - 1, 'removed').ptr('l', l <= r ? l : null).ptr('r', r)
          A.range([...(l <= r ? [{ from: l, to: r, role: 'window' as const, label: `${zeros} zero${zeros === 1 ? '' : 's'}` }] : []), ...bestR()])
          t.step('shrink', `Move l past the ${l - 1 === r ? 'new' : 'first'} zero in the window: l = ${l}. Now ${zeros} zero${zeros === 1 ? '' : 's'}, valid again. No window starting before ${l} can reach further right.`, { l, r, zeros, best })
          continue
        }
        const len = r - l + 1
        const better = len > best
        if (better) {
          best = len
          bl = l
        }
        A.clear().ptr('l', l).ptr('r', r).role(r, 'active')
        A.range([{ from: l, to: r, role: 'window', label: `${zeros} zero${zeros === 1 ? '' : 's'}` }, ...(better ? [] : bestR())])
        t.step('grow', `Add a[${r}] = ${a[r]}: ${zeros} zero${zeros === 1 ? '' : 's'} ≤ ${K}, so the window a[${l}..${r}] is valid, length ${len}. ${better ? `New best ${best}.` : `Best stays ${best}.`}`, { l, r, zeros, best })
      }
      A.clear().ptr('l', null).ptr('r', null).range(bestR())
      t.step('done', `Flipping the zeros in a[${bl}..${bl + best - 1}] gives ${best} ones in a row. Both pointers only move right: O(n).`, { best })
    }),
}

export const algorithms1 = [swBruteVsSlide, swFixedSum, swVowels, swCircular, swMinLen, swFlips]
