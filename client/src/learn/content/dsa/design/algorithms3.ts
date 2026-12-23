import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { badOp, intOf, num, opsOf, pick, wordOf } from './common'

/* Design problems — animations, part 3: hash maps from scratch, rate limiters and time-based stores. */

/* ───────────────────────── A hash map with chaining ───────────────────────── */

export const desHashmap: Algorithm = {
  id: 'des-hashmap',
  title: 'A hash map from scratch: buckets and chains',
  blurb: 'The hash picks one bucket; the key lives in that bucket’s chain and nowhere else. Collisions just make a chain longer.',
  legend: { compare: 'the bucket h(k)', new: 'inserted', write: 'value updated', found: 'found', removed: 'removed' },
  inputs: [
    { name: 'm', label: 'Buckets', type: 'number', default: '5' },
    { name: 'ops', label: 'Operations', type: 'string', default: 'put 1 10, put 6 60, put 11 5, get 6, put 6 7, get 3, remove 1, get 11, get 1' },
  ],
  random: () => {
    const ops: string[] = []
    for (let i = 0; i < 8; i++) {
      const k = pick([1, 2, 6, 7, 11, 12])
      const r = Math.random()
      ops.push(r < 0.5 ? `put ${k} ${rint(1, 99)}` : r < 0.8 ? `get ${k}` : `remove ${k}`)
    }
    return { m: '5', ops: ops.join(', ') }
  },
  code: {
    pseudo: `
h(k) = k mod m; bucket[b] is a list of (key, value)
put(k, v): b ← h(k); if k is in bucket[b]: overwrite v   // @update
           else: append (k, v) to bucket[b]               // @put
get(k):    scan bucket[h(k)]; return v if found           // @get
           else return −1                                 // @miss
remove(k): scan bucket[h(k)]; delete the pair if found    // @remove,miss`,
    cpp: `
vector<vector<pair<int,int>>> bucket(m);
int find(vector<pair<int,int>>& b, int k) { for (int i = 0; i < (int)b.size(); i++) if (b[i].first == k) return i; return -1; }
void put(int k, int v) {
    auto& b = bucket[k % m]; int i = find(b, k);
    if (i >= 0) b[i].second = v;                 // @update
    else b.push_back({k, v});                    // @put
}
int get(int k) {
    auto& b = bucket[k % m]; int i = find(b, k);
    if (i >= 0) return b[i].second;              // @get
    return -1;                                   // @miss
}
void remove(int k) {
    auto& b = bucket[k % m]; int i = find(b, k);
    if (i >= 0) { b[i] = b.back(); b.pop_back(); }   // @remove,miss
}`,
    java: `
class Node { int key, val; Node next; }
Node[] bucket = new Node[m];
void put(int k, int v) {
    Node x = bucket[k % m];
    while (x != null && x.key != k) x = x.next;
    if (x != null) x.val = v;                                   // @update
    else { Node n = new Node(); n.key = k; n.val = v; n.next = bucket[k % m]; bucket[k % m] = n; }   // @put
}
int get(int k) {
    for (Node x = bucket[k % m]; x != null; x = x.next) if (x.key == k) return x.val;   // @get
    return -1;                                                  // @miss
}
void remove(int k) {
    Node dummy = new Node(); dummy.next = bucket[k % m]; Node x = dummy;
    while (x.next != null && x.next.key != k) x = x.next;
    if (x.next != null) x.next = x.next.next;                   // @remove,miss
    bucket[k % m] = dummy.next;
}`,
    python: `
bucket = [[] for _ in range(m)]
def put(k, v):
    b = bucket[k % m]
    for pair in b:
        if pair[0] == k: pair[1] = v; return     # @update
    b.append([k, v])                             # @put
def get(k):
    for key, v in bucket[k % m]:
        if key == k: return v                    # @get
    return -1                                    # @miss
def remove(k):
    b = bucket[k % m]
    for i, pair in enumerate(b):
        if pair[0] == k: b[i] = b[-1]; b.pop(); return   # @remove,miss`,
    js: `
const bucket = Array.from({ length: m }, () => []);
function put(k, v) {
  const b = bucket[k % m], i = b.findIndex((p) => p[0] === k);
  if (i >= 0) b[i][1] = v;                       // @update
  else b.push([k, v]);                           // @put
}
function get(k) {
  const p = bucket[k % m].find((p) => p[0] === k);
  return p ? p[1] : -1;                          // @get,miss
}
function remove(k) {
  const b = bucket[k % m], i = b.findIndex((p) => p[0] === k);
  if (i >= 0) { b[i] = b[b.length - 1]; b.pop(); }   // @remove,miss
}`,
    c: `
int head[M], nxt[MAXN], key[MAXN], val[MAXN], nn = 0;   /* chains; 0 = end */
void put(int k, int v) {
    int x = head[k % M];
    while (x && key[x] != k) x = nxt[x];
    if (x) val[x] = v;                                     // @update
    else { x = ++nn; key[x] = k; val[x] = v; nxt[x] = head[k % M]; head[k % M] = x; }   // @put
}
int get(int k) {
    for (int x = head[k % M]; x; x = nxt[x]) if (key[x] == k) return val[x];   // @get
    return -1;                                             // @miss
}
void remove_(int k) {
    int prev = 0, x = head[k % M];
    while (x && key[x] != k) { prev = x; x = nxt[x]; }
    if (x) { if (prev) nxt[prev] = nxt[x]; else head[k % M] = nxt[x]; }   // @remove,miss
}`,
  },
  run: ({ m, ops }) =>
    trace((t) => {
      const M = num(m, 'Buckets', 2, 8)
      const L = opsOf(ops, 12, 'put 1 10, get 1, remove 1')
      const H = t.hash('h', M, { label: `buckets: h(k) = k mod ${M}; each entry is key:value` })
      const keyOf = (b: number, i: number) => Number(String(H.buckets[b][i].v).split(':')[0])
      const find = (b: number, k: number) => H.buckets[b].findIndex((_, i) => keyOf(b, i) === k)
      H.clear()
      t.step('put', `${M} empty buckets. A key k always goes to bucket k mod ${M}.`, {})
      for (const p of L) {
        const op = p[0]
        if (!['put', 'get', 'remove'].includes(op) || p.length !== (op === 'put' ? 3 : 2)) throw badOp(p, 'put k v, get k or remove k')
        const k = intOf(p[1], `${op} key`, 0, 99)
        const b = k % M
        const i = find(b, k)
        H.clear().role(b, null, 'compare')
        const hs = `h(${k}) = ${k} mod ${M} = ${b}`
        if (op === 'put') {
          const v = intOf(p[2], 'put value', 0, 999)
          if (i >= 0) {
            H.set(b, i, `${k}:${v}`).role(b, i, 'write')
            t.step('update', `put ${k} ${v}: ${hs}. Key ${k} is already in that chain: overwrite its value.`, { k, b })
          } else {
            const at = H.insert(b, `${k}:${v}`)
            H.role(b, at, 'new')
            t.step('put', `put ${k} ${v}: ${hs}. Not in the chain, so append it${at > 0 ? `: a collision, the chain now holds ${at + 1}` : ''}.`, { k, b })
          }
        } else if (op === 'get') {
          if (i >= 0) {
            H.role(b, i, 'found')
            const v = String(H.buckets[b][i].v).split(':')[1]
            t.print(v)
            t.step('get', `get ${k}: ${hs}. Walk only that chain: found, value ${v}. No other bucket is looked at.`, { k, b })
          } else {
            t.print('-1')
            t.step('miss', `get ${k}: ${hs}. The chain has no key ${k}, so −1.`, { k, b })
          }
        } else if (i >= 0) {
          H.role(b, i, 'removed')
          t.step('remove', `remove ${k}: ${hs}. Found in the chain: unlink it.`, { k, b })
          H.remove(b, i)
          H.clear()
        } else t.step('miss', `remove ${k}: ${hs}. Not there, nothing to do.`, { k, b })
      }
      H.clear()
      t.step('get', `With about as many buckets as keys, chains stay short and every operation is O(1) on average. Real maps double the buckets and rehash when they fill.`, {})
    }),
}

