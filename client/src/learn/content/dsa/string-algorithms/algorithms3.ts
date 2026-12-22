import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { rstr, word } from './algorithms1'

/*
 * String algorithms, part 3: suffix arrays by prefix doubling, the LCP array
 * by Kasai, and Aho–Corasick (the trie, its failure links, and matching).
 */

/* ───────────────────────── Suffix array by doubling ───────────────────────── */

export const salSuffixArray: Algorithm = {
  id: 'sal-suffix-array',
  title: 'Suffix array by prefix doubling',
  blurb: 'Sort the suffixes by their first 1, 2, 4, 8 … letters. Each round sorts by a pair of ranks from the round before, so no long string is ever compared.',
  legend: { write: 'rank changed', found: 'rank is final (unique)', compare: 'tied, needs another round' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'banana' }],
  random: () => ({ s: rstr(rint(5, 8), 'ab') }),
  code: {
    pseudo: `
function suffixArray(s)
  rank[i] ← s[i]; sa ← [0, 1, …, n − 1] sorted by rank   // @init
  k ← 1
  while k < n
    key(i) ← (rank[i], rank[i + k] or −1 if i + k ≥ n)    // @pair
    sort sa by key                                        // @sort
    give equal keys equal new ranks, in order             // @rank
    if all ranks differ: stop                             // @done
    k ← 2k
  return sa`,
    cpp: `
vector<int> suffixArray(const string& s) {
    int n = s.size();
    vector<int> sa(n), rk(n), tmp(n);
    for (int i = 0; i < n; i++) { sa[i] = i; rk[i] = s[i]; }      // @init
    for (int k = 1; ; k <<= 1) {
        auto key = [&](int i) { return make_pair(rk[i], i + k < n ? rk[i + k] : -1); };  // @pair
        sort(sa.begin(), sa.end(), [&](int a, int b) { return key(a) < key(b); });       // @sort
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++)
            tmp[sa[i]] = tmp[sa[i - 1]] + (key(sa[i - 1]) < key(sa[i]));                // @rank
        rk = tmp;
        if (rk[sa[n - 1]] == n - 1 || k >= n) break;                                     // @done
    }
    return sa;   // O(n log² n); a counting sort per round gives O(n log n)
}`,
    java: `
static int[] suffixArray(String s) {
    int n = s.length();
    Integer[] sa = new Integer[n];
    int[] rk = new int[n], tmp = new int[n];
    for (int i = 0; i < n; i++) { sa[i] = i; rk[i] = s.charAt(i); }   // @init
    for (int k = 1; ; k <<= 1) {
        final int kk = k; final int[] r = rk.clone();
        Comparator<Integer> byKey = (a, b) -> r[a] != r[b] ? Integer.compare(r[a], r[b])
            : Integer.compare(a + kk < n ? r[a + kk] : -1, b + kk < n ? r[b + kk] : -1);  // @pair
        Arrays.sort(sa, byKey);                                                          // @sort
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++)
            tmp[sa[i]] = tmp[sa[i - 1]] + (byKey.compare(sa[i - 1], sa[i]) < 0 ? 1 : 0); // @rank
        rk = tmp.clone();
        if (rk[sa[n - 1]] == n - 1 || k >= n) break;                                     // @done
    }
    return Arrays.stream(sa).mapToInt(Integer::intValue).toArray();
}`,
    python: `
def suffix_array(s):
    n = len(s)
    rank = [ord(c) for c in s]
    sa = sorted(range(n), key=lambda i: rank[i])               # @init
    k = 1
    while True:
        key = lambda i: (rank[i], rank[i + k] if i + k < n else -1)   # @pair
        sa.sort(key=key)                                        # @sort
        new = [0] * n
        for a, b in zip(sa, sa[1:]):
            new[b] = new[a] + (key(a) < key(b))                 # @rank
        rank = new
        if rank[sa[-1]] == n - 1 or k >= n:                     # @done
            return sa
        k *= 2`,
    js: `
function suffixArray(s) {
  const n = s.length;
  let rk = [...s].map((c) => c.charCodeAt(0));
  const sa = [...Array(n).keys()];                                   // @init
  for (let k = 1; ; k <<= 1) {
    const r = rk;
    const cmp = (a, b) => r[a] - r[b] || (a + k < n ? r[a + k] : -1) - (b + k < n ? r[b + k] : -1);  // @pair
    sa.sort(cmp);                                                    // @sort
    const tmp = new Array(n).fill(0);
    for (let i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) < 0 ? 1 : 0);   // @rank
    rk = tmp;
    if (rk[sa[n - 1]] === n - 1 || k >= n) break;                    // @done
  }
  return sa;
}`,
    c: `
static int N, K, *RK;
static int key2(int i) { return i + K < N ? RK[i + K] : -1; }
static int cmp(const void* x, const void* y) {
    int a = *(const int*)x, b = *(const int*)y;
    if (RK[a] != RK[b]) return RK[a] < RK[b] ? -1 : 1;
    return key2(a) < key2(b) ? -1 : key2(a) > key2(b);
}
void suffix_array(const char* s, int n, int* sa, int* rk, int* tmp) {
    N = n; RK = rk;
    for (int i = 0; i < n; i++) { sa[i] = i; rk[i] = (unsigned char)s[i]; }   // @init
    for (K = 1; ; K <<= 1) {
        /* key(i) = (rk[i], key2(i)) */                                         // @pair
        qsort(sa, n, sizeof(int), cmp);                                          // @sort
        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++) tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(&sa[i - 1], &sa[i]) < 0);   // @rank
        for (int i = 0; i < n; i++) rk[i] = tmp[i];
        if (rk[sa[n - 1]] == n - 1 || K >= n) break;                             // @done
    }
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 9, 2)
      const n = S.length
      let rank = S.split('').map((c) => c.charCodeAt(0) - 96)
      let sa = [...Array(n).keys()].sort((a, b) => rank[a] - rank[b] || a - b)
      const head = ['start i', 'suffix', 'rank', 'rank of i+k', 'new rank']
      const G = t.grid('G', [], { label: 'the suffixes, in their current order', colLabels: head })
      const rows = (k: number, newRank?: number[]) =>
        sa.map((i) => [i, S.slice(i), rank[i], k ? (i + k < n ? rank[i + k] : '−') : '', newRank ? newRank[i] : ''] as Scalar[])
      // Rank the first letters densely (a = 0, b = 1 …) so the numbers stay small.
      const dense = (r: number[], order: number[], same: (a: number, b: number) => boolean) => {
        const out = Array(n).fill(0)
        for (let q = 1; q < n; q++) out[order[q]] = out[order[q - 1]] + (same(order[q - 1], order[q]) ? 0 : 1)
        return out
      }
      rank = dense(rank, sa, (a, b) => rank[a] === rank[b])
      G.rows = rows(0)
      G.rowLabels = sa.map((_, q) => `${q}`)
      const ties = () => {
        G.clear()
        sa.forEach((i, q) => {
          const tied = (q > 0 && rank[sa[q - 1]] === rank[i]) || (q < n - 1 && rank[sa[q + 1]] === rank[i])
          G.role(q, 2, tied ? 'compare' : 'found')
        })
      }
      ties()
      t.step('init', 'Round 0: sort the suffixes by their first letter only, and number the groups 0, 1, 2 … Tied suffixes (same first letter) are not ordered yet.', { k: 0 })
      for (let k = 1; ; k *= 2) {
        G.rows = rows(k)
        G.clear()
        sa.forEach((_, q) => G.role(q, 3, 'write'))
        t.step('pair', `Each suffix's first ${2 * k} letters = its first ${k} letters (rank) followed by the ${k} letters starting at i + ${k} (that suffix's rank). So the pair (rank, rank of i+${k}) orders them by ${2 * k} letters. "−" means the suffix ends first, which sorts earlier.`, { k })
        const key = (i: number): [number, number] => [rank[i], i + k < n ? rank[i + k] : -1]
        const before = sa.join(',')
        sa = [...sa].sort((a, b) => key(a)[0] - key(b)[0] || key(a)[1] - key(b)[1])
        G.rows = rows(k)
        G.rowLabels = sa.map((_, q) => `${q}`)
        G.clear()
        t.step('sort', before === sa.join(',') ? 'Sort by the pairs: the order does not change this round, but ties may now break.' : 'Sort the rows by the pairs, comparing two small numbers instead of long strings.', { k })
        const nr = dense(rank, sa, (a, b) => key(a)[0] === key(b)[0] && key(a)[1] === key(b)[1])
        G.rows = rows(k, nr)
        G.clear()
        sa.forEach((i, q) => G.role(q, 4, nr[i] !== rank[i] ? 'write' : 'found'))
        t.step('rank', `Equal pairs get equal new ranks; the ranks now order the suffixes by their first ${2 * k} letters.`, { k })
        rank = nr
        if (rank[sa[n - 1]] === n - 1 || 2 * k >= n) {
          G.rows = rows(0)
          G.colLabels = head
          ties()
          t.step('done', `All ${n} ranks differ, so the order is final. SA = [${sa.join(', ')}]. ${Math.ceil(Math.log2(n))} rounds at most, each a sort: O(n log² n), or O(n log n) with a counting sort.`, { k: 2 * k })
          break
        }
        G.rows = rows(0)
        ties()
        t.step('done', `Some ranks still tie, so double: next round compares ${4 * k} letters.`, { k: 2 * k })
      }
    }),
}

/* ───────────────────────── LCP by Kasai ───────────────────────── */

function saOf(S: string) {
  return [...Array(S.length).keys()].sort((a, b) => (S.slice(a) < S.slice(b) ? -1 : 1))
}

export const salKasai: Algorithm = {
  id: 'sal-kasai',
  title: 'The LCP array by Kasai',
  blurb: 'lcp[r] is how many letters the r-th suffix shares with the one before it in sorted order. Walk the suffixes in text order: the shared length drops by at most 1 each time.',
  legend: { active: 'suffix i', compare: 'its sorted neighbour', found: 'letters agree', removed: 'letters differ', write: 'lcp just set' },
  inputs: [{ name: 's', label: 'String', type: 'string', default: 'banana' }],
  random: () => ({ s: rstr(rint(5, 8), 'ab') }),
  code: {
    pseudo: `
