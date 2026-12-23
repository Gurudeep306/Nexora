import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Hashing, part 1: how a hash table works inside — the hash function,
 * chaining, open addressing, growing, and what bad keys do to it.
 */

const mod = (k: number, m: number) => ((k % m) + m) % m

/* ───────────────────────── Keys into buckets: h(k) = k mod m ───────────────────────── */

export const hashBuckets: Algorithm = {
  id: 'hash-buckets',
  title: 'A hash function sends each key to a bucket',
  blurb: 'Each key is turned into a bucket number with h(k) = k mod m. Two keys can land in the same bucket: a collision.',
  legend: { active: 'key being hashed', compare: 'its bucket', done: 'placed' },
  inputs: [
    { name: 'keys', label: 'Keys', type: 'array', default: '12 7 30 19 5 26 41 14', maxLen: 10 },
    { name: 'm', label: 'Buckets m', type: 'number', default: '7', min: 2, max: 11 },
  ],
  random: () => ({ keys: list(rarr(rint(6, 9), 0, 60)), m: String(rint(5, 9)) }),
  code: {
    pseudo: `
function place(keys, m)
  table ← m empty buckets                  // @init
  for each k in keys
    b ← k mod m                            // @hash
    append k to table[b]                   // @drop,collide
  return table                             // @done`,
    cpp: `
vector<vector<int>> place(const vector<int>& keys, int m) {
    vector<vector<int>> table(m);                     // @init
    for (int k : keys) {
        int b = ((k % m) + m) % m;                    // @hash
        table[b].push_back(k);                        // @drop,collide
    }
    return table;                                     // @done
}`,
    java: `
static List<List<Integer>> place(int[] keys, int m) {
    List<List<Integer>> table = new ArrayList<>();    // @init
    for (int i = 0; i < m; i++) table.add(new ArrayList<>());
    for (int k : keys) {
        int b = Math.floorMod(k, m);                  // @hash
        table.get(b).add(k);                          // @drop,collide
    }
    return table;                                     // @done
}`,
    python: `
def place(keys, m):
    table = [[] for _ in range(m)]     # @init
    for k in keys:
        b = k % m                      # @hash
        table[b].append(k)             # @drop,collide
    return table                       # @done`,
    js: `
function place(keys, m) {
  const table = Array.from({ length: m }, () => []);   // @init
  for (const k of keys) {
    const b = ((k % m) + m) % m;                       // @hash
    table[b].push(k);                                  // @drop,collide
  }
  return table;                                        // @done
}`,
    c: `
/* counts how many keys land in each bucket */
void place(const int *keys, int n, int m, int *size) {
    for (int b = 0; b < m; b++) size[b] = 0;          // @init
    for (int i = 0; i < n; i++) {
        int b = ((keys[i] % m) + m) % m;              // @hash
        size[b]++;                                    // @drop,collide
    }
}                                                     // @done`,
  },
  run: ({ keys, m }) =>
    trace((t) => {
      const ks = keys as number[]
      const M = Math.max(2, Math.min(11, Math.floor(m as number)))
      if (!ks.length) throw new Error('Give at least one key.')
      const A = t.array('keys', ks, { label: 'keys to store' })
      const H = t.hash('table', M, { label: `table with m = ${M} buckets` })
      t.step('init', `${M} empty buckets, numbered 0 to ${M - 1}.`)
      let collisions = 0
      ks.forEach((k, i) => {
        A.clear().role(i, 'active').ptr('k', i)
        const b = mod(k, M)
        H.clear().role(b, null, 'compare')
        t.step('hash', `h(${k}) = ${k} mod ${M} = ${b}, so ${k} belongs in bucket ${b}.`, { k, b })
        const before = H.buckets[b].length
        const at = H.insert(b, k)
        H.clear().role(b, at, 'found')
        A.clear().role(i, 'done')
        if (before) {
          collisions++
          t.step('collide', `Bucket ${b} already holds ${H.buckets[b].slice(0, -1).map((c) => c.v).join(', ')}: a collision. ${k} joins the chain.`, { k, b, collisions })
        } else t.step('drop', `Bucket ${b} was empty; ${k} goes in.`, { k, b, collisions })
      })
      A.clear().ptr('k', null)
      H.clear()
      t.step('done', `All ${ks.length} keys placed with ${collisions} collision${collisions === 1 ? '' : 's'}. To find a key later we only look in its own bucket.`, { collisions })
    }),
}

/* ───────────────────────── Hashing a string ───────────────────────── */

