import { trace, type TList } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { badOp, intOf, ints, num, opsOf, pick, wordOf } from './common'

/* Design problems — animations, part 1: thinking in APIs, and the LRU cache. */

/** Keep a doubly linked list's links, head and drawing order equal to `order` (least recent first). */
export const syncRecency = (L: TList, order: string[], names: [string, string] = ['LRU', 'MRU']) => {
  order.forEach((id, i) => {
    L.link(id, order[i + 1] ?? null)
    L.linkPrev(id, order[i - 1] ?? null)
  })
  L.setHead(order[0] ?? null).setOrder(order)
  L.ptr(names[0], order[0] ?? null).ptr(names[1], order.length > 1 ? order[order.length - 1] : null)
}

/* ───────────────────────── A bank ───────────────────────── */

export const desBank: Algorithm = {
  id: 'des-bank',
  title: 'A bank: check every rule, then change the state',
  blurb: 'Each call succeeds completely or changes nothing. All the checks come first; the writes come only after every check has passed.',
  legend: { compare: 'being checked', write: 'balance changed', found: 'money received', removed: 'refused' },
  inputs: [
    { name: 'bal', label: 'Starting balances (accounts #1, #2, …)', type: 'array', default: '10 100 50', maxLen: 5 },
    { name: 'ops', label: 'Operations', type: 'string', default: 'withdraw 1 10, transfer 2 1 20, deposit 4 5, transfer 1 3 15, withdraw 2 90' },
  ],
  random: () => {
    const n = rint(2, 4)
    const ops: string[] = []
    for (let i = 0; i < 5; i++) {
      const r = Math.random()
      if (r < 0.3) ops.push(`deposit ${rint(1, n + 1)} ${rint(1, 50)}`)
      else if (r < 0.6) ops.push(`withdraw ${rint(1, n)} ${rint(1, 80)}`)
      else ops.push(`transfer ${rint(1, n)} ${rint(1, n)} ${rint(1, 80)}`)
    }
    return { bal: rarr(n, 0, 99).join(' '), ops: ops.join(', ') }
  },
  code: {
    pseudo: `
deposit(a, x):
  if a does not exist: return false                // @check,refuse
  bal[a] ← bal[a] + x; return true                 // @apply
withdraw(a, x):
  if a does not exist or bal[a] < x: return false  // @check,refuse
  bal[a] ← bal[a] − x; return true                 // @apply
transfer(a, b, x):
  if a or b does not exist or bal[a] < x: return false   // @check,refuse
  bal[a] ← bal[a] − x; bal[b] ← bal[b] + x               // @apply
  return true`,
    cpp: `
bool ok(int a) { return 1 <= a && a <= n; }
bool deposit(int a, long long x) {
    if (!ok(a)) return false;                       // @check,refuse
    bal[a] += x; return true;                       // @apply
}
bool withdraw(int a, long long x) {
    if (!ok(a) || bal[a] < x) return false;         // @check,refuse
    bal[a] -= x; return true;                       // @apply
}
bool transfer(int a, int b, long long x) {
    if (!ok(a) || !ok(b) || bal[a] < x) return false;   // @check,refuse
    bal[a] -= x; bal[b] += x;                           // @apply
    return true;
}`,
    java: `
boolean ok(int a) { return 1 <= a && a <= n; }
boolean deposit(int a, long x) {
    if (!ok(a)) return false;                       // @check,refuse
    bal[a] += x; return true;                       // @apply
}
boolean withdraw(int a, long x) {
    if (!ok(a) || bal[a] < x) return false;         // @check,refuse
    bal[a] -= x; return true;                       // @apply
}
boolean transfer(int a, int b, long x) {
    if (!ok(a) || !ok(b) || bal[a] < x) return false;   // @check,refuse
    bal[a] -= x; bal[b] += x;                           // @apply
    return true;
}`,
    python: `
def ok(a): return 1 <= a <= n
def deposit(a, x):
    if not ok(a): return False                      # @check,refuse
    bal[a] += x; return True                        # @apply
def withdraw(a, x):
    if not ok(a) or bal[a] < x: return False        # @check,refuse
    bal[a] -= x; return True                        # @apply
def transfer(a, b, x):
    if not (ok(a) and ok(b)) or bal[a] < x:         # @check,refuse
        return False                                # @refuse
    bal[a] -= x; bal[b] += x                        # @apply
    return True`,
    js: `
const ok = (a) => a >= 1 && a <= n;
function deposit(a, x) {
  if (!ok(a)) return false;                         // @check,refuse
  bal[a] += x; return true;                         // @apply
}
function withdraw(a, x) {
  if (!ok(a) || bal[a] < x) return false;           // @check,refuse
  bal[a] -= x; return true;                         // @apply
}
function transfer(a, b, x) {
  if (!ok(a) || !ok(b) || bal[a] < x) return false; // @check,refuse
  bal[a] -= x; bal[b] += x;                         // @apply
  return true;
}`,
    c: `
int ok(int a) { return 1 <= a && a <= n; }
int deposit(int a, long long x) {
    if (!ok(a)) return 0;                           // @check,refuse
    bal[a] += x; return 1;                          // @apply
}
int withdraw(int a, long long x) {
    if (!ok(a) || bal[a] < x) return 0;             // @check,refuse
    bal[a] -= x; return 1;                          // @apply
}
int transfer(int a, int b, long long x) {
    if (!ok(a) || !ok(b) || bal[a] < x) return 0;   // @check,refuse
    bal[a] -= x; bal[b] += x;                       // @apply
    return 1;
}`,
  },
  run: ({ bal, ops }) =>
    trace((t) => {
      const b = ints(bal, 'Balances', 0, 999, 5)
      const n = b.length
      const L = opsOf(ops, 10, 'deposit 1 5, withdraw 2 3, transfer 1 2 4')
      const M = t.map('bal', { label: 'account → balance' })
      const key = (a: number) => `#${a}`
      b.forEach((v, i) => M.set(key(i + 1), v))
      const has = (a: number) => a >= 1 && a <= n
      const val = (a: number) => Number(M.get(key(a)))
      t.step('check', `${n} accounts. Every call will check all of its rules before it touches a balance.`, { accounts: n })
      for (const p of L) {
        const op = p[0]
        const usage = 'deposit a x, withdraw a x or transfer a b x'
        if (op !== 'deposit' && op !== 'withdraw' && op !== 'transfer') throw badOp(p, usage)
        const a = intOf(p[1], op, 0, 99)
        const b2 = op === 'transfer' ? intOf(p[2], op, 0, 99) : 0
        const x = intOf(p[op === 'transfer' ? 3 : 2], `${op} amount`, 1, 999)
        M.clear()
        if (has(a)) M.mark(key(a), 'compare')
        const what = op === 'transfer' ? `transfer ${x} from #${a} to #${b2}` : `${op} ${x} ${op === 'deposit' ? 'into' : 'from'} #${a}`
        const rules = op === 'deposit' ? `does #${a} exist?` : op === 'withdraw' ? `does #${a} exist, and hold at least ${x}?` : `do #${a} and #${b2} exist, and does #${a} hold at least ${x}?`
        t.step('check', `${what}. Check first: ${rules}`, { x })
        let why = ''
        if (!has(a)) why = `there is no account #${a}`
        else if (op === 'transfer' && !has(b2)) why = `there is no account #${b2}`
        else if (op !== 'deposit' && val(a) < x) why = `#${a} holds only ${val(a)}`
        M.clear()
        if (why) {
          if (has(a)) M.mark(key(a), 'removed')
          t.step('refuse', `false: ${why}. Nothing was changed, so there is nothing to undo.`, { x, result: 'false' })
          continue
        }
        if (op === 'deposit') M.set(key(a), val(a) + x).mark(key(a), 'write')
        else if (op === 'withdraw') M.set(key(a), val(a) - x).mark(key(a), 'write')
        else {
          M.set(key(a), val(a) - x).mark(key(a), 'write')
          M.set(key(b2), val(b2) + x)
          if (b2 !== a) M.mark(key(b2), 'found')
        }
        t.step('apply', `true: every rule passed, so now the ${op === 'transfer' ? 'two balances change together' : 'balance changes'}.${op === 'transfer' && a === b2 ? ' From an account to itself: the two writes cancel.' : ''}`, { x, result: 'true' })
      }
      M.clear()
      t.step('apply', 'Done. Each call was all or nothing: a refused call never left a half-finished change behind.', {})
    }),
}