/* ───────────────────────── Linear probing ───────────────────────── */

export const desLinearProbe: Algorithm = {
  id: 'des-linear-probe',
  title: 'Open addressing: walk to the next free slot',
  blurb: 'Every number lives in the table itself. It tries its home slot, then the next, wrapping round. A search follows the same path and stops at an empty slot.',
  legend: { compare: 'slot being probed', write: 'stored here', found: 'found', removed: 'empty slot: not here' },
  inputs: [
    { name: 'm', label: 'Slots', type: 'number', default: '7' },
    { name: 'ops', label: 'Operations', type: 'string', default: 'insert 10, insert 3, insert 17, insert 24, find 17, find 31, insert 5' },
  ],
  random: () => ({ m: '7', ops: Array.from({ length: 6 }, () => `${Math.random() < 0.6 ? 'insert' : 'find'} ${rint(0, 40)}`).join(', ') }),
  code: {
    pseudo: `
probe(x): i ← x mod m                            // @home
          while slot[i] is full and slot[i] ≠ x:
            i ← (i + 1) mod m                    // @probe
insert(x): i ← probe(x); if slot[i] is empty: slot[i] ← x   // @store
find(x):   i ← probe(x); return slot[i] = x      // @found,missing`,
    cpp: `
int probe(long long x) {
    int i = x % m;                                        // @home
    while (slot[i] != -1 && slot[i] != x) i = (i + 1) % m;   // @probe
    return i;
}
void insert(long long x) { int i = probe(x); if (slot[i] == -1) slot[i] = x; }   // @store
bool find(long long x) { return slot[probe(x)] == x; }   // @found,missing`,
    java: `
int probe(long x) {
    int i = (int) (x % m);                                // @home
    while (slot[i] != -1 && slot[i] != x) i = (i + 1) % m;   // @probe
    return i;
}
void insert(long x) { int i = probe(x); if (slot[i] == -1) slot[i] = x; }   // @store
boolean find(long x) { return slot[probe(x)] == x; }     // @found,missing`,
    python: `
def probe(x):
    i = x % m                                    # @home
    while slot[i] is not None and slot[i] != x:
        i = (i + 1) % m                          # @probe
    return i
def insert(x):
    i = probe(x)
    if slot[i] is None: slot[i] = x              # @store
def find(x): return slot[probe(x)] == x          # @found,missing`,
    js: `
function probe(x) {
  let i = x % m;                                          // @home
  while (slot[i] !== null && slot[i] !== x) i = (i + 1) % m;   // @probe
  return i;
}
function insert(x) { const i = probe(x); if (slot[i] === null) slot[i] = x; }   // @store
const find = (x) => slot[probe(x)] === x;                 // @found,missing`,
    c: `
int probe(long long x) {
    int i = x % m;                                        // @home
    while (slot[i] != -1 && slot[i] != x) i = (i + 1) % m;   // @probe
    return i;
}
void insert(long long x) { int i = probe(x); if (slot[i] == -1) slot[i] = x; }   // @store
int find(long long x) { return slot[probe(x)] == x; }    // @found,missing`,
  },
  run: ({ m, ops }) =>
    trace((t) => {
      const M = num(m, 'Slots', 3, 11)
      const L = opsOf(ops, 10, 'insert 10, find 10')
      const A = t.array('slot', Array(M).fill(null), { label: `the table: home slot of x is x mod ${M}` })
      let filled = 0
      for (const p of L) {
        if ((p[0] !== 'insert' && p[0] !== 'find') || p.length !== 2) throw badOp(p, 'insert x or find x')
        const x = intOf(p[1], p[0], 0, 99)
        if (p[0] === 'insert' && filled === M - 1 && !A.values().includes(x)) throw new Error('Keep at least one slot empty: the table must never be full.')
        let i = x % M
        let probes = 1
        A.clear().ptr('i', i).role(i, 'compare')
        t.step('home', `${p[0]} ${x}: home slot ${x} mod ${M} = ${i}.${A.get(i) != null && A.get(i) !== x ? ` It holds ${A.get(i)}.` : ''}`, { x, probes })
        while (A.get(i) != null && A.get(i) !== x) {
          i = (i + 1) % M
          probes++
          A.clear().ptr('i', i).role(i, 'compare')
          t.step('probe', `Occupied by another number: try the next slot, ${i}${i === 0 ? ' (wrapped round)' : ''}.`, { x, probes })
        }
        A.clear().ptr('i', i)
        if (p[0] === 'insert') {
          if (A.get(i) == null) {
            A.set(i, x)
            filled++
            A.role(i, 'write')
            t.step('store', `Slot ${i} is empty: store ${x} there after ${probes} probe${probes === 1 ? '' : 's'}.`, { x, probes })
          } else {
            A.role(i, 'found')
            t.step('store', `${x} is already stored in slot ${i}: nothing changes.`, { x, probes })
          }
        } else if (A.get(i) === x) {
          A.role(i, 'found')
          t.print(`found ${probes}`)
          t.step('found', `Found ${x} in slot ${i} after ${probes} probe${probes === 1 ? '' : 's'}.`, { x, probes })
        } else {
          A.role(i, 'removed')
          t.print(`missing ${probes}`)
          t.step('missing', `Slot ${i} is empty, so ${x} is not in the table: had it been inserted, it would be here or earlier on this path.`, { x, probes })
        }
      }
      A.clear().ptr('i', null)
      t.step('found', 'Full slots that sit together form a cluster, and every number landing in it walks to its end. Keep the table well under full.', {})
    }),
}

