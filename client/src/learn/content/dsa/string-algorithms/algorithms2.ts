import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { rstr, word } from './algorithms1'

/*
 * String algorithms, part 2: polynomial hashing, Rabin–Karp, palindromes by
 * expanding around centres, and Manacher.
 */

/** Lowercase letters only, so a = 1 … z = 26 is the letter's value in the hash. */
function lower(raw: unknown, name: string, max: number, min = 1) {
  const s = word(raw, name, max, min)
  if (!/^[a-z]+$/.test(s)) throw new Error(`${name}: use lowercase letters a–z only (a = 1, b = 2, … in the hash).`)
  return s
}
const val = (c: string) => c.charCodeAt(0) - 96
const mod = (x: number, m: number) => ((x % m) + m) % m

/* ───────────────────────── Prefix hashes ───────────────────────── */

export const salHash: Algorithm = {
  id: 'sal-hash',
  title: 'Prefix hashes: any substring in O(1)',
  blurb: 'h[i] is the hash of the first i letters. One subtraction then gives the hash of any piece s[l..r].',
  legend: { write: 'just computed', window: 'the substring', compare: 'used now' },
  inputs: [
    { name: 's', label: 'String (a–z)', type: 'string', default: 'abcabc' },
    { name: 'M', label: 'Modulus M', type: 'number', default: '101', min: 11, max: 1000003 },
    { name: 'l', label: 'Query l', type: 'number', default: '3', min: 0, max: 11 },
    { name: 'r', label: 'Query r', type: 'number', default: '5', min: 0, max: 11 },
  ],
  random: () => {
    const n = rint(5, 9)
    const l = rint(0, n - 2)
    return { s: rstr(n, 'abc'), M: '101', l: String(l), r: String(rint(l, n - 1)) }
  },
  code: {
    pseudo: `
// value(a) = 1, value(b) = 2, …; base B = 31
function build(s)
  h[0] ← 0; p[0] ← 1                          // @init
  for i ← 0 to n − 1
    h[i + 1] ← (h[i]·B + value(s[i])) mod M   // @pre
    p[i + 1] ← p[i]·B mod M                   // @pow
function get(l, r)        // hash of s[l..r]
  return (h[r + 1] − h[l]·p[r − l + 1]) mod M // @query`,
    cpp: `
const long long B = 31, M = 1000000007;
vector<long long> h, p;
void build(const string& s) {
    int n = s.size();
    h.assign(n + 1, 0); p.assign(n + 1, 1);              // @init
    for (int i = 0; i < n; i++) {
        h[i + 1] = (h[i] * B + (s[i] - 'a' + 1)) % M;    // @pre
        p[i + 1] = p[i] * B % M;                         // @pow
    }
}
long long get(int l, int r) {                            // s[l..r]
    return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;   // @query
}`,
    java: `
static final long B = 31, M = 1_000_000_007L;
static long[] h, p;
static void build(String s) {
    int n = s.length();
    h = new long[n + 1]; p = new long[n + 1]; p[0] = 1;  // @init
    for (int i = 0; i < n; i++) {
        h[i + 1] = (h[i] * B + (s.charAt(i) - 'a' + 1)) % M;  // @pre
        p[i + 1] = p[i] * B % M;                              // @pow
    }
}
static long get(int l, int r) {                               // s[l..r]
    return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;    // @query
}`,
    python: `
B, M = 31, 10**9 + 7
def build(s):
    n = len(s)
    h, p = [0] * (n + 1), [1] * (n + 1)              # @init
    for i, ch in enumerate(s):
        h[i + 1] = (h[i] * B + ord(ch) - 96) % M     # @pre
        p[i + 1] = p[i] * B % M                      # @pow
    return h, p

def get(h, p, l, r):                                 # s[l..r]
    return (h[r + 1] - h[l] * p[r - l + 1]) % M      # @query`,
    js: `
const B = 31n, M = 1000000007n;
function build(s) {
  const n = s.length, h = [0n], p = [1n];                          // @init
  for (let i = 0; i < n; i++) {
    h.push((h[i] * B + BigInt(s.charCodeAt(i) - 96)) % M);          // @pre
    p.push(p[i] * B % M);                                          // @pow
  }
  return [h, p];
}
function get(h, p, l, r) {                                         // s[l..r]
  return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;           // @query
}`,
    c: `
#define B 31LL
#define M 1000000007LL
long long h[200005], p[200005];
void build(const char* s, int n) {
    h[0] = 0; p[0] = 1;                                  // @init
    for (int i = 0; i < n; i++) {
        h[i + 1] = (h[i] * B + (s[i] - 'a' + 1)) % M;    // @pre
        p[i + 1] = p[i] * B % M;                         // @pow
    }
}
long long get(int l, int r) {                            /* s[l..r] */
    return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;   // @query
}`,
  },
  run: ({ s, M, l, r }) =>
    trace((t) => {
      const S = lower(s, 'String', 10, 2)
      const m = Math.trunc(Number(M))
      const L = Math.trunc(Number(l))
      const R = Math.trunc(Number(r))
      if (!(m >= 11 && m <= 1000003)) throw new Error('Pick a modulus between 11 and 1000003.')
      if (!(L >= 0 && L <= R && R < S.length)) throw new Error(`The query needs 0 ≤ l ≤ r ≤ ${S.length - 1}.`)
      const n = S.length
      const Bs = 31
      const A = t.array('s', S.split(''), { label: 's (a = 1, b = 2, …)' })
      const h = t.array('h', [0, ...Array(n).fill(null)] as (number | null)[], { label: 'h: hash of the first i letters' })
      const p = t.array('p', [1, ...Array(n).fill(null)] as (number | null)[], { label: 'p: B^i mod M' })
      t.step('init', `h[0] = 0 (the empty prefix) and p[0] = 1. Base B = 31, modulus M = ${m}.`, { B: Bs, M: m })
      for (let i = 0; i < n; i++) {
        const nh = mod((h.get(i) as number) * Bs + val(S[i]), m)
        A.clear().role(i, 'compare')
        h.clear().role(i, 'compare')
        h.set(i + 1, nh)
        h.role(i + 1, 'write')
        p.clear()
        t.step('pre', `h[${i + 1}] = (h[${i}]·31 + ${val(S[i])}) mod ${m} = (${h.get(i)}·31 + ${val(S[i])}) mod ${m} = ${nh}. "${S[i]}" is worth ${val(S[i])}.`, { i, 'h[i+1]': nh })
        const np = mod((p.get(i) as number) * Bs, m)
        p.set(i + 1, np)
        h.clear()
        p.role(i + 1, 'write')
        t.step('pow', `p[${i + 1}] = p[${i}]·31 mod ${m} = ${np}.`, { i, 'p[i+1]': np })
      }
      const len = R - L + 1
      const hr = h.get(R + 1) as number
      const hl = h.get(L) as number
      const pl = p.get(len) as number
      const q = mod(hr - hl * pl, m)
      let direct = 0
      for (let k = L; k <= R; k++) direct = mod(direct * Bs + val(S[k]), m)
      A.clear().range([{ from: L, to: R, role: 'window', label: `s[${L}..${R}]` }])
      h.clear().role(R + 1, 'compare').role(L, 'compare')
      p.clear().role(len, 'active')
      t.step('query', `hash("${S.slice(L, R + 1)}") = h[${R + 1}] − h[${L}]·p[${len}] = ${hr} − ${hl}·${pl} ≡ ${q} (mod ${m}). Hashing the piece directly also gives ${direct}.`, { l: L, r: R, hash: q })
      // Show an equal piece elsewhere, if one exists, to make the point of the O(1) comparison.
      for (let a = 0; a + len <= n; a++) {
        if (a === L) continue
        const qa = mod((h.get(a + len) as number) - (h.get(a) as number) * pl, m)
        if (qa === q) {
          A.range([
            { from: L, to: R, role: 'window', label: 'query' },
            { from: a, to: a + len - 1, role: 'found', label: 'same hash' },
          ])
          h.clear().role(a + len, 'compare').role(a, 'compare')
          t.step('query', `s[${a}..${a + len - 1}] = "${S.slice(a, a + len)}" has the same hash ${qa}${S.slice(a, a + len) === S.slice(L, R + 1) ? ', and the letters really are equal' : ', yet the letters differ: a collision. A bigger M makes this very unlikely'}.`, { l: a, r: a + len - 1, hash: qa })
          break
        }
      }
    }),
}

