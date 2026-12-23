import type { Algorithm } from '../../../engine/types'
import type { Tracer } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { ARR, HeapView, NUM, numsOf, randomNums, text, traced } from './shared'

/* Heaps — animations, part 2: priority queues at work (top-k, k-way merge, medians, scheduling). */

const ordinal = (k: number) => `${k}${k % 10 === 1 && k % 100 !== 11 ? 'st' : k % 10 === 2 && k % 100 !== 12 ? 'nd' : k % 10 === 3 && k % 100 !== 13 ? 'rd' : 'th'}`

/** Light the path from index i up to the root. */
function litPath(H: HeapView, i: number) {
  for (let k = i; k > 0; k = (k - 1) >> 1) H.edge(k, 'active')
}

/** Push with frames summarised: returns the final index. */
function pushQuiet(H: HeapView, key: number, label?: string | number) {
  return H.pushQuiet(key, label ?? key)
}

/** Parse "a-b c-d …" or "a b, c d" into pairs. */
function pairsOf(raw: unknown, what: string, max = 8): [number, number][] {
  const s = String(raw ?? '').trim()
  if (!s) throw new Error(`Type some ${what}, for example 0-30 5-10 15-20.`)
  const parts = s.split(/[\s,;|]+/).filter(Boolean)
  const out: [number, number][] = []
  for (const p of parts) {
    const m = p.match(/^(-?\d+)[-:](\d+)$/)
    if (!m) throw new Error(`"${p}" should look like 5-10.`)
    out.push([Number(m[1]), Number(m[2])])
  }
  if (out.length > max) throw new Error(`At most ${max} ${what}, so the animation stays readable.`)
  return out
}

/* ───────────── 1. A priority queue in use ───────────── */

export const heapPqOps: Algorithm = {
  id: 'heap-pq-ops',
  title: 'A priority queue: push anything, always pop the smallest',
  blurb: 'Every language ships a heap as its priority queue. A number pushes it; a dash pops the smallest. Each operation walks one root-to-leaf path, so it costs O(log n) however many values are waiting.',
  legend: { new: 'pushed', found: 'popped next' },
  inputs: [{ name: 'ops', label: 'Operations (number = push, - = pop)', type: 'string', default: '5 3 8 - 1 9 - - 4 -' }],
  random: () => {
    const ops: string[] = []
    let size = 0
    for (let k = 0; k < 10; k++) {
      if (size > 0 && Math.random() < 0.35) {
        ops.push('-')
        size--
      } else {
        ops.push(String(rint(1, 30)))
        size++
      }
    }
    return { ops: ops.join(' ') }
  },
  code: {
    pseudo: `
pq ← empty min-heap
for op in ops
  if op is a number: pq.push(op)              // @push
  else if pq is empty: report "empty"         // @empty
  else: report pq.pop()                       // @pop
  // each push or pop sifts along one path: O(log n)   // @down`,
    cpp: `
priority_queue<int, vector<int>, greater<int>> pq;   // min-heap (default is max)
for (const string& op : ops) {
    if (op != "-") pq.push(stoi(op));                 // @push
    else if (pq.empty()) cout << "empty\\n";           // @empty
    else { cout << pq.top() << '\\n'; pq.pop(); }      // @pop
    // one sift per operation: O(log n)               // @down
}`,
    java: `
PriorityQueue<Integer> pq = new PriorityQueue<>();    // min-heap by default
for (String op : ops) {
    if (!op.equals("-")) pq.add(Integer.parseInt(op)); // @push
    else if (pq.isEmpty()) System.out.println("empty"); // @empty
    else System.out.println(pq.poll());                // @pop
    // one sift per operation: O(log n)                // @down
}`,
    python: `
import heapq
pq = []                                   # heapq: a list kept as a min-heap
for op in ops:
    if op != '-': heapq.heappush(pq, int(op))   # @push
    elif not pq: print('empty')                  # @empty
    else: print(heapq.heappop(pq))               # @pop
    # one sift per operation: O(log n)           # @down`,
    js: `
// JavaScript has no built-in heap: use a small MinHeap class (push, pop, peek)
const pq = new MinHeap();
for (const op of ops) {
    if (op !== '-') pq.push(Number(op));            // @push
    else if (pq.size === 0) console.log('empty');   // @empty
    else console.log(pq.pop());                     // @pop
    // one sift per operation: O(log n)             // @down
}`,
    c: `
int pq[MAXN], n = 0;                       /* push and pop from the lesson */
for (int k = 0; k < m; k++) {
    if (!is_pop[k]) push(pq, &n, val[k]);  // @push
    else if (n == 0) puts("empty");        // @empty
    else printf("%d\\n", pop(pq, &n));      // @pop
    /* one sift per operation: O(log n) */ // @down
}`,
  },
  run: ({ ops }) =>
    traced((t) => {
      const toks = String(ops ?? '').split(/[\s,]+/).filter(Boolean)
      if (!toks.length) throw new Error('Type some operations, for example 5 3 - 8 -.')
      if (toks.length > 14) throw new Error('At most 14 operations, so the animation stays readable.')
      const H = new HeapView(t, { label: 'priority queue (min-heap)' })
      const out: number[] = []
      for (const op of toks) {
        if (op === '-') {
          if (!H.size) {
            H.clear()
            t.step('empty', 'Pop on an empty queue: nothing to return. Real code checks empty() first.', { popped: out.join(' ') })
            continue
          }
          const [top] = H.popQuiet()
          out.push(top)
          H.clear()
          if (H.size) H.role(0, 'found')
          t.step('pop', `Pop returns ${top}, the smallest waiting value. The last leaf moved to the root and sank back into place.${H.size ? ` Next out would be ${H.key(0)}.` : ' The queue is empty now.'}`, { popped: out.join(' '), size: H.size })
        } else {
          const x = Number(op)
          if (!Number.isInteger(x) || x < -99 || x > 999) throw new Error(`"${op}" is not a whole number from −99 to 999 or a dash.`)
          const i = pushQuiet(H, x)
          H.clear().role(i, 'new')
          litPath(H, i)
          t.step('push', `Push ${x}: it entered at the next free leaf and climbed to index ${i}.${i === 0 ? ' It is the new smallest.' : ''}`, { popped: out.join(' '), size: H.size })
        }
      }
      H.clear()
      t.step('down', `Popped in this order: ${out.join(', ') || 'nothing'}. Pushes and pops can interleave freely; the root is always the smallest still waiting.`, { popped: out.join(' '), size: H.size })
    }),
}

/* ───────────── 2. Sliding-window maximum with lazy deletion ───────────── */

