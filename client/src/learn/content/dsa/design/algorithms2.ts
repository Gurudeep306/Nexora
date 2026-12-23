import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { syncRecency } from './algorithms1'
import { badOp, intOf, ints, num, opsOf, pick, wordOf } from './common'

/* Design problems — animations, part 2: the LFU cache, O(1) counts, and iterators. */

/* ───────────────────────── LFU cache ───────────────────────── */

type CacheOp = { kind: 'get'; k: number } | { kind: 'put'; k: number; v: number }

const parseOps = (s: unknown): CacheOp[] =>
  opsOf(s, 12, 'put 1 10, get 1').map((p) => {
    if (p[0] === 'get' && p.length === 2) return { kind: 'get', k: intOf(p[1], 'get key', 0, 99) }
    if (p[0] === 'put' && p.length === 3) return { kind: 'put', k: intOf(p[1], 'put key', 0, 99), v: intOf(p[2], 'put value', 0, 999) }
    throw badOp(p, 'get k or put k v')
  })

/** Run the cache once without drawing, to know the largest count (the number of buckets). */
const maxCount = (cap: number, ops: CacheOp[]) => {
  const freq = new Map<number, number>()
  const last = new Map<number, number>()
  let best = 1
  ops.forEach((op, t) => {
    const f = freq.get(op.k)
    if (f !== undefined) {
      if (op.kind === 'get' || op.kind === 'put') {
        freq.set(op.k, f + 1)
        last.set(op.k, t)
        best = Math.max(best, f + 1)
      }
      return
    }
    if (op.kind === 'get') return
    if (freq.size === cap) {
      let old = -1
      for (const k of freq.keys()) if (old < 0 || freq.get(k)! < freq.get(old)! || (freq.get(k) === freq.get(old) && last.get(k)! < last.get(old)!)) old = k
      freq.delete(old)
      last.delete(old)
    }
    freq.set(op.k, 1)
    last.set(op.k, t)
  })
  return best
}