function kasai(s, sa)
  rank[sa[r]] ← r for every r; h ← 0            // @init
  for i ← 0 to n − 1                             // text order
    if rank[i] = 0: h ← 0; continue
    j ← sa[rank[i] − 1]                          // @pick
    while s[i + h] = s[j + h]: h ← h + 1          // @cmp
    lcp[rank[i]] ← h                             // @set
    if h > 0: h ← h − 1                           // @drop`,
    cpp: `
vector<int> kasai(const string& s, const vector<int>& sa) {
    int n = s.size(), h = 0;
    vector<int> rank(n), lcp(n, 0);
    for (int r = 0; r < n; r++) rank[sa[r]] = r;             // @init
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];                             // @pick
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;   // @cmp
        lcp[rank[i]] = h;                                    // @set
        if (h > 0) h--;                                      // @drop
    }
    return lcp;
}`,
    java: `
static int[] kasai(String s, int[] sa) {
    int n = s.length(), h = 0;
    int[] rank = new int[n], lcp = new int[n];
    for (int r = 0; r < n; r++) rank[sa[r]] = r;             // @init
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];                             // @pick
        while (i + h < n && j + h < n && s.charAt(i + h) == s.charAt(j + h)) h++;   // @cmp
        lcp[rank[i]] = h;                                    // @set
        if (h > 0) h--;                                      // @drop
    }
    return lcp;
}`,
    python: `
def kasai(s, sa):
    n, h = len(s), 0
    rank, lcp = [0] * n, [0] * n
    for r, i in enumerate(sa): rank[i] = r          # @init
    for i in range(n):
        if rank[i] == 0:
            h = 0; continue
        j = sa[rank[i] - 1]                         # @pick
        while i + h < n and j + h < n and s[i + h] == s[j + h]:
            h += 1                                  # @cmp
        lcp[rank[i]] = h                            # @set
        if h > 0: h -= 1                            # @drop
    return lcp`,
    js: `
function kasai(s, sa) {
  const n = s.length, rank = new Array(n), lcp = new Array(n).fill(0);
  let h = 0;
  sa.forEach((i, r) => { rank[i] = r; });                    // @init
  for (let i = 0; i < n; i++) {
    if (rank[i] === 0) { h = 0; continue; }
    const j = sa[rank[i] - 1];                               // @pick
    while (i + h < n && j + h < n && s[i + h] === s[j + h]) h++;   // @cmp
    lcp[rank[i]] = h;                                        // @set
    if (h > 0) h--;                                          // @drop
  }
  return lcp;
}`,
    c: `
void kasai(const char* s, int n, const int* sa, int* rank, int* lcp) {
    int h = 0;
    for (int r = 0; r < n; r++) { rank[sa[r]] = r; lcp[r] = 0; }   // @init
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];                             // @pick
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;   // @cmp
        lcp[rank[i]] = h;                                    // @set
        if (h > 0) h--;                                      // @drop
    }
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const S = word(s, 'String', 9, 2)
      const n = S.length
      const sa = saOf(S)
      const rank = Array(n).fill(0)
      sa.forEach((i, r) => (rank[i] = r))
      const A = t.array('s', S.split(''), { label: 's' })
      const G = t.grid(
        'G',
        sa.map((i) => [i, S.slice(i), null] as Scalar[]),
        { label: 'sorted suffixes', colLabels: ['start', 'suffix', 'lcp'], rowLabels: sa.map((_, r) => `${r}`) },
      )
      const meter = t.meter('cmp', 'letter comparisons', [{ label: '2n', value: 2 * n }])
      let h = 0
      let cmps = 0
      t.step('init', `The suffix array is [${sa.join(', ')}]. lcp[0] has no neighbour above it. h, the letters known to match, starts at 0.`, { h })
      for (let i = 0; i < n; i++) {
        G.clear()
        if (rank[i] === 0) {
          h = 0
          A.clear().ptr('i', i).ptr('j', null).range([])
          G.role(0, 1, 'active')
          t.step('pick', `Suffix ${i} is first in sorted order, so it has no neighbour above: skip it, h = 0.`, { i, h })
          continue
        }
        const j = sa[rank[i] - 1]
        A.clear().ptr('i', i).ptr('j', j).range(h ? [{ from: i, to: i + h - 1, role: 'found', label: 'known' }] : [])
        G.role(rank[i], 1, 'active').role(rank[i] - 1, 1, 'compare')
        t.step('pick', `Suffix ${i} ("${S.slice(i)}") sits at row ${rank[i]}; the one above is suffix ${j} ("${S.slice(j)}").${h ? ` The first ${h} letters are already known to match.` : ''}`, { i, j, h })
        while (i + h < n && j + h < n) {
          cmps++
          meter.add()
          if (S[i + h] !== S[j + h]) {
            A.clear().role(i + h, 'removed').role(j + h, 'removed')
            t.step('cmp', `s[${i + h}] = ${S[i + h]} ≠ s[${j + h}] = ${S[j + h]}: they share exactly ${h} letters.`, { i, j, h })
            break
          }
          h++
          A.clear().role(i + h - 1, 'found').role(j + h - 1, 'found')
          t.step('cmp', `s[${i + h - 1}] = s[${j + h - 1}] = ${S[i + h - 1]}: h = ${h}.`, { i, j, h })
        }
        G.set(rank[i], 2, h)
        G.role(rank[i], 2, 'write')
        A.clear()
        t.step('set', `lcp[${rank[i]}] = ${h}.`, { i, j, h })
        if (h > 0) {
          h--
          t.step('drop', `Moving to suffix ${i + 1} removes one letter from the front, so at least h − 1 = ${h} letters still match its neighbour. No need to start from 0.`, { i, h })
        }
      }
      A.clear().ptr('i', null).ptr('j', null).range([])
      G.clear()
      t.step('set', `Done with ${cmps} comparisons. h rises at most n times in total and falls at most n times, so Kasai is O(n).`, { h })
    }),
}

/* ───────────────────────── Aho–Corasick ───────────────────────── */

function patternsOf(raw: unknown) {
  const list = String(raw ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)
  if (!list.length) throw new Error('Give at least one pattern, separated by commas.')
  if (list.length > 6) throw new Error('Use at most 6 patterns here, so the picture stays readable.')
  for (const w of list) if (!/^[a-z]{1,6}$/.test(w)) throw new Error('Patterns: lowercase letters only, each 1 to 6 long.')
  return [...new Set(list)]
}

interface Auto {
  kids: Map<string, number>[]
  fail: number[]
  ends: string[][]
  depth: number[]
  ids: string[]
}

/** Builds the trie into a tracer tree; returns the automaton. */
function buildTrie(words: string[]) {
  const a: Auto = { kids: [new Map()], fail: [0], ends: [[]], depth: [0], ids: [] }
  for (const w of words) {
    let u = 0
    for (const c of w) {
      if (!a.kids[u].has(c)) {
        a.kids.push(new Map())
        a.fail.push(0)
        a.ends.push([])
        a.depth.push(a.depth[u] + 1)
        a.kids[u].set(c, a.kids.length - 1)
      }
      u = a.kids[u].get(c)!
    }
    a.ends[u].push(w)
  }
  return a
}

function linkAll(a: Auto) {
  const q: number[] = []
  for (const v of a.kids[0].values()) q.push(v)
  while (q.length) {
    const u = q.shift()!
    for (const [c, v] of a.kids[u]) {
      let f = a.fail[u]
      while (f && !a.kids[f].has(c)) f = a.fail[f]
      a.fail[v] = a.kids[f].get(c) ?? 0
      if (a.fail[v] === v) a.fail[v] = 0
      q.push(v)
    }
  }
}

const AHO_CODE_BUILD = {
  pseudo: `