export const heapWindowMax: Algorithm = {
  id: 'heap-window-max',
  title: 'Sliding-window maximum: delete lazily from the top',
  blurb: 'A heap cannot remove an arbitrary entry cheaply. So do not: store (value, index), and only when an old entry reaches the top, throw it away. Each entry is pushed and popped once: O(n log n).',
  legend: { new: 'pushed', removed: 'out of the window', found: 'window maximum' },
  inputs: [ARR('9 3 1 2 6 4 2 1', 12), NUM('k', 'Window k', 3, 1, 12)],
  random: () => {
    const n = rint(7, 11)
    return { a: text(randomNums(n, -9, 20)), k: String(rint(2, 4)) }
  },
  code: {
    pseudo: `
function windowMax(a, k)
  heap ← empty max-heap of (value, index)
  for i ← 0 … n − 1
    heap.push((a[i], i))                         // @push
    while heap.top.index ≤ i − k: heap.pop()      // @stale
    if i ≥ k − 1: output heap.top.value           // @max`,
    cpp: `
vector<int> windowMax(const vector<int>& a, int k) {
    priority_queue<pair<int, int>> pq;              // max-heap of (value, index)
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        pq.push({a[i], i});                         // @push
        while (pq.top().second <= i - k) pq.pop();  // @stale
        if (i >= k - 1) out.push_back(pq.top().first);   // @max
    }
    return out;
}`,
    java: `
static List<Integer> windowMax(int[] a, int k) {
    PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> y[0] - x[0]);   // max-heap
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i < a.length; i++) {
        pq.add(new int[]{a[i], i});                     // @push
        while (pq.peek()[1] <= i - k) pq.poll();        // @stale
        if (i >= k - 1) out.add(pq.peek()[0]);          // @max
    }
    return out;
}`,
    python: `
import heapq
def window_max(a, k):
    pq, out = [], []                     # heapq is a min-heap: store -value
    for i, x in enumerate(a):
        heapq.heappush(pq, (-x, i))      # @push
        while pq[0][1] <= i - k:
            heapq.heappop(pq)            # @stale
        if i >= k - 1:
            out.append(-pq[0][0])        # @max
    return out`,
    js: `
function windowMax(a, k) {
    const pq = new Heap((x, y) => y[0] - x[0]);      // max-heap of [value, index]
    const out = [];
    for (let i = 0; i < a.length; i++) {
        pq.push([a[i], i]);                          // @push
        while (pq.peek()[1] <= i - k) pq.pop();      // @stale
        if (i >= k - 1) out.push(pq.peek()[0]);      // @max
    }
    return out;
}`,
    c: `
/* heap of (value, index) ordered by value, largest on top */
for (int i = 0; i < n; i++) {
    push(heap, &m, a[i], i);                          // @push
    while (heap[0].idx <= i - k) pop(heap, &m);       // @stale
    if (i >= k - 1) out[cnt++] = heap[0].val;         // @max
}`,
  },
  run: ({ a, k }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12 })
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > vals.length) throw new Error(`k must be between 1 and ${vals.length}.`)
      const A = t.array('in', vals, { label: 'a' })
      const H = new HeapView(t, { kind: 'max', label: 'max-heap of value@index', noArray: true })
      const out: number[] = []
      for (let i = 0; i < vals.length; i++) {
        const lo = Math.max(0, i - K + 1)
        A.range([{ from: lo, to: i, role: 'window', label: 'window' }]).ptr('i', i)
        const j = pushQuiet(H, vals[i], `${vals[i]}@${i}`)
        H.clear().role(j, 'new')
        litPath(H, j)
        t.step('push', `Push ${vals[i]}@${i}.`, { out: out.join(' ') })
        while (Number(String(H.label(0)).split('@')[1]) <= i - K) {
          H.clear().role(0, 'removed')
          t.step('stale', `The top ${H.label(0)} has index ≤ ${i - K}: it left the window long ago. Pop it now that it is in the way.`, { out: out.join(' ') })
          H.popQuiet()
        }
        if (i >= K - 1) {
          out.push(H.key(0))
          H.clear().role(0, 'found')
          t.step('max', `Window a[${lo} … ${i}]: the top ${H.label(0)} is inside it, so the maximum is ${H.key(0)}.${H.size > K ? ` (The heap holds ${H.size} entries; old ones below the top wait harmlessly.)` : ''}`, { out: out.join(' ') })
        }
      }
    }),
}

/* ───────────── 3. Top-k with a heap of size k ───────────── */

export const heapTopK: Algorithm = {
  id: 'heap-topk',
  title: 'The k largest: a min-heap that never grows past k',
  blurb: 'Keep the k largest values seen so far in a min-heap. Its root is the smallest of them, the one to beat. A new value larger than the root replaces it; anything else is ignored. O(n log k) time, O(k) memory, works on a stream.',
  legend: { new: 'added', compare: 'the one to beat', removed: 'pushed out', found: 'the k largest' },
  inputs: [ARR('3 1 5 12 2 11 9 7', 12), NUM('k', 'k', 3, 1, 12)],
  random: () => {
    const n = rint(7, 11)
    return { a: text(randomNums(n, 1, 40)), k: String(rint(2, 4)) }
  },
  code: {
    pseudo: `
function topK(a, k)
  heap ← empty min-heap
  for x in a
    if size < k: heap.push(x)                    // @push
    else if x > heap.top                         // @cmp
      heap.replaceTop(x)   // pop the root, push x   // @replace
    else: ignore x                               // @skip
  return heap   // the k largest; root = k-th largest   // @done`,
    cpp: `
vector<int> topK(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;    // min-heap
    for (int x : a) {
        if ((int)pq.size() < k) pq.push(x);               // @push
        else if (x > pq.top()) {                          // @cmp
            pq.pop(); pq.push(x);                         // @replace
        }                                                 // @skip
    }
    vector<int> out;                                      // @done
    while (!pq.empty()) { out.push_back(pq.top()); pq.pop(); }
    return out;
}`,
    java: `
static List<Integer> topK(int[] a, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();    // min-heap
    for (int x : a) {
        if (pq.size() < k) pq.add(x);                     // @push
        else if (x > pq.peek()) {                         // @cmp
            pq.poll(); pq.add(x);                         // @replace
        }                                                 // @skip
    }
    return new ArrayList<>(pq);                           // @done
}`,
    python: `
import heapq
def top_k(a, k):
    pq = []
    for x in a:
        if len(pq) < k: heapq.heappush(pq, x)     # @push
        elif x > pq[0]:                           # @cmp
            heapq.heapreplace(pq, x)              # @replace
        # else: ignore x                          # @skip
    return pq                                     # @done
# (heapq.nlargest(k, a) does the same)`,
    js: `
function topK(a, k) {
    const pq = new MinHeap();
    for (const x of a) {
        if (pq.size < k) pq.push(x);              // @push
        else if (x > pq.peek()) {                 // @cmp
            pq.pop(); pq.push(x);                 // @replace
        }                                         // @skip
    }
    return pq.toArray();                          // @done
}`,
    c: `
int top_k(const int *a, int n, int k, int *h) {   /* h: min-heap */
    int m = 0;
    for (int i = 0; i < n; i++) {
        if (m < k) push(h, &m, a[i]);             // @push
        else if (a[i] > h[0]) {                   // @cmp
            h[0] = a[i]; sift_down(h, m, 0);      // @replace
        }                                         // @skip
    }
    return m;                                     // @done
}`,
  },
  run: ({ a, k }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12 })
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > vals.length) throw new Error(`k must be between 1 and ${vals.length}.`)
      const A = t.array('in', vals, { label: 'a' })
      const H = new HeapView(t, { label: `min-heap of the ${K} largest so far` })
      for (let i = 0; i < vals.length; i++) {
        const x = vals[i]
        A.ptr('i', i)
        if (H.size < K) {
          const j = pushQuiet(H, x)
          H.clear().role(j, 'new')
          litPath(H, j)
          t.step('push', `${x}: the heap has room (${H.size} of ${K}), push it.`, { root: H.key(0) })
          continue
        }
        H.clear().role(0, 'compare')
        if (x > H.key(0)) {
          t.step('cmp', `${x} > root ${H.key(0)}, the smallest of the current top ${K}: ${x} belongs in, ${H.key(0)} goes out.`, { root: H.key(0) })
          const old = H.key(0)
          H.put(0, x)
          const j = H.downQuiet(0)
          H.clear().role(j, 'new')
          for (let q = j; q > 0; q = (q - 1) >> 1) H.edge(q, 'active')
          t.step('replace', `${old} is replaced by ${x}${j ? `, which sinks to index ${j}` : ', which stays at the root'}. The root is now ${H.key(0)}.`, { root: H.key(0) })
        } else {
          t.step('skip', `${x} ≤ root ${H.key(0)}: it cannot be among the ${K} largest. Ignore it, O(1).`, { root: H.key(0) })
        }
      }
      H.clear()
      for (let j = 0; j < H.size; j++) H.role(j, 'found')
      A.ptr('i', null)
      t.step('done', `The ${K} largest are ${[...H.keys].sort((p, q) => q - p).join(', ')}, and the root ${H.key(0)} is the ${ordinal(K)} largest. Sorting would cost O(n log n); this is O(n log k).`, { root: H.key(0) })
    }),
}