export const desLfu: Algorithm = {
  id: 'des-lfu',
  title: 'LFU cache: one recency list per use count',
  blurb: 'Keys are grouped by how often they were used. Evict from the smallest count, and inside it the least recently used key.',
  legend: { active: 'used now: moved up one count', new: 'just inserted', write: 'value updated', compare: 'found in the map', removed: 'evicted', dim: 'count 0 is never used' },
  inputs: [
    { name: 'cap', label: 'Capacity', type: 'number', default: '2' },
    { name: 'ops', label: 'Operations', type: 'string', default: 'put 1 10, put 2 20, get 1, put 3 30, get 2, get 3, put 4 40, get 1, get 3, get 4' },
  ],
  random: () => {
    const ops: string[] = []
    for (let i = 0; i < 9; i++) {
      const k = rint(1, 4)
      ops.push(Math.random() < 0.45 ? `get ${k}` : `put ${k} ${rint(1, 9) * 10}`)
    }
    return { cap: String(rint(2, 3)), ops: ops.join(', ') }
  },
  code: {
    pseudo: `
touch(k): f ← freq[k]; move k from bucket[f] to the back of bucket[f + 1]
          if bucket[f] is empty and minf = f: minf ← f + 1
get(k):  if k is missing: return −1                       // @miss
         touch(k); return val[k]                          // @get
put(k, v):
  if k exists: val[k] ← v; touch(k)                       // @update
  else:
    if full: evict the front of bucket[minf]              // @full,evict
    val[k] ← v; freq[k] ← 1; append k to bucket[1]; minf ← 1   // @put`,
    cpp: `
unordered_map<int,int> val, freq; int minf = 0;
unordered_map<int, list<int>> bucket;            // count -> keys, least recent first
unordered_map<int, list<int>::iterator> where;
int get(int k) {
    if (!val.count(k)) return -1;                // @miss
    touch(k); return val[k];                     // @get
}
void put(int k, int v) {
    if (val.count(k)) { val[k] = v; touch(k); return; }          // @update
    if ((int)val.size() == cap) {                                // @full
        int old = bucket[minf].front(); bucket[minf].pop_front();
        val.erase(old); freq.erase(old); where.erase(old);       // @evict
    }
    val[k] = v; freq[k] = 1; bucket[1].push_back(k);
    where[k] = prev(bucket[1].end()); minf = 1;                  // @put
}`,
    java: `
HashMap<Integer, Integer> val = new HashMap<>(), freq = new HashMap<>();
HashMap<Integer, LinkedHashSet<Integer>> bucket = new HashMap<>();   // keeps recency order
int minf = 0;
int get(int k) {
    if (!val.containsKey(k)) return -1;          // @miss
    touch(k); return val.get(k);                 // @get
}
void put(int k, int v) {
    if (val.containsKey(k)) { val.put(k, v); touch(k); return; }      // @update
    if (val.size() == cap) {                                          // @full
        int old = bucket.get(minf).iterator().next();
        bucket.get(minf).remove(old); val.remove(old); freq.remove(old);   // @evict
    }
    val.put(k, v); freq.put(k, 1);
    bucket.computeIfAbsent(1, z -> new LinkedHashSet<>()).add(k); minf = 1;   // @put
}`,
    python: `
val, freq, minf = {}, {}, 0
bucket = defaultdict(OrderedDict)    # count -> keys in order of last use
def get(k):
    if k not in val: return -1                   # @miss
    touch(k); return val[k]                      # @get
def put(k, v):
    global minf
    if k in val:
        val[k] = v; touch(k); return             # @update
    if len(val) == cap:                          # @full
        old, _ = bucket[minf].popitem(last=False)
        del val[old], freq[old]                  # @evict
    val[k], freq[k] = v, 1
    bucket[1][k] = True; minf = 1                # @put`,
    js: `
const val = new Map(), freq = new Map(), bucket = new Map();   // count -> Set (keeps order)
let minf = 0;
function get(k) {
  if (!val.has(k)) return -1;                    // @miss
  touch(k); return val.get(k);                   // @get
}
function put(k, v) {
  if (val.has(k)) { val.set(k, v); touch(k); return; }           // @update
  if (val.size === cap) {                                        // @full
    const b = bucket.get(minf), old = b.values().next().value;
    b.delete(old); val.delete(old); freq.delete(old);            // @evict
  }
  val.set(k, v); freq.set(k, 1);
  if (!bucket.has(1)) bucket.set(1, new Set());
  bucket.get(1).add(k); minf = 1;                                // @put
}`,
    c: `
/* node MAXK + f is the sentinel of the list for count f */
int get(int x) {
    if (!in[x]) return -1;                       // @miss
    touch(x); return val[x];                     // @get
}
void put(int x, int v) {
    if (in[x]) { val[x] = v; touch(x); return; }        // @update
    if (size == cap) {                                  // @full
        int old = nxt[MAXK + minf];
        unlink_(old); in[old] = 0; size--;              // @evict
    }
    in[x] = 1; size++; val[x] = v; freq[x] = 1;
    push_back(MAXK + 1, x); minf = 1;                   // @put
}`,
  },
  run: ({ cap, ops }) =>
    trace((t) => {
      const c = num(cap, 'Capacity', 1, 4)
      const L = parseOps(ops)
      const m = Math.min(maxCount(c, L), 8) + 1
      const H = t.hash('b', m, { label: 'bucket[c]: the keys used c times, least recent first' })
      const V = t.map('val', { label: 'val: key → value' })
      const freq = new Map<number, number>()
      let minf = 0
      const at = (k: number) => {
        const f = freq.get(k)!
        return [f, H.find(f, k)] as const
      }
      const paint = () => {
        H.clear().role(0, null, 'dim')
        V.clear()
      }
      const touch = (k: number) => {
        const [f, i] = at(k)
        const cell = H.buckets[f].splice(i, 1)[0]
        if (f + 1 < m) H.buckets[f + 1].push(cell)
        freq.set(k, f + 1)
        const emptied = H.buckets[f].length === 0 && minf === f
        if (emptied) minf = f + 1
        return { f, emptied }
      }
      paint()
      t.step('put', `An empty LFU cache of capacity ${c}. A key moves up one bucket each time it is used.`, { minf, size: 0 })
      for (const op of L) {
        paint()
        const has = freq.has(op.k)
        if (op.kind === 'get' && !has) {
          t.step('miss', `get ${op.k}: not cached, −1.`, { minf, size: freq.size, result: -1 })
          continue
        }
        if (has) {
          if (op.kind === 'put') V.set(op.k, op.v)
          const { f, emptied } = touch(op.k)
          paint()
          const [f2, i2] = at(op.k)
          H.role(f2, i2, op.kind === 'get' ? 'active' : 'write')
          V.mark(op.k, 'compare')
          const more = emptied ? ` Bucket ${f} is now empty and it was the smallest, so minf = ${minf}.` : ''
          t.step(op.kind === 'get' ? 'get' : 'update', `${op.kind === 'put' ? `put ${op.k} ${op.v}: update the value, and` : `get ${op.k}`} the use moves key ${op.k} from bucket ${f} to the back of bucket ${f + 1}.${more}${op.kind === 'get' ? ` Return ${V.get(op.k)}.` : ''}`, { minf, size: freq.size })
          continue
        }
        if (op.kind !== 'put') continue
        if (freq.size === c) {
          t.step('full', `put ${op.k} ${op.v}: a new key, but the cache is full. One key must go: which one?`, { minf, size: freq.size })
          const old = Number(H.buckets[minf][0].v)
          H.role(minf, 0, 'removed')
          t.step('evict', `Evict the front of bucket minf = ${minf}: key ${old}. It has the fewest uses, and among those it was used least recently.`, { minf, size: freq.size })
          H.buckets[minf].shift()
          freq.delete(old)
          V.delete(old)
          paint()
        }
        H.insert(1, op.k)
        freq.set(op.k, 1)
        V.set(op.k, op.v)
        minf = 1
        paint()
        H.role(1, H.buckets[1].length - 1, 'new')
        t.step('put', `Insert key ${op.k} at the back of bucket 1: a new key has been used once. The smallest count is now 1, so minf = 1.`, { minf, size: freq.size })
      }
      paint()
      t.step('get', 'Every operation touched one or two buckets and moved one key: O(1). minf only grows by one, or resets to 1 on an insert.', { minf, size: freq.size })
    }),
}

/* ───────────────────────── All O(1): max and min counts ───────────────────────── */