/* ───────────────────────── Randomized set ───────────────────────── */

export const desRandomizedSet: Algorithm = {
  id: 'des-randomized-set',
  title: 'Insert, delete, random pick: fill the hole with the last element',
  blurb: 'An array allows a random index; a map from element to index finds anything. Deleting moves the last element into the gap, so the array never has holes.',
  legend: { new: 'appended', removed: 'deleted', active: 'moved into the hole', found: 'picked', compare: 'looked up in the map' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'insert 4, insert 7, insert 2, insert 9, remove 7, insert 4, at 1, remove 9, remove 5, at 0' }],
  random: () => ({ ops: Array.from({ length: 9 }, () => { const r = Math.random(); return r < 0.5 ? `insert ${rint(1, 9)}` : r < 0.8 ? `remove ${rint(1, 9)}` : `at ${rint(0, 3)}` }).join(', ') }),
  code: {
    pseudo: `
insert(x): if x in pos: return false            // @dup
           pos[x] ← len(arr); append x          // @insert
remove(x): if x not in pos: return false        // @missing
           i ← pos[x]; last ← arr[len − 1]       // @remove
           arr[i] ← last; pos[last] ← i; pop the end; delete pos[x]   // @move
getRandom(): return arr[random index]           // @at`,
    cpp: `
vector<int> arr; unordered_map<int,int> pos;
bool insert(int x) {
    if (pos.count(x)) return false;               // @dup
    pos[x] = arr.size(); arr.push_back(x); return true;   // @insert
}
bool remove(int x) {
    if (!pos.count(x)) return false;              // @missing
    int i = pos[x], last = arr.back();            // @remove
    arr[i] = last; pos[last] = i; arr.pop_back(); pos.erase(x); return true;   // @move
}
int getRandom() { return arr[rand() % arr.size()]; }   // @at`,
    java: `
ArrayList<Integer> arr = new ArrayList<>(); HashMap<Integer, Integer> pos = new HashMap<>();
boolean insert(int x) {
    if (pos.containsKey(x)) return false;         // @dup
    pos.put(x, arr.size()); arr.add(x); return true;   // @insert
}
boolean remove(int x) {
    if (!pos.containsKey(x)) return false;        // @missing
    int i = pos.get(x), last = arr.get(arr.size() - 1);   // @remove
    arr.set(i, last); pos.put(last, i); arr.remove(arr.size() - 1); pos.remove(x); return true;   // @move
}
int getRandom() { return arr.get(rnd.nextInt(arr.size())); }   // @at`,
    python: `
arr, pos = [], {}
def insert(x):
    if x in pos: return False                    # @dup
    pos[x] = len(arr); arr.append(x); return True   # @insert
def remove(x):
    if x not in pos: return False                # @missing
    i, last = pos[x], arr[-1]                    # @remove
    arr[i] = last; pos[last] = i; arr.pop(); del pos[x]   # @move
    return True
def get_random(): return random.choice(arr)      # @at`,
    js: `
const arr = [], pos = new Map();
function insert(x) {
  if (pos.has(x)) return false;                  // @dup
  pos.set(x, arr.length); arr.push(x); return true;   // @insert
}
function remove(x) {
  if (!pos.has(x)) return false;                 // @missing
  const i = pos.get(x), last = arr[arr.length - 1];   // @remove
  arr[i] = last; pos.set(last, i); arr.pop(); pos.delete(x); return true;   // @move
}
const getRandom = () => arr[Math.floor(Math.random() * arr.length)];   // @at`,
    c: `
int arr[MAXN], n = 0;                            /* pos[id] = index in arr, or -1 */
int insert(int x) {
    int id = id_of(x, 1);
    if (pos[id] >= 0) return 0;                   // @dup
    pos[id] = n; arr[n++] = x; return 1;          // @insert
}
int remove_(int x) {
    int id = id_of(x, 0);
    if (id < 0 || pos[id] < 0) return 0;          // @missing
    int i = pos[id], last = arr[n - 1];           // @remove
    arr[i] = last; pos[id_of(last, 0)] = i; n--; pos[id] = -1; return 1;   // @move
}
int get_random(void) { return arr[rand() % n]; }  // @at`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const L = opsOf(ops, 12, 'insert 4, remove 4, at 0')
      const A = t.array('arr', [], { label: 'arr: the elements, no holes' })
      const P = t.map('pos', { label: 'pos: element → index in arr' })
      const paint = () => {
        A.clear()
        P.clear()
      }
      paint()
      t.step('insert', 'An empty set. The array and the map always agree.', { size: 0 })
      for (const p of L) {
        if (!['insert', 'remove', 'at'].includes(p[0]) || p.length !== 2) throw badOp(p, 'insert x, remove x or at i')
        const x = intOf(p[1], p[0], 0, 99)
        const vals = A.values().map(Number)
        paint()
        if (p[0] === 'insert') {
          if (P.has(x)) {
            P.mark(x, 'compare')
            t.step('dup', `insert ${x}: the map already has it, so false.`, { size: vals.length })
            continue
          }
          if (vals.length >= 7) throw new Error('Keep at most 7 elements in the set.')
          A.push(x)
          P.set(x, vals.length)
          A.role(vals.length, 'new')
          t.step('insert', `insert ${x}: append it at index ${vals.length} and record pos[${x}] = ${vals.length}.`, { size: vals.length + 1 })
        } else if (p[0] === 'remove') {
          if (!P.has(x)) {
            t.step('missing', `remove ${x}: not in the map, so false.`, { size: vals.length })
            continue
          }
          const i = Number(P.get(x))
          const n = vals.length
          A.role(i, 'removed')
          P.mark(x, 'compare')
          t.step('remove', `remove ${x}: pos says index ${i}.${i === n - 1 ? ' It is the last element, so just drop it.' : ` Removing it from the middle would shift ${n - 1 - i} element${n - 1 - i === 1 ? '' : 's'}; instead the last element, ${vals[n - 1]}, will fill the hole.`}`, { size: n })
          P.delete(x)
          if (i === n - 1) A.remove(i)
          else {
            const last = vals[n - 1]
            A.move(i, n - 1)
            A.remove(n - 1)
            P.set(last, i)
            paint()
            A.role(i, 'active')
            t.step('move', `${last} moves into index ${i} and pos[${last}] = ${i}. The array shrinks by one; its order changed, but a set has no order.`, { size: n - 1 })
            continue
          }
          paint()
          t.step('move', `Dropped from the end. pos no longer has ${x}.`, { size: n - 1 })
        } else {
          if (x < vals.length) {
            A.role(x, 'found')
            t.print(String(vals[x]))
            t.step('at', `at ${x}: arr[${x}] = ${vals[x]}. A random pick is exactly this with a random index: O(1), and every element equally likely.`, { size: vals.length })
          } else {
            t.print('-1')
            t.step('at', `at ${x}: there is no index ${x}, so −1.`, { size: vals.length })
          }
        }
      }
      paint()
      t.step('at', 'insert, remove and pick are each O(1): a map lookup and one or two array writes.', { size: A.values().length })
    }),
}