/* ───────────── 4. Top-k frequent ───────────── */

export const heapTopKFreq: Algorithm = {
  id: 'heap-topk-freq',
  title: 'The k most frequent: count, then keep a heap of size k',
  blurb: 'A hash map counts each value. Then the same top-k trick runs on the counts: a min-heap ordered by count, never larger than k. The root is the weakest of the leaders.',
  legend: { new: 'added', removed: 'pushed out', found: 'the k most frequent' },
  inputs: [ARR('1 1 1 2 2 3 4 4 4 4 5 5', 14), NUM('k', 'k', 2, 1, 8)],
  random: () => ({ a: text(randomNums(rint(9, 13), 1, 6)), k: String(rint(2, 3)) }),
  code: {
    pseudo: `
function topKFrequent(a, k)
  count ← map value → how many times      // @count
  heap ← min-heap ordered by count
  for (value, c) in count
    heap.push((c, value))                  // @push
    if size > k: heap.pop()   // drop the least frequent   // @evict
  return the values in heap                // @done`,
    cpp: `
vector<int> topKFrequent(const vector<int>& a, int k) {
    unordered_map<int, int> cnt;
    for (int x : a) cnt[x]++;                                  // @count
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    for (auto [v, c] : cnt) {
        pq.push({c, v});                                       // @push
        if ((int)pq.size() > k) pq.pop();                      // @evict
    }
    vector<int> out;                                           // @done
    while (!pq.empty()) { out.push_back(pq.top().second); pq.pop(); }
    return out;
}`,
    java: `
static List<Integer> topKFrequent(int[] a, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int x : a) cnt.merge(x, 1, Integer::sum);             // @count
    PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[0] - y[0]);
    for (var e : cnt.entrySet()) {
        pq.add(new int[]{e.getValue(), e.getKey()});           // @push
        if (pq.size() > k) pq.poll();                          // @evict
    }
    List<Integer> out = new ArrayList<>();                     // @done
    for (int[] p : pq) out.add(p[1]);
    return out;
}`,
    python: `
import heapq
from collections import Counter
def top_k_frequent(a, k):
    cnt = Counter(a)                          # @count
    pq = []
    for v, c in cnt.items():
        heapq.heappush(pq, (c, v))            # @push
        if len(pq) > k: heapq.heappop(pq)     # @evict
    return [v for c, v in pq]                 # @done`,
    js: `
function topKFrequent(a, k) {
    const cnt = new Map();
    for (const x of a) cnt.set(x, (cnt.get(x) || 0) + 1);   // @count
    const pq = new Heap((x, y) => x[0] - y[0]);              // min-heap by count
    for (const [v, c] of cnt) {
        pq.push([c, v]);                                     // @push
        if (pq.size > k) pq.pop();                           // @evict
    }
    return pq.toArray().map((p) => p[1]);                    // @done
}`,
    c: `
/* count with a hash table or by sorting; then a heap of (count, value) */
for (int j = 0; j < distinct; j++) {     /* counts computed first */  // @count
    push(heap, &m, cnt[j], val[j]);       // @push
    if (m > k) pop(heap, &m);             // @evict
}
/* heap[0 … k-1] holds the answer */      // @done`,
  },
  run: ({ a, k }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 16, lo: 0 })
      const M = t.map('cnt', { label: 'count' })
      const freq = new Map<number, number>()
      for (const x of vals) freq.set(x, (freq.get(x) ?? 0) + 1)
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > freq.size) throw new Error(`k must be between 1 and ${freq.size} (the number of different values).`)
      for (const [v, c] of freq) M.set(v, c)
      const H = new HeapView(t, { label: 'min-heap by count (value×count)' })
      t.step('count', `Count every value in one pass: ${[...freq].map(([v, c]) => `${v}×${c}`).join(', ')}.`)
      for (const [v, c] of freq) {
        const j = pushQuiet(H, c * 1000 + (999 - v), `${v}×${c}`)
        H.clear().role(j, 'new')
        litPath(H, j)
        t.step('push', `Push ${v} with count ${c}.`, { size: H.size })
        if (H.size > K) {
          const out = H.label(0)
          H.clear().role(0, 'removed')
          t.step('evict', `${H.size} > k = ${K}: pop the root ${out}, the least frequent of them.`, { size: H.size })
          H.popQuiet()
        }
      }
      H.clear()
      for (let j = 0; j < H.size; j++) H.role(j, 'found')
      t.step('done', `The ${K} most frequent: ${[...H.entries()].sort((p, q) => q[0] - p[0]).map((e) => e[1]).join(', ')}. O(n + d log k) for d different values. (Bucket sort by count can even do O(n).)`, { size: H.size })
    }),
}

/* ───────────── 5. k-way merge ───────────── */