export const desAllOne: Algorithm = {
  id: 'des-all-one',
  title: 'Max and min counts in O(1): a list of count buckets',
  blurb: 'Counts change by one, so a key’s new bucket is always next to its old one. The list stays sorted without searching.',
  legend: { new: 'new count bucket', active: 'bucket the key moved into', removed: 'bucket left empty', compare: 'the key’s count', found: 'max or min' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'inc a, inc b, inc a, max, min, inc c, dec a, dec b, max, min' }],
  random: () => {
    const keys = ['a', 'b', 'c']
    const ops: string[] = []
    for (let i = 0; i < 9; i++) {
      const r = Math.random()
      ops.push(r < 0.5 ? `inc ${pick(keys)}` : r < 0.75 ? `dec ${pick(keys)}` : pick(['max', 'min']))
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
inc(k): c ← cnt[k]
  if no bucket c + 1: insert it right after bucket c       // @inc
  move k into bucket c + 1; cnt[k] ← c + 1                  // @inc
  if bucket c is now empty: unlink it                       // @gone
dec(k): c ← cnt[k] (skip if k is missing)
  if c > 1: move k into bucket c − 1 (insert it before c)  // @dec
  if bucket c is now empty: unlink it                       // @gone
max(): the last bucket's count; min(): the first's          // @max,min`,
    cpp: `
// node c = count c in a sorted doubly linked list; fc[c] = keys with count c
void inc(const string& k) {
    int c = cnt[k];
    if (fc[c + 1] == 0) insertAfter(c, c + 1);       // @inc
    fc[c + 1]++; cnt[k] = c + 1;                     // @inc
    if (c > 0 && --fc[c] == 0) unlink_(c);           // @gone
}
void dec(const string& k) {
    int c = cnt[k];
    if (c > 1) { if (fc[c - 1] == 0) insertAfter(prv[c], c - 1); fc[c - 1]++; }   // @dec
    if (--fc[c] == 0) unlink_(c);                    // @gone
}
int getMax() { return prv[0]; }                      // @max
int getMin() { return nxt[0]; }                      // @min`,
    java: `
// node c = count c in a sorted doubly linked list; fc[c] = keys with count c
void inc(String k) {
    int c = cnt.getOrDefault(k, 0);
    if (fc[c + 1] == 0) insertAfter(c, c + 1);       // @inc
    fc[c + 1]++; cnt.put(k, c + 1);                  // @inc
    if (c > 0 && --fc[c] == 0) unlink(c);            // @gone
}
void dec(String k) {
    int c = cnt.get(k);
    if (c > 1) { if (fc[c - 1] == 0) insertAfter(prv[c], c - 1); fc[c - 1]++; }   // @dec
    if (--fc[c] == 0) unlink(c);                     // @gone
}
int getMax() { return prv[0]; }                      // @max
int getMin() { return nxt[0]; }                      // @min`,
    python: `
# node c = count c in a sorted doubly linked list; fc[c] = keys with count c
def inc(k):
    c = cnt.get(k, 0)
    if fc[c + 1] == 0: insert_after(c, c + 1)    # @inc
    fc[c + 1] += 1; cnt[k] = c + 1               # @inc
    if c > 0:
        fc[c] -= 1
        if fc[c] == 0: unlink(c)                 # @gone
def dec(k):
    c = cnt[k]
    if c > 1:
        if fc[c - 1] == 0: insert_after(prv[c], c - 1)
        fc[c - 1] += 1                           # @dec
    fc[c] -= 1
    if fc[c] == 0: unlink(c)                     # @gone
def get_max(): return prv[0]                     # @max
def get_min(): return nxt[0]                     # @min`,
    js: `
// node c = count c in a sorted doubly linked list; fc[c] = keys with count c
function inc(k) {
  const c = cnt.get(k) || 0;
  if (fc[c + 1] === 0) insertAfter(c, c + 1);    // @inc
  fc[c + 1]++; cnt.set(k, c + 1);                // @inc
  if (c > 0 && --fc[c] === 0) unlink(c);         // @gone
}
function dec(k) {
  const c = cnt.get(k);
  if (c > 1) { if (fc[c - 1] === 0) insertAfter(prv[c], c - 1); fc[c - 1]++; }   // @dec
  if (--fc[c] === 0) unlink(c);                  // @gone
}
const getMax = () => prv[0];                     // @max
const getMin = () => nxt[0];                     // @min`,
    c: `
/* node c = count c in a sorted doubly linked list; fc[c] = keys with count c */
void inc(int k) {
    int c = cnt[k];
    if (fc[c + 1] == 0) insert_after(c, c + 1);      // @inc
    fc[c + 1]++; cnt[k] = c + 1;                     // @inc
    if (c > 0 && --fc[c] == 0) unlink_(c);           // @gone
}
void dec(int k) {
    int c = cnt[k];
    if (c > 1) { if (fc[c - 1] == 0) insert_after(prv[c], c - 1); fc[c - 1]++; }   // @dec
    if (--fc[c] == 0) unlink_(c);                    // @gone
}
int get_max(void) { return prv[0]; }                 // @max
int get_min(void) { return nxt[0]; }                 // @min`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const L0 = opsOf(ops, 12, 'inc a, dec a, max, min')
      const L = t.list('B', [], { label: 'count buckets, smallest count first', doubly: true, showHead: false })
      const M = t.map('cnt', { label: 'cnt: key → count' })
      const keys = new Map<number, string[]>()
      const nodeOf = new Map<number, string>()
      let order: number[] = []
      const label = (c: number) => `${c}: ${keys.get(c)!.join(' ')}`
      const paint = () => {
        L.clear()
        M.clear()
        for (const c of order) L.set(nodeOf.get(c)!, label(c))
        syncRecency(
          L,
          order.map((c) => nodeOf.get(c)!),
          ['min', 'max'],
        )
      }
      const ensure = (c: number, at: number) => {
        if (keys.has(c)) return false
        keys.set(c, [])
        nodeOf.set(c, L.add(`${c}:`))
        order.splice(at, 0, c)
        return true
      }
      const leave = (c: number, k: string) => {
        keys.set(
          c,
          keys.get(c)!.filter((x) => x !== k),
        )
        if (keys.get(c)!.length) return
        paint()
        L.role(nodeOf.get(c)!, 'removed')
        t.step('gone', `Bucket ${c} has no keys left: unlink it. Its neighbours now link to each other.`, {})
        L.remove(nodeOf.get(c)!)
        keys.delete(c)
        nodeOf.delete(c)
        order = order.filter((x) => x !== c)
      }
      paint()
      t.step('inc', 'No keys yet. Each bucket is a list node holding one count and the keys that have it.', {})
      for (const p of L0) {
        if ((p[0] === 'inc' || p[0] === 'dec') && p.length === 2) {
          const k = wordOf(p[1], p[0], 3)
          const c = Number(M.get(k) ?? 0)
          if (p[0] === 'dec' && c === 0) {
            paint()
            t.step('dec', `dec ${k}: ${k} is not present, so nothing happens.`, {})
            continue
          }
          const nc = p[0] === 'inc' ? c + 1 : c - 1
          if (nc > 0) {
            const pos = c === 0 ? 0 : order.indexOf(c) + (p[0] === 'inc' ? 1 : 0)
            const made = ensure(nc, pos)
            keys.get(nc)!.push(k)
            M.set(k, nc)
            paint()
            L.role(nodeOf.get(nc)!, made ? 'new' : 'active')
            M.mark(k, 'compare')
            const where = made ? ` There was no bucket ${nc}, so make one right ${p[0] === 'inc' ? (c === 0 ? 'at the front' : `after bucket ${c}`) : `before bucket ${c}`}: no search needed.` : ''
            t.step(p[0], `${p[0]} ${k}: its count goes from ${c} to ${nc}.${where}`, {})
          } else {
            M.delete(k)
            paint()
            t.step('dec', `dec ${k}: its count reaches 0, so ${k} is removed.`, {})
          }
          if (c > 0) leave(c, k)
        } else if ((p[0] === 'max' || p[0] === 'min') && p.length === 1) {
          paint()
          const c = order.length ? (p[0] === 'max' ? order[order.length - 1] : order[0]) : 0
          if (order.length) L.role(nodeOf.get(c)!, 'found')
          t.print(String(c))
          t.step(p[0], order.length ? `${p[0]}: the ${p[0] === 'max' ? 'last' : 'first'} bucket holds count ${c}. Reading an end of the list is O(1).` : `${p[0]}: there are no keys, so 0.`, { result: c })
        } else throw badOp(p, 'inc k, dec k, max or min')
      }
      paint()
      t.step('max', 'The list was never searched or sorted: every change happened next to a bucket we already had.', {})
    }),
}