export const hashString: Algorithm = {
  id: 'hash-string',
  title: 'Hashing a word: a polynomial hash',
  blurb: 'Read the word left to right: h = h·31 + (letter value), kept small with mod m. Order matters, so "abc" and "cba" differ.',
  legend: { active: 'letter being added', done: 'already in h' },
  inputs: [
    { name: 'word', label: 'Word (a–z)', type: 'string', default: 'cab' },
    { name: 'm', label: 'Modulus m', type: 'number', default: '101', min: 7, max: 1009 },
  ],
  random: () => ({ word: Array.from({ length: rint(3, 6) }, () => String.fromCharCode(97 + rint(0, 25))).join(''), m: '101' }),
  code: {
    pseudo: `
function hash(word, m)        (value(a) = 1 … value(z) = 26)
  h ← 0                                         // @init
  for each letter c in word
    h ← (h · 31 + value(c)) mod m               // @add
  return h                                      // @done`,
    cpp: `
long long hashWord(const string& w, long long m) {
    long long h = 0;                                  // @init
    for (char c : w)
        h = (h * 31 + (c - 'a' + 1)) % m;             // @add
    return h;                                         // @done
}`,
    java: `
static long hashWord(String w, long m) {
    long h = 0;                                       // @init
    for (char c : w.toCharArray())
        h = (h * 31 + (c - 'a' + 1)) % m;             // @add
    return h;                                         // @done
}`,
    python: `
def hash_word(w, m):
    h = 0                                  # @init
    for c in w:
        h = (h * 31 + (ord(c) - 96)) % m   # @add
    return h                               # @done`,
    js: `
function hashWord(w, m) {
  let h = 0;                                          // @init
  for (const c of w)
    h = (h * 31 + (c.charCodeAt(0) - 96)) % m;        // @add
  return h;                                           // @done
}`,
    c: `
long long hash_word(const char *w, long long m) {
    long long h = 0;                                  // @init
    for (; *w; w++)
        h = (h * 31 + (*w - 'a' + 1)) % m;            // @add
    return h;                                         // @done
}`,
  },
  run: ({ word, m }) =>
    trace((t) => {
      const w = String(word).trim().toLowerCase()
      if (!/^[a-z]{1,10}$/.test(w)) throw new Error('Type a word of 1 to 10 letters a–z.')
      const M = Math.max(7, Math.min(1009, Math.floor(m as number)))
      const A = t.array('w', [...w], { label: 'the word' })
      let h = 0
      t.step('init', 'Start with h = 0.', { h })
      ;[...w].forEach((c, i) => {
        A.clear()
        for (let j = 0; j < i; j++) A.role(j, 'done')
        A.role(i, 'active').ptr('c', i)
        const v = c.charCodeAt(0) - 96
        const next = (h * 31 + v) % M
        t.step('add', `'${c}' has value ${v}: h = (${h}·31 + ${v}) mod ${M} = ${next}.`, { h: next, c, value: v })
        h = next
      })
      A.clear().ptr('c', null)
      for (let j = 0; j < w.length; j++) A.role(j, 'done')
      t.step('done', `hash("${w}") = ${h}. Every letter and its position changed the result.`, { h })
    }),
}

/* ───────────────────────── Separate chaining ───────────────────────── */

const OPS_HINT = '+x insert, ?x find, -x delete'
function parseOps(s: string) {
  const ops = String(s)
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((tok) => {
      const m = /^([+?-])(-?\d+)$/.exec(tok)
      if (!m) throw new Error(`Write each operation as ${OPS_HINT} (got "${tok}").`)
      return { op: m[1] as '+' | '?' | '-', k: Number(m[2]) }
    })
  if (!ops.length || ops.length > 12) throw new Error('Give 1 to 12 operations.')
  return ops
}