export const heapKMerge: Algorithm = {
  id: 'heap-kmerge',
  title: 'Merge k sorted lists: a heap of the k fronts',
  blurb: 'The next output value is the smallest of the k current fronts. A min-heap holds exactly one front per list: pop the smallest, output it, and push the next value from the same list. O(N log k) for N values in total.',
  legend: { new: 'pushed', found: 'popped next' },
  inputs: [{ name: 'lists', label: 'Sorted lists (separated by |)', type: 'string', default: '1 4 7 | 2 5 8 9 | 0 3 6' }],
  random: () => {
    const k = rint(2, 4)
    const ls = Array.from({ length: k }, () => randomNums(rint(2, 4), 0, 30).sort((x, y) => x - y))
    return { lists: ls.map((l) => l.join(' ')).join(' | ') }
  },
  code: {
    pseudo: `
function mergeK(lists)
  heap ← min-heap of (value, list, position)
  for each non-empty list j: heap.push((lists[j][0], j, 0))   // @init
  while heap not empty
    (v, j, p) ← heap.pop(); output v          // @pop
    if p + 1 < len(lists[j]): heap.push((lists[j][p + 1], j, p + 1))   // @push
  // done                                     // @done`,
    cpp: `
vector<int> mergeK(const vector<vector<int>>& lists) {
    using T = tuple<int, int, int>;                        // value, list, position
    priority_queue<T, vector<T>, greater<T>> pq;
    for (int j = 0; j < (int)lists.size(); j++)
        if (!lists[j].empty()) pq.push({lists[j][0], j, 0});   // @init
    vector<int> out;
    while (!pq.empty()) {
        auto [v, j, p] = pq.top(); pq.pop(); out.push_back(v);   // @pop
        if (p + 1 < (int)lists[j].size()) pq.push({lists[j][p + 1], j, p + 1});   // @push
    }
    return out;                                            // @done
}`,
    java: `
static List<Integer> mergeK(int[][] lists) {
    PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));
    for (int j = 0; j < lists.length; j++)
        if (lists[j].length > 0) pq.add(new int[]{lists[j][0], j, 0});   // @init
    List<Integer> out = new ArrayList<>();
    while (!pq.isEmpty()) {
        int[] e = pq.poll(); out.add(e[0]);                  // @pop
        int j = e[1], p = e[2];
        if (p + 1 < lists[j].length) pq.add(new int[]{lists[j][p + 1], j, p + 1});   // @push
    }
    return out;                                              // @done
}`,
    python: `
import heapq
def merge_k(lists):
    pq = [(l[0], j, 0) for j, l in enumerate(lists) if l]   # @init
    heapq.heapify(pq)
    out = []
    while pq:
        v, j, p = heapq.heappop(pq); out.append(v)        # @pop
        if p + 1 < len(lists[j]):
            heapq.heappush(pq, (lists[j][p + 1], j, p + 1))   # @push
    return out                                        # @done
# (heapq.merge(*lists) does the same)`,
    js: `
function mergeK(lists) {
    const pq = new Heap((x, y) => x[0] - y[0]);                 // [value, list, position]
    lists.forEach((l, j) => { if (l.length) pq.push([l[0], j, 0]); });   // @init
    const out = [];
    while (pq.size) {
        const [v, j, p] = pq.pop(); out.push(v);                // @pop
        if (p + 1 < lists[j].length) pq.push([lists[j][p + 1], j, p + 1]);   // @push
    }
    return out;                                                 // @done
}`,
    c: `
/* heap entries: value, list, position; ordered by value */
for (int j = 0; j < k; j++) if (len[j]) push(h, &m, lists[j][0], j, 0);   // @init
while (m > 0) {
    struct E e = pop(h, &m); out[cnt++] = e.v;                // @pop
    if (e.p + 1 < len[e.j]) push(h, &m, lists[e.j][e.p + 1], e.j, e.p + 1);   // @push
}
/* out holds all values in order */                          // @done`,
  },
  run: ({ lists }) =>
    traced((t) => {
      const raw = String(lists ?? '').split('|').map((s) => s.trim()).filter(Boolean)
      if (raw.length < 2) throw new Error('Type at least two lists separated by |, for example 1 4 | 2 3.')
      if (raw.length > 4) throw new Error('At most 4 lists, so the animation stays readable.')
      const L = raw.map((s) => numsOf(s, { max: 6, what: 'values in a list' }))
      for (const l of L) for (let q = 1; q < l.length; q++) if (l[q] < l[q - 1]) throw new Error(`Each list must be sorted: ${l.join(' ')} is not.`)
      const arrs = L.map((l, j) => t.array(`L${j}`, l, { label: `list ${j}` }))
      const O = t.array('out', [], { label: 'output' })
      const H = new HeapView(t, { label: 'min-heap of fronts', noArray: true })
      const pos = L.map(() => 0)
      const tag = (j: number, p: number) => `${L[j][p]} (L${j})`
      L.forEach((l, j) => {
        pushQuiet(H, l[0] * 10 + j, tag(j, 0))
        arrs[j].ptr('front', 0)
      })
      H.clear()
      t.step('init', `Push the first value of each list: ${L.map((l) => l[0]).join(', ')}. The heap holds ${L.length} entries, one per list, and never more.`)
      while (H.size) {
        H.clear().role(0, 'found')
        const top = H.label(0)
        const j = H.key(0) % 10
        const v = L[j][pos[j]]
        t.step('pop', `The smallest front is ${top}: pop it and write ${v} to the output.`, { out: O.length + 1 })
        H.popQuiet()
        O.push(v)
        pos[j]++
        if (pos[j] < L[j].length) {
          const i = pushQuiet(H, L[j][pos[j]] * 10 + j, tag(j, pos[j]))
          arrs[j].ptr('front', pos[j])
          H.clear().role(i, 'new')
          litPath(H, i)
          t.step('push', `List ${j} moves on: push its next value ${L[j][pos[j]]}.`, { out: O.length })
        } else {
          arrs[j].ptr('front', null)
        }
      }
      H.clear()
      t.step('done', `Merged: ${O.values().join(' ')}. Every value is pushed and popped once, each costing O(log k): O(N log k), better than O(N log N) when k is small.`, { out: O.length })
    }),
}

/* ───────────── 6. k smallest pair sums ───────────── */