/* ───────────────────────── Peeking iterator ───────────────────────── */

export const desPeeking: Algorithm = {
  id: 'des-peeking',
  title: 'A peeking iterator: read one value ahead',
  blurb: 'The inner iterator cannot look ahead. Keep the next value in a cache: peek reads the cache, next returns it and refills it.',
  legend: { compare: 'the cached value', found: 'returned', dim: 'already returned' },
  inputs: [
    { name: 'arr', label: 'Values', type: 'array', default: '4 9 2', maxLen: 8 },
    { name: 'ops', label: 'Calls', type: 'string', default: 'peek, peek, next, next, hasNext, peek, next, hasNext, next' },
  ],
  random: () => ({ arr: rarr(rint(2, 5), 1, 30).join(' '), ops: Array.from({ length: 8 }, () => pick(['peek', 'next', 'next', 'hasNext'])).join(', ') }),
  code: {
    pseudo: `
init: fill()                                     // @fill
fill(): if inner.hasNext(): cached ← inner.next(); has ← true
        else: has ← false                        // @fill
peek(): return cached                            // @peek
next(): r ← cached; fill(); return r             // @next
hasNext(): return has                            // @has`,
    cpp: `
struct PeekingIterator {
    Iterator it; bool has; int cached;
    PeekingIterator(Iterator i) : it(i) { fill(); }              // @fill
    void fill() { has = it.hasNext(); if (has) cached = it.next(); }   // @fill
    int peek() { return cached; }                                // @peek
    int next() { int r = cached; fill(); return r; }             // @next
    bool hasNext() { return has; }                               // @has
};`,
    java: `
class PeekingIterator {
    Iterator<Integer> it; boolean has; int cached;
    PeekingIterator(Iterator<Integer> i) { it = i; fill(); }     // @fill
    void fill() { has = it.hasNext(); if (has) cached = it.next(); }   // @fill
    int peek() { return cached; }                                // @peek
    int next() { int r = cached; fill(); return r; }             // @next
    boolean hasNext() { return has; }                            // @has
}`,
    python: `
class PeekingIterator:
    def __init__(self, it):
        self.it = it; self.fill()                # @fill
    def fill(self):
        self.cached = next(self.it, None)        # @fill
        self.has = self.cached is not None
    def peek(self): return self.cached           # @peek
    def next(self):
        r = self.cached; self.fill(); return r   # @next
    def hasNext(self): return self.has           # @has`,
    js: `
class PeekingIterator {
  constructor(it) { this.it = it; this.fill(); }                  // @fill
  fill() { const r = this.it.next(); this.has = !r.done; this.cached = r.value; }   // @fill
  peek() { return this.cached; }                                  // @peek
  next() { const r = this.cached; this.fill(); return r; }        // @next
  hasNext() { return this.has; }                                  // @has
}`,
    c: `
int has, cached;
void fill(void) { has = it_has_next(); if (has) cached = it_next(); }   // @fill
int peek(void) { return cached; }                                // @peek
int next(void) { int r = cached; fill(); return r; }             // @next
int has_next(void) { return has; }                               // @has`,
  },
  run: ({ arr, ops }) =>
    trace((t) => {
      const a = ints(arr, 'Values', -99, 999, 8)
      const L = opsOf(ops, 12, 'peek, next, hasNext')
      const A = t.array('a', a, { label: 'what the inner iterator walks over (it only moves forward)' })
      let inner = 0
      let has = false
      let cached: number | null = null
      const fill = () => {
        has = inner < a.length
        cached = has ? a[inner++] : null
      }
      const paint = () => {
        A.clear().ptr('inner', inner < a.length ? inner : null)
        for (let i = 0; i < inner - (has ? 1 : 0); i++) A.role(i, 'dim')
        if (has) A.role(inner - 1, 'compare')
      }
      fill()
      paint()
      t.step('fill', `Read the first value ahead of time: cached = ${cached}. The inner iterator has already moved past it.`, { cached, has: String(has) })
      for (const p of L) {
        const op = p[0]
        if (op === 'peek') {
          paint()
          if (has) A.role(inner - 1, 'found')
          t.print(has ? String(cached) : 'NONE')
          t.step('peek', has ? `peek: return the cache, ${cached}. Nothing moves, so peeking again gives ${cached} again.` : 'peek: nothing is cached; the values are used up.', { cached, has: String(has) })
        } else if (op === 'next') {
          if (!has) {
            paint()
            t.print('NONE')
            t.step('next', 'next: the values are used up.', { cached, has: String(has) })
            continue
          }
          const r = cached
          const pos = inner - 1
          fill()
          paint()
          A.role(pos, 'found')
          t.print(String(r))
          t.step('next', `next: return ${r}, then refill the cache from the inner iterator: ${has ? `cached = ${cached}` : 'nothing left, has = false'}.`, { cached, has: String(has) })
        } else if (op === 'hasNext') {
          paint()
          t.print(String(has))
          t.step('has', `hasNext: ${has}. It reads the flag; it does not call the inner iterator.`, { cached, has: String(has) })
        } else throw badOp(p, 'peek, next or hasNext')
      }
      paint()
      t.step('has', 'Every call is O(1), and the inner iterator was called exactly once per value.', { cached, has: String(has) })
    }),
}