function build(patterns)
  insert every pattern into a trie; mark the node where it ends   // @trie
  queue ← children of the root (their fail = root)
  while queue not empty
    u ← pop(queue)                                       // @pop
    for each child v of u by letter c
      f ← fail[u]
      while f ≠ root and f has no child c: f ← fail[f]    // @try
      fail[v] ← child c of f, or root                    // @link
      out[v] ← out[v] ∪ out[fail[v]]; push v
  // every node now knows its longest proper suffix in the trie   // @done`,
  cpp: `
struct Node { int next[26]; int fail = 0; vector<int> out; Node() { fill(next, next + 26, -1); } };
vector<Node> t(1);
void insert(const string& w, int id) {
    int u = 0;
    for (char ch : w) {
        int c = ch - 'a';
        if (t[u].next[c] < 0) { t[u].next[c] = t.size(); t.emplace_back(); }
        u = t[u].next[c];
    }
    t[u].out.push_back(id);                                  // @trie
}
void build() {
    queue<int> q;
    for (int c = 0; c < 26; c++) if (t[0].next[c] >= 0) q.push(t[0].next[c]);
    while (!q.empty()) {
        int u = q.front(); q.pop();                          // @pop
        for (int c = 0; c < 26; c++) {
            int v = t[u].next[c];
            if (v < 0) continue;
            int f = t[u].fail;
            while (f && t[f].next[c] < 0) f = t[f].fail;     // @try
            int g = t[f].next[c];
            t[v].fail = (g >= 0 && g != v) ? g : 0;          // @link
            for (int id : t[t[v].fail].out) t[v].out.push_back(id);
            q.push(v);
        }
    }
}                                                            // @done`,
  java: `
static int[][] nxt = new int[1][26]; static int[] fail; static List<List<Integer>> out = new ArrayList<>();
// nodes are created with every next[] = -1 and an empty out list
static void build(int nodes) {
    fail = new int[nodes];                                   // @trie
    ArrayDeque<Integer> q = new ArrayDeque<>();
    for (int c = 0; c < 26; c++) if (nxt[0][c] >= 0) q.add(nxt[0][c]);
    while (!q.isEmpty()) {
        int u = q.poll();                                    // @pop
        for (int c = 0; c < 26; c++) {
            int v = nxt[u][c];
            if (v < 0) continue;
            int f = fail[u];
            while (f != 0 && nxt[f][c] < 0) f = fail[f];     // @try
            int g = nxt[f][c];
            fail[v] = (g >= 0 && g != v) ? g : 0;            // @link
            out.get(v).addAll(out.get(fail[v]));
            q.add(v);
        }
    }
}                                                            // @done`,
  python: `
from collections import deque
def build(patterns):
    nxt, fail, out = [{}], [0], [[]]
    for idx, w in enumerate(patterns):
        u = 0
        for c in w:
            if c not in nxt[u]:
                nxt[u][c] = len(nxt); nxt.append({}); fail.append(0); out.append([])
            u = nxt[u][c]
        out[u].append(idx)                          # @trie
    q = deque(nxt[0].values())
    while q:
        u = q.popleft()                             # @pop
        for c, v in nxt[u].items():
            f = fail[u]
            while f and c not in nxt[f]:
                f = fail[f]                         # @try
            g = nxt[f].get(c, 0)
            fail[v] = g if g != v else 0            # @link
            out[v] += out[fail[v]]
            q.append(v)
    return nxt, fail, out                           # @done`,
  js: `
function build(patterns) {
  const nxt = [new Map()], fail = [0], out = [[]];
  patterns.forEach((w, idx) => {
    let u = 0;
    for (const c of w) {
      if (!nxt[u].has(c)) { nxt[u].set(c, nxt.length); nxt.push(new Map()); fail.push(0); out.push([]); }
      u = nxt[u].get(c);
    }
    out[u].push(idx);                                       // @trie
  });
  const q = [...nxt[0].values()];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];                                         // @pop
    for (const [c, v] of nxt[u]) {
      let f = fail[u];
      while (f && !nxt[f].has(c)) f = fail[f];              // @try
      const g = nxt[f].get(c) ?? 0;
      fail[v] = g !== v ? g : 0;                            // @link
      out[v].push(...out[fail[v]]);
      q.push(v);
    }
  }
  return { nxt, fail, out };                                // @done
}`,
  c: `
int nxt[MAXN][26], fail[MAXN], cnt = 1;   /* nxt filled with -1; node 0 is the root */
void insert(const char* w) {
    int u = 0;
    for (; *w; w++) {
        int c = *w - 'a';
        if (nxt[u][c] < 0) nxt[u][c] = cnt++;
        u = nxt[u][c];
    }                                                        // @trie
}
void build(int* q) {
    int head = 0, tail = 0;
    for (int c = 0; c < 26; c++) if (nxt[0][c] >= 0) q[tail++] = nxt[0][c];
    while (head < tail) {
        int u = q[head++];                                   // @pop
        for (int c = 0; c < 26; c++) {
            int v = nxt[u][c];
            if (v < 0) continue;
            int f = fail[u];
            while (f && nxt[f][c] < 0) f = fail[f];          // @try
            int g = nxt[f][c];
            fail[v] = (g >= 0 && g != v) ? g : 0;            // @link
            q[tail++] = v;
        }
    }
}                                                            // @done`,
}