export const hashChaining: Algorithm = {
  id: 'hash-chaining',
  title: 'Separate chaining: insert, find, delete',
  blurb: 'Each bucket holds a short chain. Every operation hashes the key, then walks only that one chain.',
  legend: { compare: 'bucket / entry checked', found: 'match', new: 'just inserted', removed: 'deleted' },
  inputs: [
    { name: 'ops', label: `Operations (${OPS_HINT})`, type: 'string', default: '+15 +8 +22 +29 ?22 -8 ?8 +36' },
    { name: 'm', label: 'Buckets m', type: 'number', default: '7', min: 2, max: 11 },
  ],
  random: () => ({ ops: Array.from({ length: 8 }, (_, i) => (i < 4 ? '+' : ['+', '?', '-'][rint(0, 2)]) + rint(0, 40)).join(' '), m: String(rint(5, 8)) }),
  code: {
    pseudo: `
function insert(k)
  b ← h(k)                                    // @hash
  walk chain b; if k is there, stop           // @walk,found
  add k to the end of chain b                 // @insert
function find(k)
  b ← h(k)                                    // @hash
  walk chain b looking for k                  // @walk
  return found / not found                    // @found,miss
function delete(k)
  b ← h(k)                                    // @hash
  walk chain b; unlink k if it is there       // @walk,remove,miss`,
    cpp: `
struct ChainSet {
    vector<list<int>> t;
    explicit ChainSet(int m) : t(m) {}
    int h(int k) const { return ((k % (int)t.size()) + (int)t.size()) % (int)t.size(); }
    void insert(int k) {
        auto& c = t[h(k)];                                  // @hash
        for (int x : c) if (x == k) return;                 // @walk,found
        c.push_back(k);                                     // @insert
    }
    bool find(int k) const {
        const auto& c = t[h(k)];                            // @hash
        for (int x : c) if (x == k) return true;            // @walk,found
        return false;                                       // @miss
    }
    void erase(int k) {
        auto& c = t[h(k)];                                  // @hash
        c.remove(k);                                        // @walk,remove,miss
    }
};`,
    java: `
class ChainSet {
    List<LinkedList<Integer>> t = new ArrayList<>();
    ChainSet(int m) { for (int i = 0; i < m; i++) t.add(new LinkedList<>()); }
    int h(int k) { return Math.floorMod(k, t.size()); }
    void insert(int k) {
        LinkedList<Integer> c = t.get(h(k));                // @hash
        if (c.contains(k)) return;                          // @walk,found
        c.add(k);                                           // @insert
    }
    boolean find(int k) {
        LinkedList<Integer> c = t.get(h(k));                // @hash
        return c.contains(k);                               // @walk,found,miss
    }
    void erase(int k) {
        LinkedList<Integer> c = t.get(h(k));                // @hash
        c.remove(Integer.valueOf(k));                       // @walk,remove,miss
    }
}`,
    python: `
class ChainSet:
    def __init__(self, m):
        self.t = [[] for _ in range(m)]
    def insert(self, k):
        c = self.t[k % len(self.t)]        # @hash
        if k in c: return                  # @walk,found
        c.append(k)                        # @insert
    def find(self, k):
        c = self.t[k % len(self.t)]        # @hash
        return k in c                      # @walk,found,miss
    def erase(self, k):
        c = self.t[k % len(self.t)]        # @hash
        if k in c: c.remove(k)             # @walk,remove,miss`,
    js: `
class ChainSet {
  constructor(m) { this.t = Array.from({ length: m }, () => []); }
  h(k) { const m = this.t.length; return ((k % m) + m) % m; }
  insert(k) {
    const c = this.t[this.h(k)];                       // @hash
    if (c.includes(k)) return;                         // @walk,found
    c.push(k);                                         // @insert
  }
  find(k) {
    const c = this.t[this.h(k)];                       // @hash
    return c.includes(k);                              // @walk,found,miss
  }
  erase(k) {
    const c = this.t[this.h(k)];                       // @hash
    const i = c.indexOf(k); if (i >= 0) c.splice(i, 1); // @walk,remove,miss
  }
}`,
    c: `
typedef struct Node { int k; struct Node *next; } Node;
typedef struct { Node **b; int m; } ChainSet;
int h(ChainSet *s, int k) { return ((k % s->m) + s->m) % s->m; }
int find(ChainSet *s, int k) {
    Node *p = s->b[h(s, k)];                           // @hash
    for (; p; p = p->next) if (p->k == k) return 1;    // @walk,found
    return 0;                                          // @miss
}
void insert(ChainSet *s, int k) {
    Node **pp = &s->b[h(s, k)];                        // @hash
    for (; *pp; pp = &(*pp)->next)                     // @walk
        if ((*pp)->k == k) return;                     // @found
    Node *n = malloc(sizeof *n);
    n->k = k; n->next = NULL; *pp = n;                 // @insert
}
void erase(ChainSet *s, int k) {
    Node **pp = &s->b[h(s, k)];                        // @hash
    while (*pp && (*pp)->k != k) pp = &(*pp)->next;    // @walk
    if (*pp) { Node *d = *pp; *pp = d->next; free(d); } // @remove,miss
}`,
  },
  run: ({ ops, m }) =>
    trace((t) => {
      const list = parseOps(String(ops))
      const M = Math.max(2, Math.min(11, Math.floor(m as number)))
      const H = t.hash('table', M, { label: `chained table, m = ${M}` })
      let n = 0
      for (const { op, k } of list) {
        const b = mod(k, M)
        const verb = op === '+' ? 'insert' : op === '?' ? 'find' : 'delete'
        H.clear().role(b, null, 'compare')
        t.step('hash', `${verb} ${k}: h(${k}) = ${k} mod ${M} = ${b}. Only bucket ${b} can hold it.`, { op: `${verb} ${k}`, bucket: b, size: n })
        let at = -1
        for (let i = 0; i < H.buckets[b].length; i++) {
          const v = H.buckets[b][i].v
          H.clear().role(b, i, 'compare')
          if (v === k) {
            at = i
            break
          }
          t.step('walk', `${v} ≠ ${k}, keep walking the chain.`)
        }
        if (op === '+') {
          if (at >= 0) {
            H.clear().role(b, at, 'found')
            t.step('found', `${k} is already in the set, so nothing changes.`)
          } else {
            const i = H.insert(b, k)
            n++
            H.clear().role(b, i, 'new')
            t.step('insert', `${k} is not there; add it to the end of chain ${b}.`, { op: `insert ${k}`, bucket: b, size: n })
          }
        } else if (op === '?') {
          if (at >= 0) {
            H.clear().role(b, at, 'found')
            t.step('found', `Found ${k} in bucket ${b} after ${at + 1} comparison${at ? 's' : ''}.`)
          } else {
            H.clear().role(b, null, 'compare')
            t.step('miss', `End of chain ${b}: ${k} is not in the set.`)
          }
        } else if (at >= 0) {
          H.clear().role(b, at, 'removed')
          t.step('remove', `Found ${k}; unlink it from chain ${b}.`)
          H.remove(b, at)
          n--
          H.clear()
          t.step('remove', `${k} is gone. The rest of the chain closes the gap.`, { op: `delete ${k}`, bucket: b, size: n })
        } else {
          H.clear().role(b, null, 'compare')
          t.step('miss', `${k} is not in bucket ${b}, so there is nothing to delete.`)
        }
      }
      H.clear()
      t.step('found', `Done: ${n} key${n === 1 ? '' : 's'} stored. Each operation touched one bucket, not the whole table.`, { size: n })
    }),
}