/* ───────────────────────── Flatten a nested list ───────────────────────── */

type Nested = { name: string; items: (number | Nested)[] }

const parseNested = (s: string): Nested => {
  let i = 0
  let lists = 0
  let nums = 0
  const names = 'ABCDEFGHIJ'
  const read = (depth: number): Nested => {
    if (s[i] !== '[') throw new Error('A nested list starts with [, like [1,[4,[6]],7].')
    if (depth > 4) throw new Error('Keep the nesting at most 4 deep.')
    if (lists >= names.length) throw new Error('At most 10 lists.')
    const me: Nested = { name: names[lists++], items: [] }
    i++
    while (s[i] !== ']') {
      if (i >= s.length) throw new Error('A [ is never closed.')
      if (s[i] === '[') me.items.push(read(depth + 1))
      else {
        const m = /^-?\d+/.exec(s.slice(i))
        if (!m) throw new Error(`Unexpected "${s[i]}". Use numbers, commas and brackets.`)
        if (Math.abs(Number(m[0])) > 999) throw new Error('Keep numbers between −999 and 999.')
        me.items.push(Number(m[0]))
        if (++nums > 10) throw new Error('At most 10 numbers.')
        i += m[0].length
      }
      if (s[i] === ',') i++
    }
    i++
    return me
  }
  const root = read(1)
  if (i !== s.length) throw new Error('Extra text after the last ].')
  return root
}

export const desFlatten: Algorithm = {
  id: 'des-flatten',
  title: 'Flatten a nested list with a stack of positions',
  blurb: 'The top of the stack says where we are reading. A sub-list is pushed; a finished list is popped. Numbers come out one at a time.',
  legend: { active: 'being read', found: 'returned now', done: 'returned earlier', removed: 'finished: popped' },
  inputs: [{ name: 'nested', label: 'Nested list', type: 'string', default: '[1,[4,[6]],[],7]' }],
  random: () => pick([{ nested: '[[1,1],2,[1,1]]' }, { nested: '[1,[4,[6]],[],7]' }, { nested: '[[],[3,[5,[]]],8]' }, { nested: '[[2,[3]],[[4]],5]' }]),
  code: {
    pseudo: `
stack ← [(root, 0)]
hasNext():
  while stack is not empty:
    (list, i) ← top
    if i = len(list): pop                        // @pop
    else if list[i] is a list:
      top.i ← i + 1; push (list[i], 0)           // @push
    else: return true                            // @emit
  return false
next(): hasNext(); top.i ← top.i + 1; return list[i]   // @emit`,
    cpp: `
vector<pair<List*, int>> st{{root, 0}};
bool hasNext() {
    while (!st.empty()) {
        auto& [l, i] = st.back();
        if (i == (int)l->items.size()) st.pop_back();               // @pop
        else if (l->items[i].isList) { List* c = l->items[i++].list; st.push_back({c, 0}); }   // @push
        else return true;                                           // @emit
    }
    return false;
}
int next() { hasNext(); auto& [l, i] = st.back(); return l->items[i++].val; }   // @emit`,
    java: `
Deque<Object[]> st = new ArrayDeque<>();        // {list, index}
boolean hasNext() {
    while (!st.isEmpty()) {
        List<Object> l = (List<Object>) st.peek()[0]; int i = (int) st.peek()[1];
        if (i == l.size()) st.pop();                                  // @pop
        else if (l.get(i) instanceof List) { st.peek()[1] = i + 1; st.push(new Object[]{l.get(i), 0}); }   // @push
        else return true;                                             // @emit
    }
    return false;
}
int next() { hasNext(); Object[] top = st.peek(); int i = (int) top[1]; top[1] = i + 1; return (int) ((List<Object>) top[0]).get(i); }   // @emit`,
    python: `
st = [[root, 0]]
def hasNext():
    while st:
        lst, i = st[-1]
        if i == len(lst): st.pop()                       # @pop
        elif isinstance(lst[i], list):
            st[-1][1] += 1; st.append([lst[i], 0])       # @push
        else: return True                                # @emit
    return False
def next():
    hasNext(); st[-1][1] += 1
    return st[-1][0][st[-1][1] - 1]                      # @emit`,
    js: `
const st = [[root, 0]];
function hasNext() {
  while (st.length) {
    const top = st[st.length - 1], [lst, i] = top;
    if (i === lst.length) st.pop();                                // @pop
    else if (Array.isArray(lst[i])) { top[1]++; st.push([lst[i], 0]); }   // @push
    else return true;                                              // @emit
  }
  return false;
}
function next() { hasNext(); const top = st[st.length - 1]; return top[0][top[1]++]; }   // @emit`,
    c: `
int sl[MAXD], si[MAXD], sp = 1;                  /* stack of (list id, index) */
int has_next(void) {
    while (sp) {
        int l = sl[sp - 1], i = si[sp - 1];
        if (i == lists[l].n) sp--;                                   // @pop
        else if (lists[l].kind[i]) { si[sp - 1]++; sl[sp] = lists[l].v[i]; si[sp++] = 0; }   // @push
        else return 1;                                               // @emit
    }
    return 0;
}
long long next(void) { has_next(); return lists[sl[sp - 1]].v[si[sp - 1]++]; }   // @emit`,
  },
  run: ({ nested }) =>
    trace((t) => {
      const root = parseNested(String(nested).replace(/\s+/g, ''))
      const T = t.tree('T', { label: 'the nested list as a tree: each list is a node, its items are its children' })
      const idOf = new Map<Nested, string>()
      const leafOf = new Map<string, string>()
      const build = (l: Nested): string => {
        const id = T.node(`${l.name}[ ]`)
        idOf.set(l, id)
        l.items.forEach((x, k) => {
          const c = typeof x === 'number' ? T.node(x) : build(x)
          if (typeof x === 'number') leafOf.set(`${l.name}${k}`, c)
          T.addChild(id, c)
        })
        return id
      }
      T.setRoot(build(root))
      const S = t.stack('st', 'stack of (list, next index)')
      const st: [Nested, number][] = [[root, 0]]
      const shown = (f: [Nested, number]) => `${f[0].name}, ${f[1]}`
      S.push(shown(st[0]))
      const done = new Set<string>()
      const paint = () => {
        T.clear()
        S.clear()
        for (const d of done) T.role(d, 'done')
        st.forEach((f, k) => S.set(k, shown(f)))
      }
      paint()
      T.role(idOf.get(root)!, 'active')
      t.step('push', `Start with list ${root.name} at index 0 on the stack.`, {})
      while (st.length) {
        const top = st[st.length - 1]
        const [l, i] = top
        if (i === l.items.length) {
          paint()
          S.role(st.length - 1, 'removed')
          t.step('pop', `List ${l.name} is finished (index ${i} = its length): pop it and continue in its parent.`, {})
          st.pop()
          S.pop()
          continue
        }
        const x = l.items[i]
        top[1] = i + 1
        if (typeof x !== 'number') {
          st.push([x, 0])
          S.push(shown([x, 0]))
          paint()
          T.role(idOf.get(x)!, 'active')
          t.step('push', `Item ${i} of ${l.name} is a list, ${x.name}. Move ${l.name} on to index ${i + 1}, then push (${x.name}, 0): go down into it.`, {})
          continue
        }
        const leaf = leafOf.get(`${l.name}${i}`)!
        paint()
        T.role(leaf, 'found')
        t.print(String(x))
        t.step('emit', `Item ${i} of ${l.name} is the number ${x}: return it. The top moves on to index ${i + 1}.`, { value: x })
        done.add(leaf)
      }
      paint()
      t.step('pop', 'The stack is empty: every number was returned, in order, without building a flat copy first.', {})
    }),
}