export const heapPairs: Algorithm = {
  id: 'heap-pairs',
  title: 'k smallest pair sums: expand only the cheapest frontier',
  blurb: 'With sorted a and b, the pair sums form a grid that grows to the right and down. Start with (i, 0) for the first rows; each time the smallest sum (i, j) is popped, its right neighbour (i, j + 1) is the only new candidate. O(k log k).',
  legend: { new: 'new candidate', found: 'popped next' },
  inputs: [ARR('1 7 11', 6, 'a', 'Sorted a'), ARR('2 4 6', 6, 'b', 'Sorted b'), NUM('k', 'k', 4, 1, 12)],
  random: () => {
    const a = randomNums(rint(2, 4), 1, 20).sort((x, y) => x - y)
    const b = randomNums(rint(2, 4), 1, 20).sort((x, y) => x - y)
    return { a: text(a), b: text(b), k: String(Math.min(rint(3, 5), a.length * b.length)) }
  },
  code: {
    pseudo: `
function kSmallestPairs(a, b, k)
  heap ← min-heap of (a[i] + b[j], i, j)
  for i ← 0 … min(k, len(a)) − 1: heap.push((a[i] + b[0], i, 0))   // @init
  repeat k times (while heap not empty)
    (s, i, j) ← heap.pop(); output (a[i], b[j])      // @pop
    if j + 1 < len(b): heap.push((a[i] + b[j + 1], i, j + 1))   // @push
  // done                                            // @done`,
    cpp: `
vector<pair<int, int>> kSmallestPairs(vector<int>& a, vector<int>& b, int k) {
    using T = tuple<int, int, int>;
    priority_queue<T, vector<T>, greater<T>> pq;
    for (int i = 0; i < min(k, (int)a.size()); i++) pq.push({a[i] + b[0], i, 0});   // @init
    vector<pair<int, int>> out;
    while (k-- > 0 && !pq.empty()) {
        auto [s, i, j] = pq.top(); pq.pop(); out.push_back({a[i], b[j]});   // @pop
        if (j + 1 < (int)b.size()) pq.push({a[i] + b[j + 1], i, j + 1});    // @push
    }
    return out;                                                             // @done
}`,
    java: `
static List<int[]> kSmallestPairs(int[] a, int[] b, int k) {
    PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[0] - y[0]);
    for (int i = 0; i < Math.min(k, a.length); i++) pq.add(new int[]{a[i] + b[0], i, 0});   // @init
    List<int[]> out = new ArrayList<>();
    while (k-- > 0 && !pq.isEmpty()) {
        int[] e = pq.poll(); out.add(new int[]{a[e[1]], b[e[2]]});        // @pop
        if (e[2] + 1 < b.length) pq.add(new int[]{a[e[1]] + b[e[2] + 1], e[1], e[2] + 1});   // @push
    }
    return out;                                                           // @done
}`,
    python: `
import heapq
def k_smallest_pairs(a, b, k):
    pq = [(a[i] + b[0], i, 0) for i in range(min(k, len(a)))]   # @init
    out = []
    while pq and len(out) < k:
        s, i, j = heapq.heappop(pq); out.append((a[i], b[j]))  # @pop
        if j + 1 < len(b):
            heapq.heappush(pq, (a[i] + b[j + 1], i, j + 1))     # @push
    return out                                                 # @done`,
    js: `
function kSmallestPairs(a, b, k) {
    const pq = new Heap((x, y) => x[0] - y[0]);
    for (let i = 0; i < Math.min(k, a.length); i++) pq.push([a[i] + b[0], i, 0]);   // @init
    const out = [];
    while (out.length < k && pq.size) {
        const [s, i, j] = pq.pop(); out.push([a[i], b[j]]);    // @pop
        if (j + 1 < b.length) pq.push([a[i] + b[j + 1], i, j + 1]);   // @push
    }
    return out;                                                // @done
}`,
    c: `
for (int i = 0; i < k && i < na; i++) push(h, &m, a[i] + b[0], i, 0);   // @init
while (cnt < k && m > 0) {
    struct E e = pop(h, &m); out[cnt++] = e.s;                          // @pop
    if (e.j + 1 < nb) push(h, &m, a[e.i] + b[e.j + 1], e.i, e.j + 1);  // @push
}
/* out[0 … cnt-1]: the smallest sums in order */                      // @done`,
  },
  run: ({ a, b, k }) =>
    traced((t) => {
      const A = numsOf(a, { max: 6, what: 'values of a' })
      const B = numsOf(b, { max: 6, what: 'values of b' })
      for (const [nm, arr] of [['a', A], ['b', B]] as const) for (let q = 1; q < arr.length; q++) if (arr[q] < arr[q - 1]) throw new Error(`${nm} must be sorted.`)
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > A.length * B.length) throw new Error(`k must be between 1 and ${A.length * B.length}.`)
      const O = t.array('out', [], { label: 'smallest sums so far' })
      const H = new HeapView(t, { label: 'min-heap of a+b candidates', noArray: true })
      const enc = (i: number, j: number) => (A[i] + B[j]) * 10000 + i * 100 + j
      for (let i = 0; i < Math.min(K, A.length); i++) pushQuiet(H, enc(i, 0), `${A[i]}+${B[0]}`)
      H.clear()
      t.step('init', `Pair every a[i] with b[0], the smallest b: ${[...Array(Math.min(K, A.length)).keys()].map((i) => `${A[i]}+${B[0]}`).join(', ')}. Any pair (i, j) is at least (i, 0), so the smallest sum must be one of these.`)
      let most = H.size
      while (O.length < K && H.size) {
        H.clear().role(0, 'found')
        const key = H.key(0)
        const i = Math.floor((key % 10000) / 100)
        const j = key % 100
        t.step('pop', `Pop ${A[i]}+${B[j]} = ${A[i] + B[j]}: the next smallest sum.`, { found: O.length + 1 })
        H.popQuiet()
        O.push(A[i] + B[j])
        if (j + 1 < B.length) {
          const p = pushQuiet(H, enc(i, j + 1), `${A[i]}+${B[j + 1]}`)
          most = Math.max(most, H.size)
          H.clear().role(p, 'new')
          litPath(H, p)
          t.step('push', `Its right neighbour ${A[i]}+${B[j + 1]} = ${A[i] + B[j + 1]} becomes a candidate.`, { found: O.length })
        }
      }
      H.clear()
      t.step('done', `The ${K} smallest sums: ${O.values().join(', ')}. The heap never held more than ${most} candidates, not all ${A.length * B.length} pairs.`, { found: O.length })
    }),
}

/* ───────────── 7. Running median with two heaps ───────────── */