/* ───────────────────────── Open addressing ───────────────────────── */

const TOMB = '✕'

export const hashProbing: Algorithm = {
  id: 'hash-probing',
  title: 'Open addressing: linear, quadratic and double hashing',
  blurb: 'No chains: every key lives in the array itself. If its slot is taken, probe the next candidate slot. A deleted key leaves a tombstone (✕) so later searches keep going.',
  legend: { compare: 'slot probed', found: 'match', new: 'key placed', removed: 'tombstone' },
  inputs: [
    { name: 'ops', label: `Operations (${OPS_HINT})`, type: 'string', default: '+10 +21 +32 +5 ?32 -21 ?32 +43' },
    { name: 'm', label: 'Slots m', type: 'number', default: '11', min: 5, max: 13 },
    { name: 'mode', label: 'Probing: linear, quadratic or double', type: 'string', default: 'linear' },
  ],
  random: () => ({ ops: Array.from({ length: 8 }, (_, i) => (i < 5 ? '+' : ['+', '?', '-'][rint(0, 2)]) + rint(0, 50)).join(' '), m: '11', mode: ['linear', 'quadratic', 'double'][rint(0, 2)] }),
  code: {
    pseudo: `
// probe(k, i): linear h(k)+i, quadratic h(k)+i², double h(k)+i·h2(k), all mod m
function insert(k)
  for i ← 0, 1, 2, …                              // @hash
    s ← probe(k, i)
    if T[s] = k: return                           // @found
    if T[s] is empty or a tombstone: T[s] ← k     // @place
    else keep probing                             // @probe
function find(k)
  for i ← 0, 1, 2, …                              // @hash
    s ← probe(k, i)
    if T[s] is empty: return not found            // @miss
    if T[s] = k: return found                     // @found
    // a tombstone does not stop the search       // @probe
function delete(k)
  if find(k) at slot s: T[s] ← tombstone          // @tomb`,
    cpp: `
// EMPTY = INT_MIN, TOMB = INT_MIN + 1; table T of size m
int probe(int k, int i) {
    int h1 = ((k % m) + m) % m, h2 = 1 + ((k % (m - 1)) + (m - 1)) % (m - 1);
    long long step = mode == LINEAR ? i : mode == QUAD ? 1LL * i * i : 1LL * i * h2;
    return (h1 + step) % m;
}
int findSlot(int k) {
    for (int i = 0; i < m; i++) {                             // @hash
        int s = probe(k, i);
        if (T[s] == EMPTY) return -1;                         // @miss
        if (T[s] == k) return s;                              // @found
    }                                                         // @probe
    return -1;
}
void insert(int k) {
    if (findSlot(k) >= 0) return;
    for (int i = 0; i < m; i++) {
        int s = probe(k, i);
        if (T[s] == EMPTY || T[s] == TOMB) { T[s] = k; return; } // @place
    }
}
void erase(int k) { int s = findSlot(k); if (s >= 0) T[s] = TOMB; } // @tomb`,
    java: `
// EMPTY = Integer.MIN_VALUE, TOMB = Integer.MIN_VALUE + 1
int probe(int k, int i) {
    int h1 = Math.floorMod(k, m), h2 = 1 + Math.floorMod(k, m - 1);
    long step = mode == 0 ? i : mode == 1 ? (long) i * i : (long) i * h2;
    return (int) ((h1 + step) % m);
}
int findSlot(int k) {
    for (int i = 0; i < m; i++) {                             // @hash
        int s = probe(k, i);
        if (T[s] == EMPTY) return -1;                         // @miss
        if (T[s] == k) return s;                              // @found
    }                                                         // @probe
    return -1;
}
void insert(int k) {
    if (findSlot(k) >= 0) return;
    for (int i = 0; i < m; i++) {
        int s = probe(k, i);
        if (T[s] == EMPTY || T[s] == TOMB) { T[s] = k; return; } // @place
    }
}
void erase(int k) { int s = findSlot(k); if (s >= 0) T[s] = TOMB; } // @tomb`,
    python: `
EMPTY, TOMB = None, object()
def probe(k, i):
    h1, h2 = k % m, 1 + k % (m - 1)
    step = i if mode == 'linear' else i * i if mode == 'quadratic' else i * h2
    return (h1 + step) % m

def find_slot(k):
    for i in range(m):                     # @hash
        s = probe(k, i)
        if T[s] is EMPTY: return -1        # @miss
        if T[s] == k: return s             # @found
    return -1                              # @probe

def insert(k):
    if find_slot(k) >= 0: return
    for i in range(m):
        s = probe(k, i)
        if T[s] is EMPTY or T[s] is TOMB:
            T[s] = k; return               # @place

def erase(k):
    s = find_slot(k)
    if s >= 0: T[s] = TOMB                 # @tomb`,
    js: `
const EMPTY = null, TOMB = Symbol('tomb');
const probe = (k, i) => {
  const h1 = ((k % m) + m) % m, h2 = 1 + (((k % (m - 1)) + m - 1) % (m - 1));
  const step = mode === 'linear' ? i : mode === 'quadratic' ? i * i : i * h2;
  return (h1 + step) % m;
};
function findSlot(k) {
  for (let i = 0; i < m; i++) {                               // @hash
    const s = probe(k, i);
    if (T[s] === EMPTY) return -1;                            // @miss
    if (T[s] === k) return s;                                 // @found
  }                                                           // @probe
  return -1;
}
function insert(k) {
  if (findSlot(k) >= 0) return;
  for (let i = 0; i < m; i++) {
    const s = probe(k, i);
    if (T[s] === EMPTY || T[s] === TOMB) { T[s] = k; return; } // @place
  }
}
function erase(k) { const s = findSlot(k); if (s >= 0) T[s] = TOMB; } // @tomb`,
    c: `
#define EMPTY INT_MIN
#define TOMB (INT_MIN + 1)
int probe(int k, int i) {
    int h1 = ((k % m) + m) % m, h2 = 1 + ((k % (m - 1)) + (m - 1)) % (m - 1);
    long long step = mode == 0 ? i : mode == 1 ? (long long)i * i : (long long)i * h2;
    return (int)((h1 + step) % m);
}
int find_slot(int k) {
    for (int i = 0; i < m; i++) {                             // @hash
        int s = probe(k, i);
        if (T[s] == EMPTY) return -1;                         // @miss
        if (T[s] == k) return s;                              // @found
    }                                                         // @probe
    return -1;
}
void insert(int k) {
    if (find_slot(k) >= 0) return;
    for (int i = 0; i < m; i++) {
        int s = probe(k, i);
        if (T[s] == EMPTY || T[s] == TOMB) { T[s] = k; return; } // @place
    }
}
void erase(int k) { int s = find_slot(k); if (s >= 0) T[s] = TOMB; } // @tomb`,
  },
  run: ({ ops, m, mode }) =>
    trace((t) => {
      const list = parseOps(String(ops))
      const M = Math.max(5, Math.min(13, Math.floor(m as number)))
      const md = String(mode).trim().toLowerCase()
      const kind = md.startsWith('q') ? 'quadratic' : md.startsWith('d') ? 'double' : 'linear'
      const T: Scalar[] = Array(M).fill(null)
      const A = t.array('T', T, { label: `table, m = ${M}, ${kind} probing` })
      const probe = (k: number, i: number) => {
        const h1 = mod(k, M)
        const h2 = 1 + mod(k, M - 1)
        const step = kind === 'linear' ? i : kind === 'quadratic' ? i * i : i * h2
        return (h1 + step) % M
      }
      const stepWord = (k: number, i: number) => (kind === 'linear' ? `h(${k}) + ${i}` : kind === 'quadratic' ? `h(${k}) + ${i}²` : `h(${k}) + ${i}·${1 + mod(k, M - 1)}`)
      const sync = () => A.cells.forEach((_, i) => A.set(i, T[i]))
      let probes = 0
      // walk the probe sequence; returns the slot holding k or -1, and the first reusable slot
      const search = (k: number, verb: string) => {
        let free = -1
        for (let i = 0; i < M; i++) {
          const s = probe(k, i)
          probes++
          A.clear().role(s, 'compare').ptr('probe', s)
          const v = T[s]
          if (v === null) {
            t.step(i === 0 ? 'hash' : 'probe', `${verb} ${k}: slot ${stepWord(k, i)} = ${s} is empty${verb === 'find' || verb === 'delete' ? ', so ' + k + ' is not here' : ''}.`, { key: k, i, slot: s, probes })
            return { at: -1, free: free >= 0 ? free : s }
          }
          if (v === k) {
            t.step(i === 0 ? 'hash' : 'probe', `${verb} ${k}: slot ${stepWord(k, i)} = ${s} holds ${k}.`, { key: k, i, slot: s, probes })
            return { at: s, free }
          }
          if (v === TOMB && free < 0) free = s
          t.step(i === 0 ? 'hash' : 'probe', `${verb} ${k}: slot ${stepWord(k, i)} = ${s} holds ${v === TOMB ? 'a tombstone' : v}; keep probing.`, { key: k, i, slot: s, probes })
        }
        return { at: -1, free }
      }
      t.step('hash', `An empty table of ${M} slots. Each key is stored right in the array.`, { probes })
      for (const { op, k } of list) {
        if (op === '+') {
          const { at, free } = search(k, 'insert')
          if (at >= 0) {
            A.clear().role(at, 'found')
            t.step('found', `${k} is already stored; nothing to do.`)
          } else if (free < 0) {
            A.clear()
            t.step('probe', `Every probe hit a full slot: the table cannot take ${k}. Real tables grow long before this.`)
          } else {
            T[free] = k
            sync()
            A.clear().role(free, 'new')
            t.step('place', `Store ${k} in slot ${free}, the first free slot on its probe path.`, { key: k, slot: free, probes })
          }
        } else {
          const { at } = search(k, op === '?' ? 'find' : 'delete')
          if (at < 0) {
            A.clear()
            t.step('miss', `${k} is not in the table.`)
          } else if (op === '?') {
            A.clear().role(at, 'found')
            t.step('found', `Found ${k} in slot ${at}.`)
          } else {
            T[at] = TOMB
            sync()
            A.clear().role(at, 'removed')
            t.step('tomb', `Delete ${k}: leave a tombstone ✕ in slot ${at}, not an empty slot, or keys probed past it would get lost.`, { key: k, slot: at, probes })
          }
        }
      }
      A.clear().ptr('probe', null)
      t.step('found', `Finished after ${probes} probes in total.`, { probes })
    }),
}