/* ───────────────────────── BST iterator ───────────────────────── */

export const desBstIter: Algorithm = {
  id: 'des-bst-iter',
  title: 'An iterator over a BST: a stack of left children',
  blurb: 'The stack holds the path of nodes still to visit. Its top is always the next smallest value. After it, go right once and then all the way left.',
  legend: { active: 'pushed', found: 'returned now', done: 'returned earlier' },
  inputs: [{ name: 'arr', label: 'Insert into the BST, in order', type: 'array', default: '7 3 15 9 20 5', maxLen: 8 }],
  random: () => {
    const s = new Set<number>()
    while (s.size < rint(5, 7)) s.add(rint(1, 30))
    return { arr: [...s].join(' ') }
  },
  code: {
    pseudo: `
pushLeft(x): while x ≠ null: push x; x ← x.left  // @push
init: pushLeft(root)                             // @push
next():
  x ← pop()                                      // @next
  pushLeft(x.right)                              // @right
  return x.val
hasNext(): return stack is not empty`,
    cpp: `
stack<Node*> st;
void pushLeft(Node* x) { while (x) { st.push(x); x = x->left; } }   // @push
int next() {
    Node* x = st.top(); st.pop();                 // @next
    pushLeft(x->right);                           // @right
    return x->val;
}
bool hasNext() { return !st.empty(); }`,
    java: `
Deque<Node> st = new ArrayDeque<>();
void pushLeft(Node x) { while (x != null) { st.push(x); x = x.left; } }   // @push
int next() {
    Node x = st.pop();                            // @next
    pushLeft(x.right);                            // @right
    return x.val;
}
boolean hasNext() { return !st.isEmpty(); }`,
    python: `
st = []
def push_left(x):
    while x: st.append(x); x = x.left            # @push
def next():
    x = st.pop()                                 # @next
    push_left(x.right)                           # @right
    return x.val
def hasNext(): return bool(st)`,
    js: `
const st = [];
const pushLeft = (x) => { while (x) { st.push(x); x = x.left; } };   // @push
function next() {
  const x = st.pop();                            // @next
  pushLeft(x.right);                             // @right
  return x.val;
}
const hasNext = () => st.length > 0;`,
    c: `
Node *st[MAXH]; int sp = 0;
void push_left(Node *x) { while (x) { st[sp++] = x; x = x->left; } }   // @push
int next(void) {
    Node *x = st[--sp];                           // @next
    push_left(x->right);                          // @right
    return x->val;
}
int has_next(void) { return sp > 0; }`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = ints(arr, 'Values', 1, 99, 8)
      if (new Set(a).size !== a.length) throw new Error('Give distinct values.')
      const T = t.tree('bst', { binary: true, label: 'the BST' })
      const id = new Map<number, string>()
      for (const v of a) {
        const n = T.node(v)
        id.set(v, n)
        if (id.size === 1) {
          T.setRoot(n)
          continue
        }
        let cur = id.get(a[0])!
        for (;;) {
          const side = v < Number(T.v(cur)) ? 0 : 1
          const next = side === 0 ? T.left(cur) : T.right(cur)
          if (!next) {
            T.setChild(cur, side, n)
            break
          }
          cur = next
        }
      }
      const S = t.stack('st', 'stack: the left path still to visit')
      const st: string[] = []
      const done = new Set<string>()
      const paint = () => {
        T.clear()
        S.clear()
        for (const d of done) T.role(d, 'done')
      }
      const pushLeft = (x: string | null, why: string) => {
        if (!x) return
        while (x) {
          st.push(x)
          S.push(T.v(x)!)
          paint()
          T.role(x, 'active')
          t.step('push', `${why}push ${T.v(x)}, then go to its left child${T.left(x) ? ` (${T.v(T.left(x))})` : ': there is none, stop'}.`, { size: st.length })
          why = ''
          x = T.left(x)
        }
      }
      pushLeft(T.root, 'Start: ')
      while (st.length) {
        const x = st.pop()!
        S.pop()
        paint()
        T.role(x, 'found')
        t.print(String(T.v(x)))
        t.step('next', `next: pop ${T.v(x)}. Nothing smaller is left: its left side is done and everything below it on the stack is larger.`, { size: st.length, value: T.v(x)! })
        done.add(x)
        const r = T.right(x)
        if (!r) {
          paint()
          t.step('right', `${T.v(x)} has no right child, so nothing is pushed. The next smallest is ${st.length ? `the new top, ${T.v(st[st.length - 1])}` : 'none: we are done'}.`, { size: st.length })
        } else pushLeft(r, `${T.v(x)} has a right subtree: `)
      }
      paint()
      t.step('right', 'Each node was pushed once and popped once: next is O(1) on average, and the stack never held more than the tree’s height.', { size: 0 })
    }),
}