export const salTrie: Algorithm = {
  id: 'sal-trie',
  title: 'Many patterns, one trie',
  blurb: 'Insert each pattern letter by letter. Shared beginnings share a path, so "he" and "hers" use the same first two edges.',
  legend: { active: 'current node', new: 'new node', found: 'a pattern ends here' },
  inputs: [{ name: 'words', label: 'Patterns (commas)', type: 'string', default: 'he,she,his,hers' }],
  random: () => ({ words: Array.from({ length: rint(3, 4) }, () => rstr(rint(2, 3), 'ab')).join(',') }),
  code: {
    pseudo: `
function insert(word)
  u ← root                                  // @start
  for each letter c of word
    if u has no child c                     // @walk
      make a new node as child c of u       // @new
    u ← child c of u
  mark u as the end of word                 // @end`,
    cpp: `
void insert(const string& w) {
    int u = 0;                                        // @start
    for (char ch : w) {
        int c = ch - 'a';                             // @walk
        if (nxt[u][c] < 0) nxt[u][c] = newNode();     // @new
        u = nxt[u][c];
    }
    isEnd[u] = true;                                  // @end
}`,
    java: `
static void insert(String w) {
    int u = 0;                                        // @start
    for (char ch : w.toCharArray()) {
        int c = ch - 'a';                             // @walk
        if (nxt[u][c] < 0) nxt[u][c] = newNode();     // @new
        u = nxt[u][c];
    }
    isEnd[u] = true;                                  // @end
}`,
    python: `
def insert(trie, w):
    u = 0                                             # @start
    for c in w:                                       # @walk
        if c not in trie[u]:
            trie[u][c] = len(trie); trie.append({})   # @new
        u = trie[u][c]
    ends.add(u)                                       # @end`,
    js: `
function insert(trie, w) {
  let u = 0;                                          // @start
  for (const c of w) {                                // @walk
    if (!trie[u].has(c)) { trie[u].set(c, trie.length); trie.push(new Map()); }   // @new
    u = trie[u].get(c);
  }
  ends.add(u);                                        // @end
}`,
    c: `
void insert(const char* w) {
    int u = 0;                                        // @start
    for (; *w; w++) {
        int c = *w - 'a';                             // @walk
        if (nxt[u][c] < 0) nxt[u][c] = cnt++;         // @new
        u = nxt[u][c];
    }
    is_end[u] = 1;                                    // @end
}`,
  },
  run: ({ words }) =>
    trace((t) => {
      const W = patternsOf(words)
      const T = t.tree('trie', { label: 'trie (letters on the edges)' })
      const root = T.node(0)
      T.setRoot(root)
      const kids: Map<string, string>[] = [new Map()]
      const idOf = [root]
      const ends = new Map<string, string[]>()
      for (const w of W) {
        let u = 0
        T.clear().role(idOf[u], 'active')
        T.ptr('u', idOf[u])
        t.step('start', `Insert "${w}": start at the root.`, { word: w })
        for (const c of w) {
          const have = kids[u].get(c)
          if (have) {
            u = idOf.indexOf(have)
            T.clear().role(have, 'active')
            T.ptr('u', have)
            t.step('walk', `Node ${idOf.indexOf(T.parent(have) ?? root)} already has an edge "${c}": reuse it. This shared beginning costs no new node.`, { word: w, letter: c })
          } else {
            const id = T.node(idOf.length)
            T.addChild(idOf[u], id, c)
            kids[u].set(c, id)
            kids.push(new Map())
            idOf.push(id)
            u = idOf.length - 1
            T.clear().role(id, 'new')
            T.ptr('u', id)
            t.step('new', `No edge "${c}" yet: create node ${u} for "${w.slice(0, w.indexOf(c) >= 0 ? T.nodes.size - 1 : 0) && ''}${pathTo(T, id, root)}".`, { word: w, letter: c })
          }
        }
        const id = idOf[u]
        ends.set(id, [...(ends.get(id) ?? []), w])
        T.note(id, `= ${ends.get(id)!.join(', ')}`)
        T.clear().role(id, 'found')
        t.step('end', `"${w}" ends at node ${u}: mark it.`, { word: w })
      }
      T.clear().ptr('u', null)
      for (const id of ends.keys()) T.role(id, 'found')
      t.step('end', `${idOf.length} nodes for ${W.reduce((n, w) => n + w.length, 0)} letters: every shared beginning is stored once.`)
    }),
}