/* ───────────────────────── Growing and rehashing ───────────────────────── */

export const hashRehash: Algorithm = {
  id: 'hash-rehash',
  title: 'Load factor and rehashing',
  blurb: 'When n/m passes the limit, double m and re-insert every key. A rehash is expensive, but it happens so rarely that the average insert stays O(1).',
  legend: { new: 'key inserted', compare: 'key being moved', found: 'settled' },
  inputs: [
    { name: 'keys', label: 'Keys to insert', type: 'array', default: '5 12 9 20 3 17 8 31 14', maxLen: 12 },
    { name: 'limit', label: 'Max load factor (%)', type: 'number', default: '75', min: 50, max: 100 },
  ],
  random: () => ({ keys: list(rarr(rint(7, 11), 0, 60)), limit: String([50, 75, 100][rint(0, 2)]) }),
  code: {
    pseudo: `
function insert(k)
  add k to bucket h(k) mod m; n ← n + 1         // @insert
  if n / m > maxLoad                            // @check
    old ← table; m ← 2m; table ← m empty buckets // @grow
    for each key x in old: add x to h(x) mod m  // @move
                                                // @done`,
    cpp: `
void insert(int k) {
    table[k % m].push_back(k); n++;                           // @insert
    if ((double)n / m > maxLoad) {                            // @check
        auto old = move(table); m *= 2; table.assign(m, {});  // @grow
        for (auto& chain : old)
            for (int x : chain) table[x % m].push_back(x);    // @move
    }
}                                                             // @done`,
    java: `
void insert(int k) {
    table.get(k % m).add(k); n++;                             // @insert
    if ((double) n / m > maxLoad) {                           // @check
        List<List<Integer>> old = table; m *= 2;              // @grow
        table = new ArrayList<>(); for (int i = 0; i < m; i++) table.add(new ArrayList<>());
        for (List<Integer> chain : old)
            for (int x : chain) table.get(x % m).add(x);      // @move
    }
}                                                             // @done`,
    python: `
def insert(k):
    global table, m, n
    table[k % m].append(k); n += 1        # @insert
    if n / m > max_load:                  # @check
        old, m = table, 2 * m             # @grow
        table = [[] for _ in range(m)]
        for chain in old:
            for x in chain:
                table[x % m].append(x)    # @move
                                          # @done`,
    js: `
function insert(k) {
  table[k % m].push(k); n++;                                  // @insert
  if (n / m > maxLoad) {                                      // @check
    const old = table; m *= 2;                                // @grow
    table = Array.from({ length: m }, () => []);
    for (const chain of old)
      for (const x of chain) table[x % m].push(x);            // @move
  }
}                                                             // @done`,
    c: `
void insert(int k) {
    push(&table[k % m], k); n++;                              // @insert
    if ((double)n / m > max_load) {                           // @check
        Chain *old = table; int om = m; m *= 2;               // @grow
        table = calloc(m, sizeof(Chain));
        for (int b = 0; b < om; b++)
            for (int i = 0; i < old[b].len; i++)
                push(&table[old[b].v[i] % m], old[b].v[i]);   // @move
        free(old);
    }
}                                                             // @done`,
  },
  run: ({ keys, limit }) =>
    trace((t) => {
      const ks = (keys as number[]).map((k) => Math.abs(Math.floor(k)))
      if (!ks.length) throw new Error('Give at least one key.')
      const lim = Math.max(50, Math.min(100, limit as number)) / 100
      let M = 2
      let H = t.hash('table', M, { label: `table, m = ${M}` })
      const W = t.meter('work', 'keys written (inserts + moves)', [
        { label: 'n', value: ks.length },
        { label: '3n', value: 3 * ks.length },
      ])
      W.role = 'done'
      let n = 0
      for (const k of ks) {
        const b = k % M
        const i = H.insert(b, k)
        n++
        W.add()
        H.clear().role(b, i, 'new')
        t.step('insert', `Insert ${k} into bucket ${k} mod ${M} = ${b}. Now n = ${n}, m = ${M}.`, { n, m: M, load: +(n / M).toFixed(2) })
        if (n / M > lim) {
          H.clear()
          t.step('check', `Load factor ${n}/${M} = ${(n / M).toFixed(2)} is above ${lim}: chains would get long. Time to grow.`, { n, m: M, load: +(n / M).toFixed(2) })
          const old = H.buckets.flat().map((c) => c.v as number)
          const was = M
          M *= 2
          t.drop(H)
          H = t.hash(`table${M}`, M, { label: `table, m = ${M}` })
          t.last(W)
          t.step('grow', `Make a new table with m = ${was} × 2 = ${M} buckets. Every key must be re-hashed, because k mod ${M} differs from k mod ${was}.`, { n, m: M, load: +(n / M).toFixed(2) })
          for (const x of old) {
            const nb = x % M
            const at = H.insert(nb, x)
            W.add()
            H.clear().role(nb, at, 'compare')
            t.step('move', `Move ${x}: ${x} mod ${M} = ${nb}.`, { n, m: M, load: +(n / M).toFixed(2) })
          }
          H.clear()
        }
      }
      H.clear()
      t.step('done', `${n} inserts cost ${W.value} key writes in total, under 3n = ${3 * n}. Doubling makes each rehash rare, so the average insert stays O(1).`, { n, m: M, writes: W.value })
    }),
}