/* ───────────────────────── Zigzag iterator ───────────────────────── */

export const desZigzag: Algorithm = {
  id: 'des-zigzag',
  title: 'Taking turns over k lists: a queue of iterators',
  blurb: 'Take the front iterator, read one element, and send it to the back if it has more. Lists that run out simply leave the queue.',
  legend: { active: 'read now', done: 'already read', removed: 'list used up' },
  inputs: [{ name: 'lists', label: 'Lists, separated by |', type: 'string', default: '1 2 | 3 4 5 6 | 7' }],
  random: () => ({ lists: Array.from({ length: rint(2, 3) }, () => rarr(rint(0, 4), 1, 9).join(' ')).join(' | ') }),
  code: {
    pseudo: `
q ← queue of (list, 0) for every non-empty list  // @take
while q is not empty:
  (i, j) ← q.pop_front(); output lists[i][j]     // @take
  if j + 1 < len(lists[i]): q.push_back((i, j + 1))   // @take
  else: list i is used up                        // @drop`,
    cpp: `
queue<pair<int,int>> q;                          // (list, position)
for (int i = 0; i < k; i++) if (!L[i].empty()) q.push({i, 0});
while (!q.empty()) {
    auto [i, j] = q.front(); q.pop(); out.push_back(L[i][j]);   // @take
    if (j + 1 < (int)L[i].size()) q.push({i, j + 1});           // @take
    // else: list i is used up and stays out of the queue       // @drop
}`,
    java: `
ArrayDeque<int[]> q = new ArrayDeque<>();        // {list, position}
for (int i = 0; i < k; i++) if (L[i].length > 0) q.add(new int[]{i, 0});
while (!q.isEmpty()) {
    int[] c = q.poll(); out.add(L[c[0]][c[1]]);                 // @take
    if (c[1] + 1 < L[c[0]].length) q.add(new int[]{c[0], c[1] + 1});   // @take
    // else: list c[0] is used up                               // @drop
}`,
    python: `
q = deque((i, 0) for i in range(k) if lists[i])
while q:
    i, j = q.popleft(); out.append(lists[i][j])  # @take
    if j + 1 < len(lists[i]):
        q.append((i, j + 1))                     # @take
    # else: list i is used up                    # @drop`,
    js: `
const q = []; let head = 0;                      // (list, position)
for (let i = 0; i < k; i++) if (L[i].length) q.push([i, 0]);
while (head < q.length) {
  const [i, j] = q[head++]; out.push(L[i][j]);   // @take
  if (j + 1 < L[i].length) q.push([i, j + 1]);   // @take
  // else: list i is used up                     // @drop
}`,
    c: `
for (int i = 0; i < k; i++) if (len[i]) { ql[tl] = i; qp[tl++] = 0; }
while (h < tl) {
    int i = ql[h], j = qp[h++]; printf("%d ", L[i][j]);   // @take
    if (j + 1 < len[i]) { ql[tl] = i; qp[tl++] = j + 1; } // @take
    /* else: list i is used up */                         // @drop
}`,
  },
  run: ({ lists }) =>
    trace((t) => {
      const rows = String(lists)
        .split('|')
        .map((s) => s.trim())
      if (rows.length < 1 || rows.length > 4) throw new Error('Give 1 to 4 lists, separated by |.')
      const L = rows.map((r, i) => (r ? ints(r, `List ${i + 1}`, -99, 999, 5) : []))
      const w = Math.max(1, ...L.map((l) => l.length))
      const G = t.grid(
        'g',
        L.map((l) => [...l, ...Array(w - l.length).fill(null)]),
        { label: 'the lists, one per row', rowLabels: L.map((_, i) => `L${i + 1}`) },
      )
      const Q = t.queue('q', 'queue of iterators (list, next position)')
      const q: [number, number][] = []
      for (let i = 0; i < L.length; i++) if (L[i].length) q.push([i, 0])
      const done: [number, number][] = []
      const paint = () => {
        G.clear()
        Q.clear()
        for (const [r, c] of done) G.role(r, c, 'done')
      }
      for (const [i, j] of q) Q.push(`L${i + 1}, ${j}`)
      paint()
      t.step('take', `Put an iterator for each non-empty list in the queue${L.some((l) => !l.length) ? ' (an empty list never enters)' : ''}.`, {})
      while (q.length) {
        const [i, j] = q.shift()!
        Q.pop()
        paint()
        G.role(i, j, 'active')
        t.print(String(L[i][j]))
        if (j + 1 < L[i].length) {
          q.push([i, j + 1])
          Q.push(`L${i + 1}, ${j + 1}`)
          paint()
          G.role(i, j, 'active')
          t.step('take', `Take L${i + 1} from the front: output ${L[i][j]}. It has more, so it goes to the back of the queue.`, { value: L[i][j] })
        } else {
          t.step('drop', `Take L${i + 1} from the front: output ${L[i][j]}. That was its last element, so it does not go back.`, { value: L[i][j] })
        }
        done.push([i, j])
      }
      paint()
      t.step('drop', 'The queue is empty. Each element was read once, and a short list never made us check it again: O(total + k).', {})
    }),
}