/* ───────────────────────── Rabin–Karp ───────────────────────── */

export const salRabinKarp: Algorithm = {
  id: 'sal-rabin-karp',
  title: 'Rabin–Karp: a rolling window hash',
  blurb: 'Compare one number per window instead of m letters. The window hash rolls in O(1): drop the left letter, add the right one. A tiny modulus here makes a false alarm visible.',
  legend: { window: 'window', found: 'real match', removed: 'false alarm', compare: 'checking letters' },
  inputs: [
    { name: 'text', label: 'Text (a–z)', type: 'string', default: 'abcbbdabca' },
    { name: 'pat', label: 'Pattern (a–z)', type: 'string', default: 'abc' },
    { name: 'M', label: 'Modulus M', type: 'number', default: '13', min: 5, max: 1000003 },
  ],
  random: () => ({ text: rstr(rint(9, 12), 'abc'), pat: rstr(3, 'abc'), M: String([7, 11, 13, 17][rint(0, 3)]) }),
  code: {
    pseudo: `
function rabinKarp(T, P)      // B = 31
  hp ← hash(P); ht ← hash(T[0..m−1]); top ← B^(m−1) mod M   // @init
  for s ← 0 to n − m
    if ht = hp                                            // @cmp
      if T[s..s+m−1] = P: report s                        // @verify,found,spurious
    if s < n − m
      ht ← ((ht − value(T[s])·top)·B + value(T[s+m])) mod M   // @roll`,
    cpp: `
vector<int> rabinKarp(const string& T, const string& P) {
    const long long B = 31, M = 1000000007;
    int n = T.size(), m = P.size();
    vector<int> out;
    if (m > n) return out;
    long long hp = 0, ht = 0, top = 1;
    for (int i = 0; i < m; i++) {
        hp = (hp * B + P[i] - 'a' + 1) % M;
        ht = (ht * B + T[i] - 'a' + 1) % M;
        if (i) top = top * B % M;
    }                                                              // @init
    for (int s = 0; s + m <= n; s++) {
        if (ht == hp)                                              // @cmp
            if (T.compare(s, m, P) == 0) out.push_back(s);         // @verify,found,spurious
        if (s + m < n)
            ht = (((ht - (T[s] - 'a' + 1) * top) % M + M) * B + T[s + m] - 'a' + 1) % M;   // @roll
    }
    return out;
}`,
    java: `
static List<Integer> rabinKarp(String T, String P) {
    final long B = 31, M = 1_000_000_007L;
    int n = T.length(), m = P.length();
    List<Integer> out = new ArrayList<>();
    if (m > n) return out;
    long hp = 0, ht = 0, top = 1;
    for (int i = 0; i < m; i++) {
        hp = (hp * B + P.charAt(i) - 'a' + 1) % M;
        ht = (ht * B + T.charAt(i) - 'a' + 1) % M;
        if (i > 0) top = top * B % M;
    }                                                                     // @init
    for (int s = 0; s + m <= n; s++) {
        if (ht == hp)                                                     // @cmp
            if (T.startsWith(P, s)) out.add(s);                           // @verify,found,spurious
        if (s + m < n)
            ht = (((ht - (T.charAt(s) - 'a' + 1) * top) % M + M) * B + T.charAt(s + m) - 'a' + 1) % M;   // @roll
    }
    return out;
}`,
    python: `
def rabin_karp(T, P, B=31, M=10**9 + 7):
    n, m = len(T), len(P)
    if m > n:
        return []
    v = lambda c: ord(c) - 96
    hp = ht = 0
    for i in range(m):
        hp = (hp * B + v(P[i])) % M
        ht = (ht * B + v(T[i])) % M
    top, out = pow(B, m - 1, M), []                   # @init
    for s in range(n - m + 1):
        if ht == hp:                                  # @cmp
            if T[s:s + m] == P: out.append(s)         # @verify,found,spurious
        if s + m < n:
            ht = ((ht - v(T[s]) * top) * B + v(T[s + m])) % M   # @roll
    return out`,
    js: `
function rabinKarp(T, P) {
  const B = 31, M = 1000003;            // small enough that ht * B stays exact in a double
  const n = T.length, m = P.length, out = [];
  if (m > n) return out;
  const v = (c) => c.charCodeAt(0) - 96;
  let hp = 0, ht = 0, top = 1;
  for (let i = 0; i < m; i++) {
    hp = (hp * B + v(P[i])) % M;
    ht = (ht * B + v(T[i])) % M;
    if (i) top = (top * B) % M;
  }                                                                 // @init
  for (let s = 0; s + m <= n; s++) {
    if (ht === hp)                                                  // @cmp
      if (T.startsWith(P, s)) out.push(s);                          // @verify,found,spurious
    if (s + m < n)
      ht = ((((ht - v(T[s]) * top) % M + M) % M) * B + v(T[s + m])) % M;  // @roll
  }
  return out;
}`,
    c: `
int rabin_karp(const char* T, const char* P, int* out) {
    const long long B = 31, M = 1000000007LL;
    int n = strlen(T), m = strlen(P), k = 0;
    if (m > n) return 0;
    long long hp = 0, ht = 0, top = 1;
    for (int i = 0; i < m; i++) {
        hp = (hp * B + P[i] - 'a' + 1) % M;
        ht = (ht * B + T[i] - 'a' + 1) % M;
        if (i) top = top * B % M;
    }                                                              // @init
    for (int s = 0; s + m <= n; s++) {
        if (ht == hp)                                              // @cmp
            if (strncmp(T + s, P, m) == 0) out[k++] = s;           // @verify,found,spurious
        if (s + m < n)
            ht = (((ht - (T[s] - 'a' + 1) * top) % M + M) * B + T[s + m] - 'a' + 1) % M;   // @roll
    }
    return k;
}`,
  },
  run: ({ text, pat, M }) =>
    trace((t) => {
      const T = lower(text, 'Text', 14)
      const P = lower(pat, 'Pattern', 6)
      const m0 = Math.trunc(Number(M))
      if (!(m0 >= 5 && m0 <= 1000003)) throw new Error('Pick a modulus between 5 and 1000003.')
      const n = T.length
      const m = P.length
      if (m > n) throw new Error('The pattern must not be longer than the text.')
      const B = 31
      let hp = 0
      let ht = 0
      let top = 1
      for (let i = 0; i < m; i++) {
        hp = mod(hp * B + val(P[i]), m0)
        ht = mod(ht * B + val(T[i]), m0)
        if (i) top = mod(top * B, m0)
      }
      const A = t.array('T', T.split(''), { label: 'text' })
      t.array('P', P.split(''), { label: 'pattern' })
      const meter = t.meter('cmp', 'letter comparisons', [{ label: 'n + m', value: n + m }])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the letters
      let hits = 0
      let alarms = 0
      const win = (s: number, role: 'window' | 'found' | 'removed' = 'window') => A.range([{ from: s, to: s + m - 1, role, label: 'window' }])
      win(0)
      t.step('init', `hash(pattern) = ${hp}, hash(first window "${T.slice(0, m)}") = ${ht}, both mod ${m0}. top = 31^${m - 1} mod ${m0} = ${top}.`, { hp, ht, top })
      for (let s = 0; s + m <= n; s++) {
        A.clear()
        win(s)
        if (ht !== hp) t.step('cmp', `Window ${s} "${T.slice(s, s + m)}": hash ${ht} ≠ ${hp}, so it cannot match. No letters compared.`, { s, hp, ht })
        else {
          t.step('cmp', `Window ${s}: hash ${ht} equals the pattern's hash. Equal hashes may still be different strings, so check the letters.`, { s, hp, ht })
          let ok = true
          for (let k = 0; k < m; k++) {
            meter.add()
            const eq = T[s + k] === P[k]
            A.clear().role(s + k, eq ? 'compare' : 'removed')
            t.step('verify', `T[${s + k}] = ${T[s + k]} ${eq ? '=' : '≠'} P[${k}] = ${P[k]}.`, { s, hp, ht })
            if (!eq) {
              ok = false
              break
            }
          }
          A.clear()
          if (ok) {
            hits++
            win(s, 'found')
            t.step('found', `A real match at ${s}.`, { s, hp, ht, found: hits })
          } else {
            alarms++
            win(s, 'removed')
            t.step('spurious', `A false alarm: "${T.slice(s, s + m)}" and "${P}" collide mod ${m0}. With M = 10⁹ + 7 this almost never happens.`, { s, hp, ht, 'false alarms': alarms })
          }
        }
        if (s + m < n) {
          const old = ht
          ht = mod((ht - val(T[s]) * top) * B + val(T[s + m]), m0)
          A.clear().role(s, 'removed').role(s + m, 'compare')
          win(s + 1)
          t.step('roll', `Roll: remove "${T[s]}" (${val(T[s])}·${top}), shift by 31, add "${T[s + m]}" (${val(T[s + m])}): (${old} − ${val(T[s])}·${top})·31 + ${val(T[s + m])} ≡ ${ht}.`, { s: s + 1, hp, ht })
        }
      }
      A.clear().range([])
      t.step('found', `Done: ${hits} match${hits === 1 ? '' : 'es'}, ${alarms} false alarm${alarms === 1 ? '' : 's'}.`, { found: hits, 'false alarms': alarms })
    }),
}