/* ───────────────────────── Bad keys: everything in one bucket ───────────────────────── */

export const hashAttack: Algorithm = {
  id: 'hash-attack',
  title: 'When every key collides',
  blurb: 'Keys chosen so that k mod m is always the same pile into one chain. Each new insert must walk the whole chain, and n inserts cost about n²/2 comparisons.',
  legend: { compare: 'comparison', new: 'inserted' },
  inputs: [
    { name: 'n', label: 'Keys n', type: 'number', default: '8', min: 3, max: 10 },
    { name: 'kind', label: 'Keys: bad (multiples of m) or mixed', type: 'string', default: 'bad' },
  ],
  random: () => ({ n: String(rint(5, 10)), kind: Math.random() < 0.5 ? 'bad' : 'mixed' }),
  code: {
    pseudo: `
function insertAll(keys)
  for each k in keys
    b ← k mod m                               // @hash
    walk chain b, comparing with each key     // @walk
    append k                                  // @insert
                                              // @done`,
    cpp: `
long long insertAll(const vector<int>& keys, vector<vector<int>>& t) {
    long long cmps = 0; int m = t.size();
    for (int k : keys) {
        auto& c = t[k % m];                                  // @hash
        for (int x : c) { cmps++; if (x == k) break; }      // @walk
        c.push_back(k);                                      // @insert
    }
    return cmps;                                             // @done
}`,
    java: `
static long insertAll(int[] keys, List<List<Integer>> t) {
    long cmps = 0; int m = t.size();
    for (int k : keys) {
        List<Integer> c = t.get(k % m);                      // @hash
        for (int x : c) { cmps++; if (x == k) break; }      // @walk
        c.add(k);                                            // @insert
    }
    return cmps;                                             // @done
}`,
    python: `
def insert_all(keys, t):
    cmps, m = 0, len(t)
    for k in keys:
        c = t[k % m]                 # @hash
        for x in c:                  # @walk
            cmps += 1
        c.append(k)                  # @insert
    return cmps                      # @done`,
    js: `
function insertAll(keys, t) {
  let cmps = 0; const m = t.length;
  for (const k of keys) {
    const c = t[k % m];                                     // @hash
    for (const x of c) { cmps++; if (x === k) break; }     // @walk
    c.push(k);                                              // @insert
  }
  return cmps;                                              // @done
}`,
    c: `
long long insert_all(const int *keys, int n, Chain *t, int m) {
    long long cmps = 0;
    for (int i = 0; i < n; i++) {
        Chain *c = &t[keys[i] % m];                          // @hash
        for (int j = 0; j < c->len; j++) cmps++;            // @walk
        push(c, keys[i]);                                    // @insert
    }
    return cmps;                                             // @done
}`,
  },
  run: ({ n, kind }) =>
    trace((t) => {
      const N = Math.max(3, Math.min(10, Math.floor(n as number)))
      const M = 7
      const bad = !String(kind).trim().toLowerCase().startsWith('m')
      const keys = bad ? Array.from({ length: N }, (_, i) => 7 * (i + 1)) : [3, 15, 22, 9, 40, 12, 27, 33, 5, 18].slice(0, N)
      const A = t.array('keys', keys, { label: bad ? 'keys (all multiples of 7)' : 'keys (mixed)' })
      const H = t.hash('table', M, { label: 'table, m = 7' })
      const C = t.meter('cmps', 'comparisons', [
        { label: 'n', value: N },
        { label: 'n²/2', value: Math.round((N * N) / 2) },
      ])
      C.role = 'done'
      keys.forEach((k, i) => {
        const b = k % M
        A.clear().role(i, 'active')
        H.clear().role(b, null, 'compare')
        t.step('hash', `${k} mod 7 = ${b}.`, { k, bucket: b, comparisons: C.value })
        A.clear()
        H.buckets[b].forEach((x, j) => {
          C.add()
          H.clear().role(b, j, 'compare')
          t.step('walk', `Compare ${k} with ${x.v} (comparison ${C.value}).`, { k, bucket: b, comparisons: C.value })
        })
        const at = H.insert(b, k)
        H.clear().role(b, at, 'new')
        t.step('insert', `Append ${k}; chain ${b} now has ${H.buckets[b].length} key${H.buckets[b].length > 1 ? 's' : ''}.`, { k, bucket: b, comparisons: C.value })
      })
      H.clear()
      A.clear()
      t.step(
        'done',
        bad
          ? `${C.value} comparisons for ${N} keys: one long chain turned O(1) into O(n) per operation. A random or salted hash makes such keys rare.`
          : `Only ${C.value} comparisons: spread-out keys keep every chain short.`,
        { comparisons: C.value },
      )
    }),
}

export const algorithms1 = [hashBuckets, hashString, hashChaining, hashProbing, hashRehash, hashAttack]