/* ───────────────────────── Hit counter ───────────────────────── */

export const desHitCounter: Algorithm = {
  id: 'des-hit-counter',
  title: 'Hits in the last 300 seconds: a queue of times',
  blurb: 'Times only grow, so the oldest hits are always at the front. Before counting, drop the ones that have left the window; they never come back.',
  legend: { new: 'new hit', removed: 'too old: dropped', found: 'counted' },
  inputs: [{ name: 'ops', label: 'Operations', type: 'string', default: 'hit 1, hit 2, hit 3, count 4, hit 300, count 300, count 301, hit 302, count 600' }],
  random: () => {
    let time = 1
    const ops: string[] = []
    let hits = 0
    for (let i = 0; i < 8; i++) {
      time += rint(0, 150)
      const hit = hits < 6 && Math.random() < 0.6
      if (hit) hits++
      ops.push(`${hit ? 'hit' : 'count'} ${time}`)
    }
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
hit(t):   push t at the back                     // @hit
count(t): while front ≤ t − 300: pop the front   // @drop
          return size                            // @count`,
    cpp: `
deque<int> q;
void hit(int t) { q.push_back(t); }              // @hit
int count(int t) {
    while (!q.empty() && q.front() <= t - 300) q.pop_front();   // @drop
    return q.size();                             // @count
}`,
    java: `
ArrayDeque<Integer> q = new ArrayDeque<>();
void hit(int t) { q.addLast(t); }                // @hit
int count(int t) {
    while (!q.isEmpty() && q.peekFirst() <= t - 300) q.pollFirst();   // @drop
    return q.size();                             // @count
}`,
    python: `
q = deque()
def hit(t): q.append(t)                          # @hit
def count(t):
    while q and q[0] <= t - 300: q.popleft()     # @drop
    return len(q)                                # @count`,
    js: `
const q = []; let head = 0;
const hit = (t) => q.push(t);                    // @hit
function count(t) {
  while (head < q.length && q[head] <= t - 300) head++;   // @drop
  return q.length - head;                        // @count
}`,
    c: `
int q[MAXQ], head = 0, tail = 0;
void hit(int t) { q[tail++] = t; }               // @hit
int count(int t) {
    while (head < tail && q[head] <= t - 300) head++;   // @drop
    return tail - head;                          // @count
}`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const L = opsOf(ops, 12, 'hit 1, count 5')
      const Q = t.queue('q', 'hit times, oldest at the front')
      let last = 0
      let n = 0
      for (const p of L) {
        if ((p[0] !== 'hit' && p[0] !== 'count') || p.length !== 2) throw badOp(p, 'hit t or count t')
        const time = intOf(p[1], p[0], 1, 9999)
        if (time < last) throw new Error('Times must never decrease.')
        last = time
        Q.clear()
        if (p[0] === 'hit') {
          if (n >= 6) throw new Error('Keep at most 6 hits in the window at once.')
          Q.push(time)
          n++
          Q.role(n - 1, 'new')
          t.step('hit', `hit at ${time}: join the back.`, { t: time, size: n })
          continue
        }
        while (n && Number(Q.peek()!.v) <= time - 300) {
          Q.clear().role(0, 'removed')
          t.step('drop', `count at ${time}: the window is (${time - 300}, ${time}]. The front hit, ${Q.peek()!.v}, is outside it: drop it. It is too old for every later count too.`, { t: time, size: n })
          Q.pop()
          n--
        }
        Q.clear()
        for (let i = 0; i < n; i++) Q.role(i, 'found')
        t.print(String(n))
        t.step('count', `count at ${time}: ${n} hit${n === 1 ? '' : 's'} left in the queue, all inside (${time - 300}, ${time}].`, { t: time, size: n })
      }
      Q.clear()
      t.step('count', 'Each hit was pushed once and dropped at most once: O(1) per operation on average.', { size: n })
    }),
}