export const heapMedian: Algorithm = {
  id: 'heap-median',
  title: 'Running median: two heaps facing each other',
  blurb: 'Keep the smaller half in a max-heap and the larger half in a min-heap, with sizes equal or the left one bigger by one. The median is then the left top, or the average of both tops. Each new value costs O(log n).',
  legend: { new: 'just added', swap: 'moved across', found: 'median' },
  inputs: [ARR('5 15 1 3 8 7 9 10', 10, 'a', 'Stream')],
  random: () => ({ a: text(randomNums(rint(6, 9), 1, 40)) }),
  code: {
    pseudo: `
lo ← max-heap (smaller half); hi ← min-heap (larger half)
function add(x)
  if lo empty or x ≤ lo.top: lo.push(x)      // @lo
  else: hi.push(x)                           // @hi
  if size(lo) > size(hi) + 1: hi.push(lo.pop())   // @move
  if size(hi) > size(lo):     lo.push(hi.pop())
function median()
  odd count: lo.top; even: (lo.top + hi.top) / 2   // @median`,
    cpp: `
priority_queue<int> lo;                                   // max-heap
priority_queue<int, vector<int>, greater<int>> hi;        // min-heap
void add(int x) {
    if (lo.empty() || x <= lo.top()) lo.push(x);          // @lo
    else hi.push(x);                                      // @hi
    if (lo.size() > hi.size() + 1) { hi.push(lo.top()); lo.pop(); }   // @move
    if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
}
double median() {
    return lo.size() > hi.size() ? lo.top() : (lo.top() + (double)hi.top()) / 2;   // @median
}`,
    java: `
PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());   // max-heap
PriorityQueue<Integer> hi = new PriorityQueue<>();                             // min-heap
void add(int x) {
    if (lo.isEmpty() || x <= lo.peek()) lo.add(x);        // @lo
    else hi.add(x);                                       // @hi
    if (lo.size() > hi.size() + 1) hi.add(lo.poll());     // @move
    if (hi.size() > lo.size()) lo.add(hi.poll());
}
double median() {
    return lo.size() > hi.size() ? lo.peek() : (lo.peek() + (double) hi.peek()) / 2;   // @median
}`,
    python: `
import heapq
lo, hi = [], []          # lo stores negatives (a max-heap); hi is a min-heap
def add(x):
    if not lo or x <= -lo[0]: heapq.heappush(lo, -x)       # @lo
    else: heapq.heappush(hi, x)                            # @hi
    if len(lo) > len(hi) + 1: heapq.heappush(hi, -heapq.heappop(lo))   # @move
    if len(hi) > len(lo): heapq.heappush(lo, -heapq.heappop(hi))
def median():
    return -lo[0] if len(lo) > len(hi) else (-lo[0] + hi[0]) / 2   # @median`,
    js: `
const lo = new Heap((x, y) => y - x);   // max-heap
const hi = new Heap((x, y) => x - y);   // min-heap
function add(x) {
    if (!lo.size || x <= lo.peek()) lo.push(x);           // @lo
    else hi.push(x);                                      // @hi
    if (lo.size > hi.size + 1) hi.push(lo.pop());         // @move
    if (hi.size > lo.size) lo.push(hi.pop());
}
const median = () => (lo.size > hi.size ? lo.peek() : (lo.peek() + hi.peek()) / 2);   // @median`,
    c: `
void add(int x) {   /* lo: max-heap, hi: min-heap (arrays with push/pop) */
    if (nlo == 0 || x <= lo[0]) push_max(lo, &nlo, x);   // @lo
    else push_min(hi, &nhi, x);                          // @hi
    if (nlo > nhi + 1) push_min(hi, &nhi, pop_max(lo, &nlo));   // @move
    if (nhi > nlo) push_max(lo, &nlo, pop_min(hi, &nhi));
}
double median(void) {
    return nlo > nhi ? lo[0] : (lo[0] + (double)hi[0]) / 2;   // @median
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 10 })
      const lo = new HeapView(t, { id: 'lo', kind: 'max', label: 'lo: smaller half (max-heap)', noArray: true })
      const hi = new HeapView(t, { id: 'hi', kind: 'min', label: 'hi: larger half (min-heap)', noArray: true })
      const meds: string[] = []
      const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1))
      for (const x of vals) {
        lo.clear()
        hi.clear()
        if (!lo.size || x <= lo.key(0)) {
          const prev = lo.size ? lo.key(0) : null
          const j = pushQuiet(lo, x)
          lo.role(j, 'new')
          t.step('lo', prev === null ? `${x} is the first value: it starts the smaller half.` : `${x} ≤ the left top ${prev}: it joins the smaller half.`, { sizes: `${lo.size} | ${hi.size}` })
        } else {
          const j = pushQuiet(hi, x)
          hi.role(j, 'new')
          t.step('hi', `${x} > the left top ${lo.key(0)}: it joins the larger half.`, { sizes: `${lo.size} | ${hi.size}` })
        }
        if (lo.size > hi.size + 1) {
          const [v] = lo.popQuiet()
          const j = pushQuiet(hi, v)
          lo.clear()
          hi.clear().role(j, 'swap')
          t.step('move', `The left half is 2 bigger: its top ${v} moves across to the right.`, { sizes: `${lo.size} | ${hi.size}` })
        } else if (hi.size > lo.size) {
          const [v] = hi.popQuiet()
          const j = pushQuiet(lo, v)
          hi.clear()
          lo.clear().role(j, 'swap')
          t.step('move', `The right half is bigger: its top ${v} moves across to the left.`, { sizes: `${lo.size} | ${hi.size}` })
        }
        lo.clear().role(0, 'found')
        hi.clear()
        let m: number
        if (lo.size > hi.size) m = lo.key(0)
        else {
          hi.role(0, 'found')
          m = (lo.key(0) + hi.key(0)) / 2
        }
        meds.push(fmt(m))
        t.step('median', lo.size > hi.size ? `${lo.size + hi.size} values (odd): the median is the left top, ${lo.key(0)}.` : `${lo.size + hi.size} values (even): the median is (${lo.key(0)} + ${hi.key(0)}) / 2 = ${fmt(m)}.`, { medians: meds.join(' ') })
      }
    }),
}

/* ───────────── 8. Meeting rooms ───────────── */

function intervalsDefault(t: Tracer, list: [number, number][]) {
  return t.array('m', list.map(([s, e]) => `${s}–${e}`), { label: 'meetings, sorted by start' })
}

export const heapRooms: Algorithm = {
  id: 'heap-rooms',
  title: 'Meeting rooms: a min-heap of the times rooms become free',
  blurb: 'Sort meetings by start. Keep a min-heap of end times, one per room in use. Before a meeting starts, free every room whose meeting has ended; then it takes a room. The largest heap size is the number of rooms needed.',
  legend: { removed: 'room freed', new: 'room taken' },
  inputs: [{ name: 'meetings', label: 'Meetings (start-end)', type: 'string', default: '0-30 5-10 15-20 10-25 25-35 31-40' }],
  random: () => ({
    meetings: Array.from({ length: rint(4, 7) }, () => {
      const s = rint(0, 40)
      return `${s}-${s + rint(3, 15)}`
    }).join(' '),
  }),
  code: {
    pseudo: `
function minRooms(meetings)
  sort meetings by start                          // @sort
  ends ← empty min-heap; best ← 0
  for (s, e) in meetings
    while ends not empty and ends.top ≤ s: ends.pop()   // @free
    ends.push(e); best ← max(best, size(ends))    // @new
  return best                                     // @done`,
    cpp: `
int minRooms(vector<pair<int, int>> m) {
    sort(m.begin(), m.end());                                  // @sort
    priority_queue<int, vector<int>, greater<int>> ends;
    int best = 0;
    for (auto [s, e] : m) {
        while (!ends.empty() && ends.top() <= s) ends.pop();   // @free
        ends.push(e); best = max(best, (int)ends.size());      // @new
    }
    return best;                                               // @done
}`,
    java: `
static int minRooms(int[][] m) {
    Arrays.sort(m, (x, y) -> x[0] - y[0]);                     // @sort
    PriorityQueue<Integer> ends = new PriorityQueue<>();
    int best = 0;
    for (int[] x : m) {
        while (!ends.isEmpty() && ends.peek() <= x[0]) ends.poll();   // @free
        ends.add(x[1]); best = Math.max(best, ends.size());          // @new
    }
    return best;                                               // @done
}`,
    python: `
import heapq
def min_rooms(m):
    m.sort()                                       # @sort
    ends, best = [], 0
    for s, e in m:
        while ends and ends[0] <= s:
            heapq.heappop(ends)                    # @free
        heapq.heappush(ends, e); best = max(best, len(ends))   # @new
    return best                                    # @done`,
    js: `
function minRooms(m) {
    m.sort((x, y) => x[0] - y[0]);                             // @sort
    const ends = new MinHeap();
    let best = 0;
    for (const [s, e] of m) {
        while (ends.size && ends.peek() <= s) ends.pop();      // @free
        ends.push(e); best = Math.max(best, ends.size);        // @new
    }
    return best;                                               // @done
}`,
    c: `
int min_rooms(struct M *m, int n) {
    qsort(m, n, sizeof *m, by_start);                          // @sort
    int ends[MAXN], k = 0, best = 0;
    for (int i = 0; i < n; i++) {
        while (k > 0 && ends[0] <= m[i].s) pop(ends, &k);      // @free
        push(ends, &k, m[i].e); if (k > best) best = k;        // @new
    }
    return best;                                               // @done
}`,
  },
  run: ({ meetings }) =>
    traced((t) => {
      const list = pairsOf(meetings, 'meetings')
      for (const [s, e] of list) if (!(s < e) || s < 0 || e > 999) throw new Error('Each meeting needs 0 ≤ start < end ≤ 999.')
      list.sort((x, y) => x[0] - y[0] || x[1] - y[1])
      const M = intervalsDefault(t, list)
      const H = new HeapView(t, { label: 'end times of rooms in use', noArray: true })
      let best = 0
      t.step('sort', `Sorted by start: ${list.map(([s, e]) => `${s}–${e}`).join(', ')}.`, { rooms: 0 })
      list.forEach(([s, e], k) => {
        M.ptr('now', k)
        while (H.size && H.key(0) <= s) {
          H.clear().role(0, 'removed')
          t.step('free', `A room's meeting ends at ${H.key(0)} ≤ ${s}: that room is free again.`, { rooms: best })
          H.popQuiet()
        }
        const j = pushQuiet(H, e)
        const grew = H.size > best
        best = Math.max(best, H.size)
        H.clear().role(j, 'new')
        t.step('new', `Meeting ${s}–${e} takes a room until ${e}. Rooms in use: ${H.size}${grew ? ' (the most so far)' : ''}.`, { rooms: best })
      })
      H.clear()
      M.ptr('now', null)
      t.step('done', `${best} room${best === 1 ? '' : 's'} needed: the largest number of meetings in progress at once. O(n log n) for the sort plus the heap.`, { rooms: best })
    }),
}