/* ───────────────────────── Expand around centre ───────────────────────── */

export const salExpand: Algorithm = {
  id: 'sal-expand',
  title: 'Palindromes: expand around every centre',
  blurb: 'Every palindrome has a centre: a letter or a gap between two letters. Grow outwards from each of the 2n − 1 centres while the ends agree.',
  legend: { window: 'palindrome', best: 'longest so far', removed: 'ends differ' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'abacdcaba' }],
  random: () => ({ s: rstr(rint(6, 9), 'abc') }),
  code: {
    pseudo: `
function longestPalindrome(s)
  best ← (0, 0)
  for c ← 0 to 2n − 2                    // centre c/2: a letter or a gap
    l ← ⌊c/2⌋; r ← l + (c mod 2)          // @centre
    while l ≥ 0 and r < n and s[l] = s[r]
      l ← l − 1; r ← r + 1               // @grow
    if r − l − 1 > length(best)
      best ← (l + 1, r − 1)              // @best
  return best`,
    cpp: `
pair<int,int> longestPalindrome(const string& s) {
    int n = s.size(), bl = 0, br = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;                    // @centre
        while (l >= 0 && r < n && s[l] == s[r]) {
            l--; r++;                                    // @grow
        }
        if (r - l - 1 > br - bl + 1) {
            bl = l + 1; br = r - 1;                      // @best
        }
    }
    return {bl, br};
}`,
    java: `
static int[] longestPalindrome(String s) {
    int n = s.length(), bl = 0, br = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;                              // @centre
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) {
            l--; r++;                                              // @grow
        }
        if (r - l - 1 > br - bl + 1) { bl = l + 1; br = r - 1; }   // @best
    }
    return new int[]{bl, br};
}`,
    python: `
def longest_palindrome(s):
    n, bl, br = len(s), 0, 0
    for c in range(2 * n - 1):
        l = c // 2; r = l + c % 2                       # @centre
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1; r += 1                              # @grow
        if r - l - 1 > br - bl + 1:
            bl, br = l + 1, r - 1                       # @best
    return bl, br`,
    js: `
function longestPalindrome(s) {
  const n = s.length;
  let bl = 0, br = 0;
  for (let c = 0; c < 2 * n - 1; c++) {
    let l = c >> 1, r = l + (c & 1);                      // @centre
    while (l >= 0 && r < n && s[l] === s[r]) {
      l--; r++;                                           // @grow
    }
    if (r - l - 1 > br - bl + 1) { bl = l + 1; br = r - 1; }   // @best
  }
  return [bl, br];
}`,
    c: `
void longest_palindrome(const char* s, int n, int* bl, int* br) {
    *bl = 0; *br = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;                    // @centre
        while (l >= 0 && r < n && s[l] == s[r]) {
            l--; r++;                                    // @grow
        }
        if (r - l - 1 > *br - *bl + 1) { *bl = l + 1; *br = r - 1; }   // @best
    }
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 10, 2)
      const n = S.length
      const A = t.array('s', S.split(''), { label: 's' })
      const meter = t.meter('cmp', 'letter comparisons', [
        { label: 'n', value: n },
        { label: 'n²/2', value: Math.round((n * n) / 2) },
      ])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the letters
      let bl = 0
      let br = 0
      let cmps = 0
      for (let c = 0; c < 2 * n - 1; c++) {
        let l = Math.floor(c / 2)
        let r = l + (c % 2)
        A.clear().ptr('l', l).ptr('r', r)
        A.range([{ from: bl, to: br, role: 'best', label: 'best' }])
        t.step('centre', c % 2 ? `Centre: the gap between ${l} and ${r} (even length).` : `Centre: the letter at ${l} (odd length).`, { centre: c / 2, best: br - bl + 1, comparisons: cmps })
        while (l >= 0 && r < n) {
          cmps++
          meter.add()
          if (S[l] !== S[r]) {
            A.clear().role(l, 'removed').role(r, 'compare')
            t.step('grow', `s[${l}] = ${S[l]} ≠ s[${r}] = ${S[r]}: stop growing.`, { l, r, comparisons: cmps })
            break
          }
          A.clear().range([{ from: bl, to: br, role: 'best', label: 'best' }, { from: l, to: r, role: 'window', label: 'palindrome' }])
          t.step('grow', `s[${l}] = s[${r}] = ${S[l]}: "${S.slice(l, r + 1)}" is a palindrome; step outwards.`, { l, r, comparisons: cmps })
          l--
          r++
          A.ptr('l', Math.max(l, 0)).ptr('r', Math.min(r, n - 1))
        }
        if (r - l - 1 > br - bl + 1) {
          bl = l + 1
          br = r - 1
          A.clear().range([{ from: bl, to: br, role: 'best', label: 'best' }])
          t.step('best', `New longest: "${S.slice(bl, br + 1)}" (length ${br - bl + 1}).`, { best: br - bl + 1, comparisons: cmps })
        }
      }
      A.clear().ptr('l', null).ptr('r', null).range([{ from: bl, to: br, role: 'best', label: 'best' }])
      t.step('best', `Longest palindrome: "${S.slice(bl, br + 1)}" after ${cmps} comparisons. On "aaaa…a" this way costs about n²/2.`, { best: br - bl + 1, comparisons: cmps })
    }),
}

/* ───────────────────────── Manacher ───────────────────────── */

export const salManacher: Algorithm = {
  id: 'sal-manacher',
  title: "Manacher's algorithm",
  blurb: 'Put # between the letters so every palindrome has odd length. Inside the rightmost palindrome found so far, a centre starts from its mirror’s radius instead of from 0.',
  legend: { window: 'rightmost palindrome [l, r]', compare: 'mirror', found: 'grows', removed: 'stops', write: 'radius set' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'abacabac' }],
  random: () => ({ s: rstr(rint(5, 8), 'ab') }),
  code: {
    pseudo: `
function manacher(s)
  t ← "#" + join(s, "#") + "#"; m ← |t|     // abc → #a#b#c#
  l ← 0; r ← −1                              // @init
  for i ← 0 to m − 1
    k ← (i > r) ? 0 : min(d[l + r − i], r − i)   // @mirror
    while i − k − 1 ≥ 0 and i + k + 1 < m and t[i − k − 1] = t[i + k + 1]
      k ← k + 1                              // @expand
    d[i] ← k                                 // @set
    if i + k > r: l ← i − k; r ← i + k       // @box
  // d[i] = length of the longest palindrome of s centred at i  // @done`,
    cpp: `
vector<int> manacher(const string& s) {
    string t = "#";
    for (char c : s) { t += c; t += '#'; }
    int m = t.size(), l = 0, r = -1;
    vector<int> d(m);                                              // @init
    for (int i = 0; i < m; i++) {
        int k = (i > r) ? 0 : min(d[l + r - i], r - i);            // @mirror
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1])
            k++;                                                   // @expand
        d[i] = k;                                                  // @set
        if (i + k > r) { l = i - k; r = i + k; }                   // @box
    }
    return d;   // d[i] = palindrome length in s                   // @done
}`,
    java: `
static int[] manacher(String s) {
    StringBuilder sb = new StringBuilder("#");
    for (char c : s.toCharArray()) sb.append(c).append('#');
    String t = sb.toString();
    int m = t.length(), l = 0, r = -1;
    int[] d = new int[m];                                          // @init
    for (int i = 0; i < m; i++) {
        int k = (i > r) ? 0 : Math.min(d[l + r - i], r - i);       // @mirror
        while (i - k - 1 >= 0 && i + k + 1 < m && t.charAt(i - k - 1) == t.charAt(i + k + 1))
            k++;                                                   // @expand
        d[i] = k;                                                  // @set
        if (i + k > r) { l = i - k; r = i + k; }                   // @box
    }
    return d;                                                      // @done
}`,
    python: `
def manacher(s):
    t = '#' + '#'.join(s) + '#'
    m, l, r = len(t), 0, -1
    d = [0] * m                                             # @init
    for i in range(m):
        k = 0 if i > r else min(d[l + r - i], r - i)        # @mirror
        while i - k - 1 >= 0 and i + k + 1 < m and t[i - k - 1] == t[i + k + 1]:
            k += 1                                          # @expand
        d[i] = k                                            # @set
        if i + k > r:
            l, r = i - k, i + k                             # @box
    return d                                                # @done`,
    js: `
function manacher(s) {
  const t = '#' + s.split('').join('#') + '#';
  const m = t.length, d = new Array(m).fill(0);
  let l = 0, r = -1;                                               // @init
  for (let i = 0; i < m; i++) {
    let k = i > r ? 0 : Math.min(d[l + r - i], r - i);             // @mirror
    while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] === t[i + k + 1])
      k++;                                                         // @expand
    d[i] = k;                                                      // @set
    if (i + k > r) { l = i - k; r = i + k; }                       // @box
  }
  return d;                                                        // @done
}`,
    c: `
/* t has room for 2n + 2 chars, d for 2n + 1 ints */
void manacher(const char* s, int n, char* t, int* d) {
    int m = 0, l = 0, r = -1;
    t[m++] = '#';
    for (int i = 0; i < n; i++) { t[m++] = s[i]; t[m++] = '#'; }
    t[m] = 0;                                                      // @init
    for (int i = 0; i < m; i++) {
        int k = (i > r) ? 0 : (d[l + r - i] < r - i ? d[l + r - i] : r - i);   // @mirror
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1])
            k++;                                                   // @expand
        d[i] = k;                                                  // @set
        if (i + k > r) { l = i - k; r = i + k; }                   // @box
    }
}                                                                  // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 9, 1)
      if (S.includes('#')) throw new Error('The string itself may not contain #.')
      const T = '#' + S.split('').join('#') + '#'
      const m = T.length
      const A = t.array('t', T.split(''), { label: 't = s with # between letters', dense: true })
      const d = t.array('d', Array(m).fill(null) as (number | null)[], { label: 'd: palindrome radius in t = its length in s', dense: true })
      const meter = t.meter('cmp', 'letter comparisons', [{ label: '2·|t|', value: 2 * m }])
      meter.role = 'done' // a quiet tally: the frame's one current stays on the letters
      let l = 0
      let r = -1
      let cmps = 0
      let best = 0
      let bi = 0
      const box = () => A.range(r >= l ? [{ from: l, to: r, role: 'window', label: 'box' }] : [])
      t.step('init', `"${S}" becomes "${T}" (${m} letters), so every palindrome has a middle letter. The box [l, r] is empty.`, { l, r })
      for (let i = 0; i < m; i++) {
        A.clear().ptr('i', i).ptr('mirror', null)
        d.clear()
        box()
        let k: number
        if (i > r) {
          k = 0
          t.step('mirror', `i = ${i} is outside the box, so start from radius 0.`, { i, l, r, k })
        } else {
          const j = l + r - i
          k = Math.min(d.get(j) as number, r - i)
          A.ptr('mirror', j).role(j, 'compare')
          d.role(j, 'compare')
          t.step('mirror', `i = ${i} is inside the box [${l}, ${r}]. Its mirror is ${j}, with radius d[${j}] = ${d.get(j)}. Start from min(${d.get(j)}, r − i = ${r - i}) = ${k}: those letters are already known to match.`, { i, l, r, k })
        }
        while (i - k - 1 >= 0 && i + k + 1 < m) {
          cmps++
          meter.add()
          const a = i - k - 1
          const b = i + k + 1
          if (T[a] !== T[b]) {
            A.clear().role(a, 'removed').role(b, 'compare')
            d.clear()
            box()
            t.step('expand', `t[${a}] = ${T[a]} ≠ t[${b}] = ${T[b]}: the radius stays ${k}.`, { i, l, r, k })
            break
          }
          k++
          A.clear().role(a, 'found').role(b, 'found')
          d.clear()
          box()
          t.step('expand', `t[${a}] = t[${b}] = ${T[a]}: the radius grows to ${k}.`, { i, l, r, k })
        }
        d.set(i, k)
        d.clear().role(i, 'write')
        A.clear()
        box()
        const piece = T.slice(i - k, i + k + 1).replace(/#/g, '')
        t.step('set', k ? `d[${i}] = ${k}: "${piece}" (length ${k}) is the longest palindrome of s centred here.` : `d[${i}] = 0: no palindrome of s is centred here.`, { i, l, r, k })
        if (k > best) {
          best = k
          bi = i
        }
        if (i + k > r) {
          l = i - k
          r = i + k
          A.clear()
          box()
          t.step('box', `It reaches past the old box: the box becomes [${l}, ${r}].`, { i, l, r, k })
        }
      }
      A.clear().ptr('i', null).ptr('mirror', null).range([{ from: bi - best, to: bi + best, role: 'best', label: 'longest' }])
      d.clear().role(bi, 'best')
      t.step('done', `Longest palindrome: "${T.slice(bi - best, bi + best + 1).replace(/#/g, '')}" (length ${best}), found with ${cmps} comparisons. r only moves right, so this is O(n).`, { best })
    }),
}

export const algorithms2 = [salHash, salRabinKarp, salExpand, salManacher]