/* ───────────────────────── Token bucket ───────────────────────── */

export const desTokenBucket: Algorithm = {
  id: 'des-token-bucket',
  title: 'A token bucket: refill lazily, spend if you can',
  blurb: 'Tokens drip in at r per second up to C. Nothing runs between requests: each request first adds what dripped in since the last one.',
  legend: { compare: 'request being decided', found: 'allowed', removed: 'refused' },
  inputs: [
    { name: 'cap', label: 'Capacity C', type: 'number', default: '5' },
    { name: 'rate', label: 'Refill r per second', type: 'number', default: '1' },
    { name: 'reqs', label: 'Requests: time cost, …', type: 'string', default: '0 3, 0 3, 2 3, 2 1, 9 5, 9 1' },
  ],
  random: () => {
    let time = 0
    const r: string[] = []
    for (let i = 0; i < 6; i++) {
      time += rint(0, 3)
      r.push(`${time} ${rint(1, 5)}`)
    }
    return { cap: '5', rate: String(rint(1, 2)), reqs: r.join(', ') }
  },
  code: {
    pseudo: `
tokens ← C; last ← 0
request(t, c):
  tokens ← min(C, tokens + (t − last) · r); last ← t   // @refill
  if tokens ≥ c: tokens ← tokens − c; return true      // @allow
  return false                                         // @refuse`,
    cpp: `
bool request(long long t, long long c) {
    tokens = min(C, tokens + (t - last) * r); last = t;   // @refill
    if (tokens >= c) { tokens -= c; return true; }       // @allow
    return false;                                        // @refuse
}`,
    java: `
boolean request(long t, long c) {
    tokens = Math.min(C, tokens + (t - last) * r); last = t;   // @refill
    if (tokens >= c) { tokens -= c; return true; }            // @allow
    return false;                                             // @refuse
}`,
    python: `
def request(t, c):
    global tokens, last
    tokens = min(C, tokens + (t - last) * r); last = t   # @refill
    if tokens >= c:
        tokens -= c; return True                         # @allow
    return False                                         # @refuse`,
    js: `
function request(t, c) {
  tokens = Math.min(C, tokens + (t - last) * r); last = t;   // @refill
  if (tokens >= c) { tokens -= c; return true; }            // @allow
  return false;                                             // @refuse
}`,
    c: `
int request(long long t, long long c) {
    long long f = tokens + (t - last) * r;
    tokens = f < C ? f : C; last = t;                    // @refill
    if (tokens >= c) { tokens -= c; return 1; }          // @allow
    return 0;                                            // @refuse
}`,
  },
  run: ({ cap, rate, reqs }) =>
    trace((t) => {
      const C = num(cap, 'Capacity', 1, 20)
      const r = num(rate, 'Refill rate', 1, 10)
      const R = opsOf(reqs, 8, '0 3, 2 1').map((p) => {
        if (p.length !== 2) throw new Error(`"${p.join(' ')}": give a time and a cost.`)
        return [intOf(p[0], 'time', 0, 999), intOf(p[1], 'cost', 1, C)] as const
      })
      for (let i = 1; i < R.length; i++) if (R[i][0] < R[i - 1][0]) throw new Error('Times must never decrease.')
      const A = t.array('req', R.map(([tm, c]) => `${c} @${tm}`), { label: 'requests: cost @ time' })
      let tokens = C
      let last = 0
      A.clear()
      t.step('refill', `The bucket starts full: ${C} tokens.`, { tokens, last })
      R.forEach(([tm, c], i) => {
        const before = tokens
        tokens = Math.min(C, tokens + (tm - last) * r)
        const gained = tokens - before
        last = tm
        A.clear().ptr('now', i).role(i, 'compare')
        t.step('refill', `Request at ${tm}: ${gained ? `add what dripped in since the last request, (t − last) · r, capped at ${C}: ${before} → ${tokens}` : before === C ? `the bucket is already full (${C})` : 'no time has passed since the last request, so no refill'}.`, { tokens, last })
        A.clear().ptr('now', i)
        if (tokens >= c) {
          tokens -= c
          A.role(i, 'found')
          t.step('allow', `${c} needed, enough there: spend them, ${tokens} left. Allowed.`, { tokens, last })
        } else {
          A.role(i, 'removed')
          t.step('refuse', `${c} needed but only ${tokens} there: refused, and nothing is spent.`, { tokens, last })
        }
      })
      A.clear().ptr('now', null)
      t.step('allow', `O(1) per request and no timer. The bucket allows a burst of up to ${C} at once, and ${r} per second on average.`, { tokens, last })
    }),
}