/* ───────────────────────── Run-length iterator ───────────────────────── */

export const desRle: Algorithm = {
  id: 'des-rle',
  title: 'A run-length iterator: never expand the runs',
  blurb: 'Keep a pointer to the current run and how many copies are left in it. next n eats whole runs, then takes the rest from one run.',
  legend: { write: 'copies taken from this run', removed: 'run used up', dim: 'used up earlier', found: 'answer' },
  inputs: [
    { name: 'enc', label: 'Encoding: count value count value …', type: 'array', default: '3 8 0 9 2 5', maxLen: 10 },
    { name: 'ops', label: 'Calls', type: 'string', default: 'next 2, next 1, next 1, next 2' },
  ],
  random: () => {
    const enc: number[] = []
    for (let i = 0; i < rint(2, 4); i++) enc.push(rint(0, 4), rint(1, 9))
    return { enc: enc.join(' '), ops: Array.from({ length: 4 }, () => `next ${rint(1, 4)}`).join(', ') }
  },
  code: {
    pseudo: `
i ← 0                          // current run; left[i] = copies still in it
next(n):
  while i < runs and n > 0:
    if left[i] ≥ n: left[i] ← left[i] − n; ans ← val[i]; n ← 0   // @take
    else: n ← n − left[i]; i ← i + 1                          // @eat
  return n = 0 ? ans : −1                                     // @take,out`,
    cpp: `
long long next(long long n) {
    long long ans = -1;
    while (i < m && n > 0) {
        if (left[i] >= n) { left[i] -= n; ans = val[i]; n = 0; if (!left[i]) i++; }   // @take
        else { n -= left[i]; i++; }                                                // @eat
    }
    return n == 0 ? ans : -1;                                                      // @take,out
}`,
    java: `
long next(long n) {
    long ans = -1;
    while (i < m && n > 0) {
        if (left[i] >= n) { left[i] -= n; ans = val[i]; n = 0; if (left[i] == 0) i++; }   // @take
        else { n -= left[i]; i++; }                                                    // @eat
    }
    return n == 0 ? ans : -1;                                                          // @take,out
}`,
    python: `
def next(n):
    global i
    ans = -1
    while i < m and n > 0:
        if left[i] >= n:
            left[i] -= n; ans = val[i]; n = 0    # @take
            if left[i] == 0: i += 1
        else:
            n -= left[i]; i += 1                 # @eat
    return ans if n == 0 else -1                 # @take,out`,
    js: `
function next(n) {
  let ans = -1;
  while (i < m && n > 0) {
    if (left[i] >= n) { left[i] -= n; ans = val[i]; n = 0; if (!left[i]) i++; }   // @take
    else { n -= left[i]; i++; }                                                // @eat
  }
  return n === 0 ? ans : -1;                                                   // @take,out
}`,
    c: `
long long next(long long n) {
    long long ans = -1;
    while (i < m && n > 0) {
        if (left[i] >= n) { left[i] -= n; ans = val[i]; n = 0; if (!left[i]) i++; }   // @take
        else { n -= left[i]; i++; }                                                // @eat
    }
    return n == 0 ? ans : -1;                                                      // @take,out
}`,
  },
  run: ({ enc, ops }) =>
    trace((t) => {
      const e = ints(enc, 'Encoding', 0, 99, 10, 2)
      if (e.length % 2) throw new Error('The encoding needs pairs: count value count value …')
      const L = opsOf(ops, 8, 'next 2, next 1').map((p) => {
        if (p[0] !== 'next' || p.length !== 2) throw badOp(p, 'next n')
        return intOf(p[1], 'next', 1, 99)
      })
      const m = e.length / 2
      const left = Array.from({ length: m }, (_, k) => e[2 * k])
      const val = Array.from({ length: m }, (_, k) => e[2 * k + 1])
      const cell = (k: number) => `${left[k]} × ${val[k]}`
      const A = t.array('runs', left.map((_, k) => cell(k)), { label: 'runs: copies left × value' })
      let i = 0
      const paint = () => {
        A.clear().ptr('i', i < m ? i : null)
        for (let k = 0; k < i; k++) A.role(k, 'dim')
      }
      paint()
      t.step('take', `The sequence has ${left.reduce((x, y) => x + y, 0)} values in ${m} runs, but we only store the runs.`, { i })
      for (const n0 of L) {
        let n = n0
        let ans = -1
        while (i < m && n > 0) {
          if (left[i] >= n) {
            left[i] -= n
            ans = val[i]
            A.set(i, cell(i))
            paint()
            A.role(i, left[i] ? 'write' : 'removed')
            t.step('take', `next ${n0}: run ${i} has enough copies; take the last ${n} from it, leaving ${left[i]}. The answer is ${ans}.`, { i, need: 0 })
            n = 0
            if (!left[i]) i++
          } else {
            paint()
            A.role(i, 'removed')
            t.step('eat', `next ${n0}: run ${i} holds only ${left[i]}${left[i] ? '' : ' (an empty run)'}. Eat all of it and move on; still need ${n - left[i]}.`, { i, need: n - left[i] })
            n -= left[i]
            left[i] = 0
            A.set(i, cell(i))
            i++
          }
        }
        paint()
        if (n > 0) {
          t.print('-1')
          t.step('out', `next ${n0}: the runs ran out with ${n} still needed, so −1. The sequence stays used up.`, { i, need: n })
        } else t.print(String(ans))
      }
      paint()
      t.step('take', 'The pointer only moved forward, so all calls together cost O(runs + calls), however large the counts.', { i })
    }),
}

export const algorithms2 = [desLfu, desAllOne, desPeeking, desFlatten, desBstIter, desZigzag, desRle]