/* ───────────────────────── Browser history ───────────────────────── */

export const desBrowser: Algorithm = {
  id: 'des-browser',
  title: 'Browser history: one array and a cursor',
  blurb: 'Back and forward only move the cursor. A visit writes after the cursor and cuts off the forward pages.',
  legend: { write: 'just visited', active: 'current page', dim: 'cut off: no longer reachable' },
  inputs: [
    { name: 'home', label: 'Home page', type: 'string', default: 'home' },
    { name: 'ops', label: 'Operations', type: 'string', default: 'visit news, visit mail, visit maps, back 1, back 1, forward 1, visit chat, forward 2, back 5' },
  ],
  random: () => {
    const sites = ['news', 'mail', 'maps', 'chat', 'shop', 'wiki', 'docs']
    const ops: string[] = []
    for (let i = 0; i < 8; i++) {
      const r = Math.random()
      if (r < 0.45) ops.push(`visit ${pick(sites)}`)
      else ops.push(`${r < 0.75 ? 'back' : 'forward'} ${rint(1, 3)}`)
    }
    return { home: 'home', ops: ops.join(', ') }
  },
  code: {
    pseudo: `
hist ← [home]; cur ← 0; last ← 0
visit(url): cur ← cur + 1; hist[cur] ← url; last ← cur   // @visit
back(k):    cur ← max(0, cur − k); return hist[cur]        // @back
forward(k): cur ← min(last, cur + k); return hist[cur]     // @forward`,
    cpp: `
vector<string> hist{home}; int cur = 0, last = 0;
void visit(const string& url) {
    if (++cur == (int)hist.size()) hist.push_back(url); else hist[cur] = url;
    last = cur;                                        // @visit
}
string back(int k) { cur = max(0, cur - k); return hist[cur]; }        // @back
string forward(int k) { cur = min(last, cur + k); return hist[cur]; }  // @forward`,
    java: `
List<String> hist = new ArrayList<>(List.of(home)); int cur = 0, last = 0;
void visit(String url) {
    if (++cur == hist.size()) hist.add(url); else hist.set(cur, url);
    last = cur;                                        // @visit
}
String back(int k) { cur = Math.max(0, cur - k); return hist.get(cur); }        // @back
String forward(int k) { cur = Math.min(last, cur + k); return hist.get(cur); }  // @forward`,
    python: `
hist, cur, last = [home], 0, 0
def visit(url):
    global cur, last
    cur += 1
    if cur == len(hist): hist.append(url)
    else: hist[cur] = url
    last = cur                                       # @visit
def back(k):
    global cur
    cur = max(0, cur - k); return hist[cur]          # @back
def forward(k):
    global cur
    cur = min(last, cur + k); return hist[cur]       # @forward`,
    js: `
const hist = [home]; let cur = 0, last = 0;
function visit(url) { hist[++cur] = url; last = cur; }                     // @visit
function back(k) { cur = Math.max(0, cur - k); return hist[cur]; }         // @back
function forward(k) { cur = Math.min(last, cur + k); return hist[cur]; }   // @forward`,
    c: `
char hist[MAXQ][24]; int cur = 0, last = 0;      /* hist[0] is the home page */
void visit(const char *url) { strcpy(hist[++cur], url); last = cur; }        // @visit
const char *back(int k) { cur = cur - k < 0 ? 0 : cur - k; return hist[cur]; }   // @back
const char *forward(int k) { cur = cur + k > last ? last : cur + k; return hist[cur]; }   // @forward`,
  },
  run: ({ home, ops }) =>
    trace((t) => {
      const h0 = wordOf(String(home).trim(), 'Home page', 6)
      const L = opsOf(ops, 12, 'visit news, back 1, forward 1')
      const cap = 1 + L.filter((p) => p[0] === 'visit').length
      const A = t.array('hist', Array(cap).fill(null), { label: 'hist: the pages in order; cur is where you are' })
      A.set(0, h0)
      let cur = 0
      let last = 0
      const paint = () => {
        A.clear().ptr('cur', cur).ptr('last', last)
        for (let i = last + 1; i < cap; i++) if (A.get(i) != null) A.role(i, 'dim')
      }
      paint()
      A.role(cur, 'active')
      t.step('visit', `Start on ${h0}: cur = last = 0.`, { cur, last })
      for (const p of L) {
        if (p[0] === 'visit') {
          const url = wordOf(p[1], 'visit', 6)
          cur++
          const cut = last - cur + 1
          A.set(cur, url)
          last = cur
          paint()
          A.role(cur, 'write')
          t.step('visit', `visit ${url}: write it at cur + 1 = ${cur} and set last = ${cur}.${cut > 0 ? ` The ${cut} forward page${cut === 1 ? ' is' : 's are'} cut off: last no longer reaches ${cut === 1 ? 'it' : 'them'}.` : ''}`, { cur, last })
        } else if (p[0] === 'back' || p[0] === 'forward') {
          const k = intOf(p[1], p[0], 1, 9)
          const want = p[0] === 'back' ? cur - k : cur + k
          cur = p[0] === 'back' ? Math.max(0, want) : Math.min(last, want)
          paint()
          A.role(cur, 'active')
          const clamp = want !== cur ? ` It stops at ${p[0] === 'back' ? 'the first page' : 'last'}.` : ''
          t.step(p[0], `${p[0]} ${k}: only the cursor moves, to ${cur} (${A.get(cur)}).${clamp} Nothing is copied.`, { cur, last })
        } else throw badOp(p, 'visit url, back k or forward k')
      }
      paint()
      t.step('forward', 'Every operation is O(1): moving a number, or writing one cell. Two stacks would work too, but back k would then pop k times.', { cur, last })
    }),
}