/* ───────────────────────── Time-based key-value store ───────────────────────── */

export const desTimeMap: Algorithm = {
  id: 'des-time-map',
  title: 'A time-based store: append, then binary search',
  blurb: 'Set times only grow, so a key’s history is already sorted. get(t) is the last entry with time ≤ t: an upper bound, minus one.',
  legend: { write: 'just set', compare: 'mid', window: 'still possible', found: 'answer' },
  inputs: [{ name: 'ops', label: 'Operations on one key', type: 'string', default: 'set red 1, set blue 4, set gold 7, set pink 9, get 5, get 0, get 7, get 12' }],
  random: () => {
    const words = ['red', 'blue', 'gold', 'pink', 'gray', 'teal']
    let time = 0
    const ops: string[] = []
    for (let i = 0; i < 4; i++) ops.push(`set ${words[i]} ${(time += rint(1, 4))}`)
    for (let i = 0; i < 3; i++) ops.push(`get ${rint(0, time + 2)}`)
    return { ops: ops.join(', ') }
  },
  code: {
    pseudo: `
set(v, t): append (t, v) to the key's list      // @set
get(t): lo ← 0; hi ← len                        // first index with time > t
  while lo < hi: mid ← (lo + hi) / 2
    if time[mid] ≤ t: lo ← mid + 1 else hi ← mid   // @mid
  return lo > 0 ? value[lo − 1] : none          // @answer`,
    cpp: `
void set(const string& v, int t) { ts.push_back(t); vs.push_back(v); }   // @set
string get(int t) {
    int lo = 0, hi = ts.size();
    while (lo < hi) { int mid = (lo + hi) / 2; if (ts[mid] <= t) lo = mid + 1; else hi = mid; }   // @mid
    return lo > 0 ? vs[lo - 1] : "";             // @answer
}`,
    java: `
void set(String v, int t) { ts.add(t); vs.add(v); }   // @set
String get(int t) {
    int lo = 0, hi = ts.size();
    while (lo < hi) { int mid = (lo + hi) >>> 1; if (ts.get(mid) <= t) lo = mid + 1; else hi = mid; }   // @mid
    return lo > 0 ? vs.get(lo - 1) : "";         // @answer
}`,
    python: `
def set_(v, t): ts.append(t); vs.append(v)       # @set
def get(t):
    lo = bisect_right(ts, t)                     # @mid
    return vs[lo - 1] if lo > 0 else ""          # @answer`,
    js: `
function set(v, t) { ts.push(t); vs.push(v); }   // @set
function get(t) {
  let lo = 0, hi = ts.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (ts[mid] <= t) lo = mid + 1; else hi = mid; }   // @mid
  return lo > 0 ? vs[lo - 1] : '';               // @answer
}`,
    c: `
void set_(const char *v, int t) { ts[n] = t; strcpy(vs[n++], v); }   // @set
const char *get(int t) {
    int lo = 0, hi = n;
    while (lo < hi) { int mid = (lo + hi) / 2; if (ts[mid] <= t) lo = mid + 1; else hi = mid; }   // @mid
    return lo > 0 ? vs[lo - 1] : "";             // @answer
}`,
  },
  run: ({ ops }) =>
    trace((t) => {
      const L = opsOf(ops, 12, 'set red 1, get 3')
      const A = t.array('hist', [], { label: 'the key’s history: time:value, in time order' })
      const ts: number[] = []
      const vs: string[] = []
      A.clear()
      t.step('set', 'One key, no history yet. Each set appends; nothing is ever sorted.', {})
      for (const p of L) {
        A.clear().ptr('lo', null).ptr('hi', null).ptr('mid', null).range([])
        if (p[0] === 'set' && p.length === 3) {
          const v = wordOf(p[1], 'set value', 5)
          const tm = intOf(p[2], 'set time', 0, 99)
          if (ts.length && tm <= ts[ts.length - 1]) throw new Error('Set times must strictly increase.')
          if (ts.length >= 7) throw new Error('At most 7 sets.')
          ts.push(tm)
          vs.push(v)
          A.push(`${tm}:${v}`)
          A.role(ts.length - 1, 'write')
          t.step('set', `set ${v} at time ${tm}: append. Times grow, so the list stays sorted by time for free.`, { t: tm })
        } else if (p[0] === 'get' && p.length === 2) {
          const tm = intOf(p[1], 'get time', 0, 99)
          let lo = 0
          let hi = ts.length
          while (lo < hi) {
            const mid = (lo + hi) >> 1
            A.clear().ptr('lo', lo).ptr('hi', hi < ts.length ? hi : null).ptr('mid', mid).range([{ from: lo, to: hi - 1, role: 'window' }]).role(mid, 'compare')
            const go = ts[mid] <= tm
            t.step('mid', `get ${tm}: time[mid = ${mid}] = ${ts[mid]} ${go ? `≤ ${tm}, so the answer is here or to the right: lo = ${mid + 1}` : `> ${tm}, so it is to the left: hi = ${mid}`}.`, { t: tm, lo: go ? mid + 1 : lo, hi: go ? hi : mid })
            if (go) lo = mid + 1
            else hi = mid
          }
          A.clear().ptr('lo', null).ptr('hi', null).ptr('mid', null).range([])
          if (lo > 0) A.role(lo - 1, 'found')
          t.print(lo > 0 ? vs[lo - 1] : '-')
          t.step('answer', lo > 0 ? `lo = ${lo} is the first time after ${tm}; one before it is the answer: ${vs[lo - 1]} (set at ${ts[lo - 1]}).` : `Every set is after time ${tm}, so there is no value yet.`, { t: tm, lo, hi })
        } else throw badOp(p, 'set value t or get t')
      }
      A.clear()
      t.step('answer', 'set is O(1) and get is O(log n): the sorted order came from the problem, not from sorting.', {})
    }),
}