/* ───────────── 9. Shortest job first ───────────── */

export const heapSjf: Algorithm = {
  id: 'heap-sjf',
  title: 'A single CPU: always run the shortest waiting task',
  blurb: 'Tasks arrive over time. Whenever the CPU is free, every task that has arrived joins a min-heap keyed by (duration, index); the CPU runs the top. If nothing is waiting, time jumps to the next arrival.',
  legend: { new: 'arrived', found: 'runs now' },
  inputs: [{ name: 'tasks', label: 'Tasks (arrival-duration)', type: 'string', default: '1-2 2-4 3-2 4-1' }],
  random: () => ({ tasks: Array.from({ length: rint(4, 6) }, () => `${rint(0, 8)}-${rint(1, 5)}`).join(' ') }),
  code: {
    pseudo: `
function order(tasks)
  sort task indices by arrival; time ← 0; i ← 0
  heap ← min-heap of (duration, index)
  while some task is left
    while i < n and arrival[i] ≤ time: heap.push(task i); i++   // @arrive
    if heap empty: time ← arrival of the next task              // @idle
    else (d, j) ← heap.pop(); run j; time ← time + d             // @run
  // the order in which tasks ran                               // @done`,
    cpp: `
vector<int> getOrder(vector<array<long long, 3>> t) {   // arrival, duration, index
    sort(t.begin(), t.end());
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    vector<int> out; long long time = 0; size_t i = 0;
    while (out.size() < t.size()) {
        while (i < t.size() && t[i][0] <= time) { pq.push({t[i][1], t[i][2]}); i++; }   // @arrive
        if (pq.empty()) { time = t[i][0]; continue; }                                    // @idle
        auto [d, j] = pq.top(); pq.pop(); out.push_back(j); time += d;                   // @run
    }
    return out;                                                                          // @done
}`,
    java: `
static List<Integer> getOrder(long[][] t) {   // arrival, duration, index
    Arrays.sort(t, (x, y) -> Long.compare(x[0], y[0]));
    PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> x[0] != y[0] ? Long.compare(x[0], y[0]) : Long.compare(x[1], y[1]));
    List<Integer> out = new ArrayList<>(); long time = 0; int i = 0;
    while (out.size() < t.length) {
        while (i < t.length && t[i][0] <= time) { pq.add(new long[]{t[i][1], t[i][2]}); i++; }   // @arrive
        if (pq.isEmpty()) { time = t[i][0]; continue; }                                         // @idle
        long[] e = pq.poll(); out.add((int) e[1]); time += e[0];                                // @run
    }
    return out;                                                                                 // @done
}`,
    python: `
import heapq
def get_order(tasks):
    t = sorted((a, d, j) for j, (a, d) in enumerate(tasks))
    pq, out, time, i = [], [], 0, 0
    while len(out) < len(t):
        while i < len(t) and t[i][0] <= time:
            heapq.heappush(pq, (t[i][1], t[i][2])); i += 1     # @arrive
        if not pq: time = t[i][0]; continue                    # @idle
        d, j = heapq.heappop(pq); out.append(j); time += d     # @run
    return out                                                 # @done`,
    js: `
function getOrder(tasks) {
    const t = tasks.map(([a, d], j) => [a, d, j]).sort((x, y) => x[0] - y[0]);
    const pq = new Heap((x, y) => x[0] - y[0] || x[1] - y[1]);
    const out = []; let time = 0, i = 0;
    while (out.length < t.length) {
        while (i < t.length && t[i][0] <= time) { pq.push([t[i][1], t[i][2]]); i++; }   // @arrive
        if (!pq.size) { time = t[i][0]; continue; }                                    // @idle
        const [d, j] = pq.pop(); out.push(j); time += d;                               // @run
    }
    return out;                                                                        // @done
}`,
    c: `
/* tasks sorted by arrival; heap of (duration, index) */
while (done < n) {
    while (i < n && t[i].a <= now) { push(h, &m, t[i].d, t[i].j); i++; }   // @arrive
    if (m == 0) { now = t[i].a; continue; }                                // @idle
    struct E e = pop(h, &m); out[done++] = e.j; now += e.d;                // @run
}
/* out: the order the tasks ran */                                        // @done`,
  },
  run: ({ tasks }) =>
    traced((t) => {
      const list = pairsOf(tasks, 'tasks')
      for (const [a, d] of list) if (a < 0 || a > 99 || d < 1 || d > 50) throw new Error('Arrivals must be 0–99 and durations 1–50.')
      const order = list.map(([a, d], j) => ({ a, d, j })).sort((x, y) => x.a - y.a || x.j - y.j)
      const T = t.array('tasks', list.map(([a, d], j) => `T${j}: ${a}+${d}`), { label: 'tasks (arrival + duration)' })
      const O = t.array('out', [], { label: 'run order' })
      const H = new HeapView(t, { label: 'waiting, shortest first', noArray: true })
      let time = 0
      let i = 0
      let done = 0
      while (done < list.length) {
        const arrived: string[] = []
        let last = -1
        while (i < order.length && order[i].a <= time) {
          last = pushQuiet(H, order[i].d * 100 + order[i].j, `T${order[i].j}·${order[i].d}`)
          arrived.push(`T${order[i].j}`)
          i++
        }
        if (arrived.length) {
          H.clear().role(last, 'new')
          t.step('arrive', `Time ${time}: ${arrived.join(', ')} ${arrived.length === 1 ? 'has' : 'have'} arrived and wait${arrived.length === 1 ? 's' : ''} in the heap.`, { time })
        }
        if (!H.size) {
          time = order[i].a
          H.clear()
          t.step('idle', `Nothing is waiting: the CPU idles until the next arrival at time ${time}.`, { time })
          continue
        }
        H.clear().role(0, 'found')
        const key = H.key(0)
        const j = key % 100
        const d = Math.floor(key / 100)
        const tie = H.keys.some((q, w) => w > 0 && Math.floor(q / 100) === d)
        T.ptr('run', j)
        t.step('run', `The shortest waiting task is T${j} (duration ${d}${tie ? '; a tie goes to the smaller index' : ''}): it runs from ${time} to ${time + d}.`, { time })
        H.popQuiet()
        O.push(`T${j}`)
        time += d
        done++
      }
      H.clear()
      T.ptr('run', null)
      t.step('done', `Run order: ${O.values().join(', ')}, finishing at time ${time}. Each task enters and leaves the heap once: O(n log n).`, { time })
    }),
}