/** Letters on the path from the root to a node. */
function pathTo(T: { parent(id: string): string | null; nodes: Map<string, { children: (string | null)[]; edgeLabels?: (string | null)[] }> }, id: string, root: string) {
  let s = ''
  let cur = id
  while (cur !== root) {
    const p = T.parent(cur)
    if (!p) break
    const pn = T.nodes.get(p)!
    const k = pn.children.indexOf(cur)
    s = (pn.edgeLabels?.[k] ?? '') + s
    cur = p
  }
  return s
}

/** Draws the automaton's trie into a tracer tree; node k gets tree id ids[k]. */
function drawTrie(t: Parameters<Parameters<typeof trace>[0]>[0], a: Auto, label: string) {
  const T = t.tree('trie', { label })
  a.ids = a.kids.map((_, k) => T.node(k))
  T.setRoot(a.ids[0])
  a.kids.forEach((m, u) => {
    for (const [c, v] of m) T.addChild(a.ids[u], a.ids[v], c)
  })
  a.ends.forEach((e, u) => e.length && T.note(a.ids[u], `= ${e.join(', ')}`))
  return T
}

export const salAhoLinks: Algorithm = {
  id: 'sal-aho-links',
  title: 'Aho–Corasick: failure links',
  blurb: 'A node’s failure link points to the longest proper suffix of its path that is also a path in the trie. Breadth-first order means the shorter answers are already known.',
  legend: { active: 'node being linked', compare: 'trying this suffix', found: 'link target', window: 'in the queue' },
  inputs: [{ name: 'words', label: 'Patterns (commas)', type: 'string', default: 'he,she,his,hers' }],
  random: () => ({ words: Array.from({ length: rint(3, 4) }, () => rstr(rint(2, 3), 'ab')).join(',') }),
  code: AHO_CODE_BUILD,
  run: ({ words }) =>
    trace((t) => {
      const W = patternsOf(words)
      const a = buildTrie(W)
      const T = drawTrie(t, a, 'trie; "f k" under a node = its failure link')
      const Q = t.queue('q', 'BFS queue')
      const path = (u: number) => pathTo(T, a.ids[u], a.ids[0]) || 'root'
      const q: number[] = []
      for (const v of a.kids[0].values()) {
        q.push(v)
        Q.push(v)
        T.note(a.ids[v], `f 0${a.ends[v].length ? ` = ${a.ends[v].join(', ')}` : ''}`)
      }
      t.step('trie', `The trie of ${W.map((w) => `"${w}"`).join(', ')}. A child of the root has only the empty suffix, so its link goes to the root (node 0).`)
      while (q.length) {
        const u = q.shift()!
        Q.pop()
        T.clear().role(a.ids[u], 'active')
        if (!a.kids[u].size) {
          t.step('pop', `Node ${u} ("${path(u)}") has no children; nothing to link from it.`, { u })
          continue
        }
        t.step('pop', `Take node ${u} ("${path(u)}") from the queue and link each of its children.`, { u })
        for (const [c, v] of a.kids[u]) {
          let f = a.fail[u]
          T.clear().role(a.ids[v], 'active').role(a.ids[f], 'compare')
          t.step('try', `Child ${v} = "${path(v)}". Start from fail[${u}] = ${f} ("${f ? path(f) : 'root'}"): does it have an edge "${c}"?`, { v, f })
          while (f && !a.kids[f].has(c)) {
            f = a.fail[f]
            T.clear().role(a.ids[v], 'active').role(a.ids[f], 'compare')
            t.step('try', `No. Follow its link to node ${f} ("${f ? path(f) : 'root'}") and ask again.`, { v, f })
          }
          let g = a.kids[f].get(c) ?? 0
          if (g === v) g = 0
          a.fail[v] = g
          a.ends[v] = [...a.ends[v], ...a.ends[g].filter((w) => !a.ends[v].includes(w))]
          T.note(a.ids[v], `f ${g}${a.ends[v].length ? ` = ${a.ends[v].join(', ')}` : ''}`)
          T.clear().role(a.ids[v], 'active').role(a.ids[g], 'found')
          t.step('link', g ? `Yes: fail[${v}] = ${g}. "${path(g)}" is the longest proper suffix of "${path(v)}" in the trie.${a.ends[g].length ? ` Node ${v} also inherits the matches ${a.ends[g].join(', ')}.` : ''}` : `Nothing fits: fail[${v}] = 0, the root.`, { v, fail: g })
          q.push(v)
          Q.push(v)
        }
      }
      T.clear()
      t.step('done', 'Every node has its link. Building costs O(total pattern length × alphabet) at most.')
    }),
}