/* ───────────────────────── Ordered stream ───────────────────────── */

export const desOrderedStream: Algorithm = {
  id: 'des-ordered-stream',
  title: 'An ordered stream: release what is ready',
  blurb: 'Values arrive in any order. A pointer releases them in id order, as soon as every smaller id has arrived.',
  legend: { write: 'just arrived', found: 'released now', done: 'released earlier' },
  inputs: [{ name: 'order', label: 'Arrival order of the ids 1 … n', type: 'array', default: '3 1 2 6 4 5', maxLen: 8 }],
  random: () => {
    const n = rint(4, 7)
    const a = Array.from({ length: n }, (_, i) => i + 1)
    for (let i = n - 1; i > 0; i--) {
      const j = rint(0, i)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return { order: a.join(' ') }
  },
  code: {
    pseudo: `
vals[1..n] ← empty; ptr ← 1
insert(id, v):
  vals[id] ← v                                   // @arrive
  chunk ← []
  while ptr ≤ n and vals[ptr] is filled:         // @release,wait
    chunk.add(vals[ptr]); ptr ← ptr + 1          // @release
  return chunk`,
    cpp: `
vector<string> vals(n + 2); int ptr = 1;
vector<string> insert(int id, string v) {
    vals[id] = v;                                // @arrive
    vector<string> chunk;
    while (ptr <= n && !vals[ptr].empty())       // @release,wait
        chunk.push_back(vals[ptr++]);            // @release
    return chunk;
}`,
    java: `
String[] vals = new String[n + 2]; int ptr = 1;
List<String> insert(int id, String v) {
    vals[id] = v;                                // @arrive
    List<String> chunk = new ArrayList<>();
    while (ptr <= n && vals[ptr] != null)        // @release,wait
        chunk.add(vals[ptr++]);                  // @release
    return chunk;
}`,
    python: `
vals, ptr = [None] * (n + 2), 1
def insert(i, v):
    global ptr
    vals[i] = v                                  # @arrive
    chunk = []
    while ptr <= n and vals[ptr] is not None:    # @release,wait
        chunk.append(vals[ptr]); ptr += 1        # @release
    return chunk`,
    js: `
const vals = new Array(n + 2).fill(null); let ptr = 1;
function insert(id, v) {
  vals[id] = v;                                  // @arrive
  const chunk = [];
  while (ptr <= n && vals[ptr] !== null)         // @release,wait
    chunk.push(vals[ptr++]);                     // @release
  return chunk;
}`,
    c: `
char vals[MAXN][8]; int ptr = 1;                 /* "" means empty */
void insert(int id, const char *v) {
    strcpy(vals[id], v);                         // @arrive
    while (ptr <= n && vals[ptr][0])             // @release,wait
        printf("%s ", vals[ptr++]);              // @release
}`,
  },
  run: ({ order }) =>
    trace((t) => {
      const ids = ints(order, 'Arrival order', 1, 8, 8)
      const n = ids.length
      if (new Set(ids).size !== n || Math.max(...ids) !== n) throw new Error(`Give each id from 1 to ${n} exactly once.`)
      const letter = (i: number) => String.fromCharCode(96 + i)
      const A = t.array('vals', [null, ...Array(n).fill(null)], { label: 'vals[1 … n] (cell 0 is unused)' })
      A.role(0, 'dim')
      let ptr = 1
      const paint = () => {
        A.clear().ptr('ptr', ptr <= n ? ptr : null).role(0, 'dim')
        for (let i = 1; i < ptr; i++) A.role(i, 'done')
      }
      for (const id of ids) {
        A.set(id, letter(id))
        paint()
        A.role(id, 'write')
        t.step('arrive', `Id ${id} arrives with value ${letter(id)}. Store it in its own slot, vals[${id}].`, { id, ptr })
        if (A.get(ptr) == null) {
          t.step('wait', `vals[ptr = ${ptr}] is still empty, so nothing can be released yet: id ${ptr} must come first.`, { id, ptr })
          continue
        }
        const chunk: string[] = []
        while (ptr <= n && A.get(ptr) != null) {
          chunk.push(String(A.get(ptr)))
          ptr++
        }
        paint()
        for (let i = ptr - chunk.length; i < ptr; i++) A.role(i, 'found')
        t.print(chunk.join(' '))
        t.step('release', `Release ${chunk.join(', ')}: the pointer walks over every filled slot and stops at ${ptr <= n ? `the empty vals[${ptr}]` : 'the end'}.`, { id, ptr })
      }
      paint()
      t.step('release', 'The pointer moved at most n times in total, so all the arrivals together cost O(n).', { ptr })
    }),
}

/* ───────────────────────── LRU cache ───────────────────────── */

type CacheOp = { kind: 'get'; k: number } | { kind: 'put'; k: number; v: number }

const parseCacheOps = (s: unknown, max = 12): CacheOp[] =>
  opsOf(s, max, 'put 1 10, get 1').map((p) => {
    if (p[0] === 'get' && p.length === 2) return { kind: 'get', k: intOf(p[1], 'get key', 0, 99) }
    if (p[0] === 'put' && p.length === 3) return { kind: 'put', k: intOf(p[1], 'put key', 0, 99), v: intOf(p[2], 'put value', 0, 999) }
    throw badOp(p, 'get k or put k v')
  })

const randomCacheOps = () => {
  const ops: string[] = []
  for (let i = 0; i < 9; i++) {
    const k = rint(1, 4)
    ops.push(Math.random() < 0.45 ? `get ${k}` : `put ${k} ${rint(1, 9) * 10}`)
  }
  return ops.join(', ')
}

export const desLru: Algorithm = {
  id: 'des-lru',
  title: 'LRU cache: a hash map and a doubly linked list',
  blurb: 'The map finds a key in O(1). The list keeps keys in order of use, so the least recently used one is always at the front.',
  legend: { active: 'used now: moved to the back', new: 'just inserted', write: 'value updated', compare: 'found in the map', removed: 'evicted' },
  inputs: [
    { name: 'cap', label: 'Capacity', type: 'number', default: '2' },
    { name: 'ops', label: 'Operations', type: 'string', default: 'put 1 10, put 2 20, get 1, put 3 30, get 2, put 4 40, get 1, get 3, get 4' },
  ],
  random: () => ({ cap: String(rint(2, 3)), ops: randomCacheOps() }),
  code: {
    pseudo: `
get(k):
  if k not in map: return −1                       // @miss
  move map[k] to the back of the list; return its value   // @get
put(k, v):
  if k in map: set its value; move it to the back  // @update
  else: append (k, v) at the back; map[k] ← node   // @put
        if size > cap: remove the front node and its key   // @evict`,
    cpp: `
list<pair<int,int>> order;                         // front = least recent
unordered_map<int, list<pair<int,int>>::iterator> where;
int get(int k) {
    auto it = where.find(k);
    if (it == where.end()) return -1;              // @miss
    order.splice(order.end(), order, it->second);  // @get
    return it->second->second;
}
void put(int k, int v) {
    auto it = where.find(k);
    if (it != where.end()) { it->second->second = v; order.splice(order.end(), order, it->second); return; }   // @update
    order.push_back({k, v}); where[k] = prev(order.end());   // @put
    if ((int)order.size() > cap) { where.erase(order.front().first); order.pop_front(); }   // @evict
}`,
    java: `
// accessOrder = true: every get or put moves the key to the end (most recent)
LinkedHashMap<Integer, Integer> cache = new LinkedHashMap<>(16, 0.75f, true);
int get(int k) {
    Integer v = cache.get(k);
    if (v == null) return -1;                    // @miss
    return v;                                    // @get
}
void put(int k, int v) {
    if (cache.containsKey(k)) { cache.put(k, v); return; }   // @update
    cache.put(k, v);                                         // @put
    if (cache.size() > cap) cache.remove(cache.keySet().iterator().next());   // @evict
}`,
    python: `
from collections import OrderedDict
cache = OrderedDict()           # a hash map whose keys sit in a doubly linked list
def get(k):
    if k not in cache: return -1                 # @miss
    cache.move_to_end(k); return cache[k]        # @get
def put(k, v):
    if k in cache:
        cache.move_to_end(k); cache[k] = v       # @update
        return
    cache[k] = v                                 # @put
    if len(cache) > cap: cache.popitem(last=False)   # @evict`,
    js: `
const cache = new Map();        // a Map keeps insertion order
function get(k) {
  if (!cache.has(k)) return -1;                  // @miss
  const v = cache.get(k);
  cache.delete(k); cache.set(k, v); return v;    // @get
}
function put(k, v) {
  if (cache.has(k)) { cache.delete(k); cache.set(k, v); return; }   // @update
  cache.set(k, v);                                                  // @put
  if (cache.size > cap) cache.delete(cache.keys().next().value);    // @evict
}`,
    c: `
/* nodes by key id; prv/nxt form the list, HEAD is a sentinel */
int get(int x) {
    if (!in[x]) return -1;                        // @miss
    unlink_(x); push_back(x); return val[x];      // @get
}
void put(int x, int v) {
    val[x] = v;
    if (in[x]) { unlink_(x); push_back(x); return; }    // @update
    in[x] = 1; size++; push_back(x);                    // @put
    if (size > cap) { int old = nxt[HEAD]; unlink_(old); in[old] = 0; size--; }   // @evict
}`,
  },
  run: ({ cap, ops }) =>
    trace((t) => {
      const c = num(cap, 'Capacity', 1, 4)
      const L0 = parseCacheOps(ops)
      const L = t.list('L', [], { label: 'recency list: least recent at the front, most recent at the back', doubly: true, showHead: false })
      const M = t.map('map', { label: 'map: key → node (shown with its value)' })
      const node = new Map<number, string>()
      let order: string[] = []
      const label = (k: number, v: number) => `${k}:${v}`
      const paint = () => {
        L.clear()
        M.clear()
        syncRecency(L, order)
      }
      paint()
      t.step('put', `An empty cache of capacity ${c}. Each list node holds key:value; the map points from each key to its node.`, { size: 0, cap: c })
      for (const op of L0) {
        paint()
        const id = node.get(op.k)
        if (op.kind === 'get') {
          if (!id) {
            t.step('miss', `get ${op.k}: not in the map, so −1. A miss changes nothing.`, { size: order.length, cap: c, result: -1 })
            continue
          }
          order = order.filter((x) => x !== id).concat(id)
          paint()
          L.role(id, 'active')
          M.mark(op.k, 'compare')
          const v = String(L.v(id)).split(':')[1]
          t.step('get', `get ${op.k}: the map finds its node at once. Cut it out (its neighbours link to each other) and put it at the back: it is now the most recently used. Return ${v}.`, { size: order.length, cap: c, result: Number(v) })
          continue
        }
        if (id) {
          L.set(id, label(op.k, op.v))
          M.set(op.k, op.v)
          order = order.filter((x) => x !== id).concat(id)
          paint()
          L.role(id, 'write')
          t.step('update', `put ${op.k} ${op.v}: the key exists. Change its value and move it to the back; updating is a use. No eviction: the size did not grow.`, { size: order.length, cap: c })
          continue
        }
        const nid = L.add(label(op.k, op.v))
        node.set(op.k, nid)
        M.set(op.k, op.v)
        order = order.concat(nid)
        paint()
        L.role(nid, 'new')
        t.step('put', `put ${op.k} ${op.v}: a new key. Append its node at the back and record it in the map.${order.length > c ? ` Now ${order.length} keys, more than ${c}.` : ''}`, { size: order.length, cap: c })
        if (order.length > c) {
          const old = order[0]
          const ok = Number(String(L.v(old)).split(':')[0])
          L.clear().role(old, 'removed')
          t.step('evict', `Over capacity: evict the front node, key ${ok}, the least recently used. Remove it from the list and its key from the map.`, { size: order.length, cap: c })
          order = order.slice(1)
          L.remove(old)
          M.delete(ok)
          node.delete(ok)
          paint()
          t.step('evict', `Key ${ok} is gone. Every step touched a fixed number of pointers: get and put are both O(1).`, { size: order.length, cap: c })
        }
      }
      paint()
      t.step('get', `Done. Front to back, the list is ${order.map((x) => String(L.v(x)).split(':')[0]).join(', ') || 'empty'}: least to most recently used.`, { size: order.length, cap: c })
    }),
}

/* ───────────────────────── First unique number ───────────────────────── */

export const desFirstUniqueNum: Algorithm = {
  id: 'des-first-unique-num',
  title: 'First unique number: counts plus a list of the unique ones',
  blurb: 'A number joins the list when its count becomes 1 and leaves when it becomes 2. The answer is always the list’s head.',
  legend: { new: 'joined the list', removed: 'repeated: leaves the list', found: 'the answer', compare: 'its count' },
  inputs: [
    { name: 'nums', label: 'Starting numbers', type: 'array', default: '2 3 5', maxLen: 6 },
    { name: 'ops', label: 'Operations', type: 'string', default: 'show, add 5, show, add 2, show, add 2, add 7, show, add 3, show' },
  ],
  random: () => {
    const ops: string[] = []
    for (let i = 0; i < 8; i++) ops.push(Math.random() < 0.6 ? `add ${rint(1, 6)}` : 'show')
    return { nums: rarr(3, 1, 6).join(' '), ops: ops.join(', ') }
  },
  code: {
    pseudo: `
add(x):
  cnt[x] ← cnt[x] + 1                       // @add,dup,more
  if cnt[x] = 1: append x to the list       // @add
  if cnt[x] = 2: unlink x's node            // @dup
show(): return the list's head, or −1       // @show`,
    cpp: `
unordered_map<int,int> cnt; list<int> uniq;
unordered_map<int, list<int>::iterator> where;
void add(int x) {
    int c = ++cnt[x];                                    // @add,dup,more
    if (c == 1) { uniq.push_back(x); where[x] = prev(uniq.end()); }   // @add
    else if (c == 2) uniq.erase(where[x]);               // @dup
}
int show() { return uniq.empty() ? -1 : uniq.front(); }  // @show`,
    java: `
HashMap<Integer, Integer> cnt = new HashMap<>();
LinkedHashSet<Integer> uniq = new LinkedHashSet<>();     // a hash set kept in order
void add(int x) {
    int c = cnt.merge(x, 1, Integer::sum);               // @add,dup,more
    if (c == 1) uniq.add(x);                             // @add
    else if (c == 2) uniq.remove(x);                     // @dup
}
int show() { return uniq.isEmpty() ? -1 : uniq.iterator().next(); }   // @show`,
    python: `
cnt, uniq = {}, OrderedDict()
def add(x):
    cnt[x] = cnt.get(x, 0) + 1                   # @add,dup,more
    if cnt[x] == 1: uniq[x] = True               # @add
    elif cnt[x] == 2: del uniq[x]                # @dup
def show():
    return next(iter(uniq)) if uniq else -1      # @show`,
    js: `
const cnt = new Map(), uniq = new Set();          // a Set keeps insertion order
function add(x) {
  const c = (cnt.get(x) || 0) + 1; cnt.set(x, c); // @add,dup,more
  if (c === 1) uniq.add(x);                       // @add
  else if (c === 2) uniq.delete(x);               // @dup
}
const show = () => uniq.size ? uniq.values().next().value : -1;   // @show`,
    c: `
void add(long long v) {
    int x = id_of(v, 1); num[x] = v;
    int c = ++cnt[x];                             // @add,dup,more
    if (c == 1) push_back(x);                     // @add
    else if (c == 2) unlink_(x);                  // @dup
}
long long show(void) { return nxt[HEAD] == HEAD ? -1 : num[nxt[HEAD]]; }   // @show`,
  },
  run: ({ nums, ops }) =>
    trace((t) => {
      const start = ints(nums, 'Starting numbers', 1, 99, 6)
      const L0 = opsOf(ops, 12, 'add 4, show')
      const L = t.list('U', [], { label: 'unique numbers, in order of arrival', doubly: true, showHead: false })
      const M = t.map('cnt', { label: 'cnt: number → copies seen' })
      const node = new Map<number, string>()
      let order: string[] = []
      const paint = () => {
        L.clear()
        M.clear()
        syncRecency(L, order, ['first', 'last'])
      }
      const add = (x: number, quiet: boolean) => {
        M.add(x)
        const c = Number(M.get(x))
        paint()
        M.mark(x, 'compare')
        if (c === 1) {
          const id = L.add(x)
          node.set(x, id)
          order = order.concat(id)
          paint()
          M.mark(x, 'compare')
          L.role(id, 'new')
          t.step('add', `add ${x}: its count becomes 1, so it is unique. Append it to the list.`, { x, count: c })
        } else if (c === 2) {
          const id = node.get(x)!
          L.role(id, 'removed')
          t.step('dup', `add ${x}: its count becomes 2. It is no longer unique: unlink its node in O(1) (the map from number to node finds it).`, { x, count: c })
          order = order.filter((y) => y !== id)
          L.remove(id)
          node.delete(x)
          paint()
        } else if (!quiet) {
          t.step('more', `add ${x}: count ${c}. It already left the list at count 2; nothing else changes.`, { x, count: c })
        }
      }
      for (const x of start) add(x, false)
      for (const p of L0) {
        if (p[0] === 'add') add(intOf(p[1], 'add', 1, 99), false)
        else if (p[0] === 'show' && p.length === 1) {
          paint()
          if (order.length) L.role(order[0], 'found')
          const ans = order.length ? Number(L.v(order[0])) : -1
          t.print(String(ans))
          t.step('show', order.length ? `show: the head of the list, ${ans}, is the earliest number seen exactly once.` : 'show: the list is empty, so −1.', { result: ans })
        } else throw badOp(p, 'add x or show')
      }
      paint()
      t.step('show', 'Every add is O(1): one count, and at most one append or one unlink. show only reads the head.', {})
    }),
}

export const algorithms1 = [desBank, desBrowser, desOrderedStream, desLru, desFirstUniqueNum]