/* ───────────── 10. Connect ropes (greedy merging) ───────────── */

export const heapRopes: Algorithm = {
  id: 'heap-ropes',
  title: 'Connect ropes cheaply: always join the two shortest',
  blurb: 'Joining two ropes costs their total length, and a rope joined early is paid for again in every later join. So join the two shortest first: pop two, push their sum. The same greedy builds Huffman codes.',
  legend: { new: 'joined rope', found: 'the two shortest' },
  inputs: [ARR('4 3 2 6', 10, 'a', 'Rope lengths')],
  random: () => ({ a: text(randomNums(rint(4, 7), 1, 20)) }),
  code: {
    pseudo: `
function connect(ropes)
  heap ← min-heap of all lengths; cost ← 0
  while size(heap) > 1
    x ← heap.pop(); y ← heap.pop()            // @pop
    cost ← cost + x + y; heap.push(x + y)     // @merge
  return cost                                 // @done`,
    cpp: `
long long connect(const vector<int>& ropes) {
    priority_queue<long long, vector<long long>, greater<long long>> pq(ropes.begin(), ropes.end());
    long long cost = 0;
    while (pq.size() > 1) {
        long long x = pq.top(); pq.pop(); long long y = pq.top(); pq.pop();   // @pop
        cost += x + y; pq.push(x + y);                                       // @merge
    }
    return cost;                                                             // @done
}`,
    java: `
static long connect(int[] ropes) {
    PriorityQueue<Long> pq = new PriorityQueue<>();
    for (int r : ropes) pq.add((long) r);
    long cost = 0;
    while (pq.size() > 1) {
        long x = pq.poll(), y = pq.poll();      // @pop
        cost += x + y; pq.add(x + y);           // @merge
    }
    return cost;                                // @done
}`,
    python: `
import heapq
def connect(ropes):
    pq = list(ropes); heapq.heapify(pq)
    cost = 0
    while len(pq) > 1:
        x = heapq.heappop(pq); y = heapq.heappop(pq)   # @pop
        cost += x + y; heapq.heappush(pq, x + y)       # @merge
    return cost                                        # @done`,
    js: `
function connect(ropes) {
    const pq = new MinHeap(ropes);
    let cost = 0;
    while (pq.size > 1) {
        const x = pq.pop(), y = pq.pop();       // @pop
        cost += x + y; pq.push(x + y);          // @merge
    }
    return cost;                                // @done
}`,
    c: `
long long connect(long long *h, int n) {   /* h: built into a min-heap */
    long long cost = 0;
    while (n > 1) {
        long long x = pop(h, &n), y = pop(h, &n);   // @pop
        cost += x + y; push(h, &n, x + y);          // @merge
    }
    return cost;                                    // @done
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 10, min: 2, lo: 1, what: 'lengths' })
      const H = new HeapView(t, { label: 'rope lengths (min-heap)' })
      for (const v of vals) pushQuiet(H, v)
      let cost = 0
      while (H.size > 1) {
        const [x] = H.popQuiet()
        const [y] = H.popQuiet()
        H.clear()
        t.step('pop', `The two shortest ropes are ${x} and ${y}. Take both out.`, { cost })
        cost += x + y
        const j = pushQuiet(H, x + y)
        H.clear().role(j, 'new')
        litPath(H, j)
        t.step('merge', `Join them into one rope of ${x + y}, paying ${x + y}. Total so far: ${cost}.`, { cost })
      }
      H.clear().role(0, 'found')
      t.step('done', `One rope of length ${H.key(0)}, total cost ${cost}. The shortest ropes sit deepest in the merge tree and are paid for most often, which is exactly what greedy wants.`, { cost })
    }),
}

export const algorithms2: Algorithm[] = [heapPqOps, heapWindowMax, heapTopK, heapTopKFreq, heapKMerge, heapPairs, heapMedian, heapRooms, heapSjf, heapRopes]