export const salAhoMatch: Algorithm = {
  id: 'sal-aho-match',
  title: 'Aho–Corasick: one pass, every pattern',
  blurb: 'Read the text once. Follow an edge when one exists, a failure link when not. Every node lists the patterns that end there, including through its links.',
  legend: { active: 'current state', compare: 'failure link followed', found: 'match' },
  inputs: [
    { name: 'words', label: 'Patterns (commas)', type: 'string', default: 'he,she,his,hers' },
    { name: 'text', label: 'Text', type: 'string', default: 'ushers' },
  ],
  random: () => ({ words: Array.from({ length: 3 }, () => rstr(rint(2, 3), 'ab')).join(','), text: rstr(rint(7, 10), 'ab') }),
  code: {
    pseudo: `
function search(text)
  u ← root                                         // @init
  for i ← 0 to |text| − 1; c ← text[i]               // @read
    while u ≠ root and u has no child c: u ← fail[u]  // @fail
    if u has child c: u ← child c of u              // @go
    for each pattern w in out[u]: report (i − |w| + 1, w)   // @match`,
    cpp: `
void search(const string& text, const vector<string>& pats) {
    int u = 0;                                               // @init
    for (int i = 0; i < (int)text.size(); i++) {
        int c = text[i] - 'a';                               // @read
        while (u && t[u].next[c] < 0) u = t[u].fail;         // @fail
        if (t[u].next[c] >= 0) u = t[u].next[c];             // @go
        for (int id : t[u].out)
            cout << i - (int)pats[id].size() + 1 << ' ' << pats[id] << '\\n';   // @match
    }
}`,
    java: `
static void search(String text, String[] pats, StringBuilder sb) {
    int u = 0;                                               // @init
    for (int i = 0; i < text.length(); i++) {
        int c = text.charAt(i) - 'a';                        // @read
        while (u != 0 && nxt[u][c] < 0) u = fail[u];         // @fail
        if (nxt[u][c] >= 0) u = nxt[u][c];                   // @go
        for (int id : out.get(u))
            sb.append(i - pats[id].length() + 1).append(' ').append(pats[id]).append('\\n');   // @match
    }
}`,
    python: `
def search(text, pats, nxt, fail, out):
    u = 0                                              # @init
    for i, c in enumerate(text):                       # @read
        while u and c not in nxt[u]:
            u = fail[u]                                # @fail
        u = nxt[u].get(c, 0)                           # @go
        for idx in out[u]:
            print(i - len(pats[idx]) + 1, pats[idx])   # @match`,
    js: `
function search(text, pats, { nxt, fail, out }) {
  let u = 0;                                           // @init
  const res = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];                                 // @read
    while (u && !nxt[u].has(c)) u = fail[u];           // @fail
    u = nxt[u].get(c) ?? 0;                            // @go
    for (const idx of out[u]) res.push([i - pats[idx].length + 1, pats[idx]]);   // @match
  }
  return res;
}`,
    c: `
void search(const char* text) {
    int u = 0;                                               // @init
    for (int i = 0; text[i]; i++) {
        int c = text[i] - 'a';                               // @read
        while (u && nxt[u][c] < 0) u = fail[u];              // @fail
        if (nxt[u][c] >= 0) u = nxt[u][c];                   // @go
        for (int v = u; v; v = dict[v])                      /* dict: next node on the link chain that ends a pattern */
            if (end_id[v] >= 0) printf("%d %d\\n", i - len[end_id[v]] + 1, end_id[v]);   // @match
    }
}`,
  },
  run: ({ words, text }) =>
    trace((t) => {
      const W = patternsOf(words)
      const X = word(text, 'Text', 12)
      if (!/^[a-z]+$/.test(X)) throw new Error('Text: lowercase letters only.')
      const a = buildTrie(W)
      linkAll(a)
      for (let u = 0; u < a.kids.length; u++) {
        // Matches through links, in BFS order the parents are complete first.
      }
      const order: number[] = []
      const q = [0]
      while (q.length) {
        const u = q.shift()!
        order.push(u)
        for (const v of a.kids[u].values()) q.push(v)
      }
      for (const u of order) if (u) a.ends[u] = [...a.ends[u], ...a.ends[a.fail[u]].filter((w) => !a.ends[u].includes(w))]
      const T = drawTrie(t, a, 'automaton; "f k" = failure link')
      a.ends.forEach((e, u) => u && T.note(a.ids[u], `f ${a.fail[u]}${e.length ? ` = ${e.join(', ')}` : ''}`))
      const A = t.array('text', X.split(''), { label: 'text' })
      let u = 0
      let found = 0
      T.ptr('u', a.ids[0]).role(a.ids[0], 'active')
      t.step('init', 'Start at the root. The text pointer only moves forwards.', { state: 0 })
      for (let i = 0; i < X.length; i++) {
        const c = X[i]
        A.clear().ptr('i', i).role(i, 'active')
        T.clear().role(a.ids[u], 'active')
        t.step('read', `Read text[${i}] = "${c}" in state ${u}.`, { i, state: u })
        while (u && !a.kids[u].has(c)) {
          const from = u
          u = a.fail[u]
          T.clear().role(a.ids[u], 'compare')
          T.ptr('u', a.ids[u])
          t.step('fail', `State ${from} has no edge "${c}": follow its failure link to ${u}. We keep the longest suffix that is still useful.`, { i, state: u })
        }
        const nu = a.kids[u].get(c) ?? 0
        u = nu
        T.clear().role(a.ids[u], 'active')
        T.ptr('u', a.ids[u])
        t.step('go', u ? `Take the edge "${c}" to state ${u} ("${pathTo(T, a.ids[u], a.ids[0])}").` : `The root has no edge "${c}" either: stay at the root.`, { i, state: u })
        for (const w of a.ends[u]) {
          found++
          A.clear().ptr('i', i).range([{ from: i - w.length + 1, to: i, role: 'found', label: w }])
          T.clear().role(a.ids[u], 'found')
          t.print(`${i - w.length + 1} ${w}`)
          t.step('match', `State ${u} lists "${w}": it ends at ${i}, so it starts at ${i - w.length + 1}.`, { i, state: u, matches: found })
        }
      }
      A.clear().ptr('i', null).range([])
      T.clear()
      t.step('match', `Done: ${found} match${found === 1 ? '' : 'es'} in one pass. The time is O(text + patterns + matches).`, { matches: found })
    }),
}

export const algorithms3 = [salSuffixArray, salKasai, salTrie, salAhoLinks, salAhoMatch]