/* ───────────────────────── Snapshot array ───────────────────────── */

export const desSnapshot: Algorithm = {
  id: 'des-snapshot',
  title: 'A snapshot array: store changes, not copies',
  blurb: 'Each cell keeps a short list of (snapshot id, value) changes. Reading a cell at snapshot s finds its last change at or before s.',
  legend: { new: 'change recorded', write: 'overwritten (same snapshot)', compare: 'the cell asked about', found: 'its value at that snapshot' },
  inputs: [
    { name: 'n', label: 'Cells', type: 'number', default: '3' },
    { name: 'ops', label: 'Operations', type: 'string', default: 'set 0 5, snap, set 0 6, set 1 2, set 0 7, snap, get 0 0, get 0 1, get 2 1, snap, get 0 2' },
  ],
  random: () => ({ n: '3', ops: 'set 0 4, set 1 1, snap, set 1 8, snap, get 1 0, get 1 1, set 2 3, get 0 1' }),
  code: {
    pseudo: `
cell i keeps changes [(−1, 0), …] sorted by id; snap_id ← 0
set(i, v): if the last change has id snap_id: overwrite it   // @set
           else append (snap_id, v)                          // @set
snap(): snap_id ← snap_id + 1; return snap_id − 1           // @snap
get(i, s): binary search cell i for the last id ≤ s         // @get`,
    cpp: `
void set(int i, int v) {
    if (h[i].back().first == snap) h[i].back().second = v;   // @set
    else h[i].push_back({snap, v});                          // @set
}
int snapIt() { return snap++; }                              // @snap
int get(int i, int s) {
    auto it = upper_bound(h[i].begin(), h[i].end(), make_pair(s, INT_MAX));
    return prev(it)->second;                                 // @get
}`,
    java: `
void set(int i, int v) {
    List<int[]> c = h.get(i);
    if (c.get(c.size() - 1)[0] == snap) c.get(c.size() - 1)[1] = v;   // @set
    else c.add(new int[]{snap, v});                                    // @set
}
int snapIt() { return snap++; }                                        // @snap
int get(int i, int s) {
    List<int[]> c = h.get(i); int lo = 0, hi = c.size();
    while (lo < hi) { int mid = (lo + hi) >>> 1; if (c.get(mid)[0] <= s) lo = mid + 1; else hi = mid; }
    return c.get(lo - 1)[1];                                           // @get
}`,
    python: `
def set_(i, v):
    if ids[i][-1] == snap: vals[i][-1] = v       # @set
    else: ids[i].append(snap); vals[i].append(v) # @set
def snap_it():
    global snap
    snap += 1; return snap - 1                   # @snap
def get(i, s):
    return vals[i][bisect_right(ids[i], s) - 1]  # @get`,
    js: `
function set(i, v) {
  const n = ids[i].length;
  if (ids[i][n - 1] === snap) vals[i][n - 1] = v;     // @set
  else { ids[i].push(snap); vals[i].push(v); }        // @set
}
const snapIt = () => snap++;                          // @snap
function get(i, s) {
  let lo = 0, hi = ids[i].length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (ids[i][mid] <= s) lo = mid + 1; else hi = mid; }
  return vals[i][lo - 1];                             // @get
}`,
    c: `
void set_(int i, int v) {
    Hist *c = &h[i];
    if (c->id[c->n - 1] == snap) c->v[c->n - 1] = v;   // @set
    else { c->id[c->n] = snap; c->v[c->n++] = v; }     // @set
}
int snap_it(void) { return snap++; }                   // @snap
int get(int i, int s) {
    Hist *c = &h[i]; int lo = 0, hi = c->n;
    while (lo < hi) { int mid = (lo + hi) / 2; if (c->id[mid] <= s) lo = mid + 1; else hi = mid; }
    return c->v[lo - 1];                               // @get
}`,
  },
  run: ({ n, ops }) =>
    trace((t) => {
      const N = num(n, 'Cells', 1, 4)
      const L = opsOf(ops, 12, 'set 0 5, snap, get 0 0')
      const H = t.hash('h', N, { label: 'per cell: its changes as snapshot id → value (start: 0 before any snapshot)' })
      const ids: number[][] = Array.from({ length: N }, () => [-1])
      const vals: number[][] = Array.from({ length: N }, () => [0])
      for (let i = 0; i < N; i++) H.insert(i, 'start: 0')
      let snap = 0
      H.clear()
      t.step('snap', `${N} cells, all 0. No copies will ever be made; only changes are written down.`, { snap_id: snap })
      for (const p of L) {
        H.clear()
        if (p[0] === 'set' && p.length === 3) {
          const i = intOf(p[1], 'set index', 0, N - 1)
          const v = intOf(p[2], 'set value', 0, 99)
          const k = ids[i].length - 1
          if (ids[i][k] === snap) {
            vals[i][k] = v
            H.set(i, k, `s${snap}: ${v}`).role(i, k, 'write')
            t.step('set', `set ${i} ${v}: cell ${i} already changed since the last snap, so overwrite that change: only the last value before a snap matters.`, { snap_id: snap })
          } else {
            if (ids[i].length >= 4) throw new Error('At most 3 changes per cell in this animation.')
            ids[i].push(snap)
            vals[i].push(v)
            const at = H.insert(i, `s${snap}: ${v}`)
            H.role(i, at, 'new')
            t.step('set', `set ${i} ${v}: append (${snap}, ${v}) to cell ${i}: snapshot ${snap} will see it.`, { snap_id: snap })
          }
        } else if (p[0] === 'snap' && p.length === 1) {
          t.print(String(snap))
          snap++
          t.step('snap', `snap: return id ${snap - 1} and move on to ${snap}. O(1): nothing is copied.`, { snap_id: snap })
        } else if (p[0] === 'get' && p.length === 3) {
          const i = intOf(p[1], 'get index', 0, N - 1)
          const s = intOf(p[2], 'get snapshot', 0, Math.max(0, snap - 1))
          if (s >= snap) throw new Error(`Snapshot ${s} has not been taken yet.`)
          let j = 0
          while (j + 1 < ids[i].length && ids[i][j + 1] <= s) j++
          H.role(i, null, 'compare').role(i, j, 'found')
          t.print(String(vals[i][j]))
          t.step('get', `get ${i} ${s}: binary search cell ${i}'s changes for the last id ≤ ${s}: ${j === 0 ? 'none, so the start value' : `the change made for snapshot ${ids[i][j]}`}, ${vals[i][j]}.`, { snap_id: snap })
        } else throw badOp(p, 'set i v, snap or get i s')
      }
      H.clear()
      t.step('get', 'set and snap are O(1), get is O(log changes), and memory grows only with the changes made, not with n per snapshot.', { snap_id: snap })
    }),
}

export const algorithms3 = [desHashmap, desLinearProbe, desRandomizedSet, desHitCounter, desTokenBucket, desTimeMap, desSnapshot]
