import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/*
 * Greedy, part 2: reach problems, heaps (Huffman), scans, and where greedy fails.
 */

const nums = (v: unknown) => (v as number[]).map((x) => Math.trunc(Number(x)))
const need = (ok: boolean, msg: string) => {
  if (!ok) throw new Error(msg)
}

/* ───────────────────────── 1. Jump game: keep the farthest reach ───────────────────────── */

export const grJump: Algorithm = {
  id: 'gr-jump',
  title: 'Jump game: carry the farthest reach',
  blurb: 'a[i] is the longest jump from square i. Walk left to right and remember the farthest square you can reach.',
  legend: { window: 'reachable', active: 'standing here', found: 'reach grew', removed: 'cannot be reached' },
  inputs: [{ name: 'arr', label: 'Jump lengths', type: 'array', default: '2 3 1 0 2 0 1', maxLen: 12, min: 0, max: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 10), 0, 3)) }),
  code: {
    pseudo: `
function canReachEnd(a)
  reach ← 0                                  // @init
  for i ← 0 to n − 1
    if i > reach: return false               // @stuck
    reach ← max(reach, i + a[i])             // @extend
  return true                                // @done`,
    cpp: `
bool canReachEnd(const vector<int>& a) {
    long long reach = 0;                             // @init
    for (size_t i = 0; i < a.size(); i++) {
        if ((long long)i > reach) return false;      // @stuck
        reach = max(reach, (long long)i + a[i]);     // @extend
    }
    return true;                                     // @done
}`,
    java: `
static boolean canReachEnd(int[] a) {
    long reach = 0;                                  // @init
    for (int i = 0; i < a.length; i++) {
        if (i > reach) return false;                 // @stuck
        reach = Math.max(reach, (long) i + a[i]);    // @extend
    }
    return true;                                     // @done
}`,
    python: `
def can_reach_end(a):
    reach = 0                            # @init
    for i, x in enumerate(a):
        if i > reach: return False       # @stuck
        reach = max(reach, i + x)        # @extend
    return True                          # @done`,
    js: `
function canReachEnd(a) {
  let reach = 0;                                     // @init
  for (let i = 0; i < a.length; i++) {
    if (i > reach) return false;                     // @stuck
    reach = Math.max(reach, i + a[i]);               // @extend
  }
  return true;                                       // @done
}`,
    c: `
int can_reach_end(const int *a, int n) {
    long long reach = 0;                             // @init
    for (int i = 0; i < n; i++) {
        if (i > reach) return 0;                     // @stuck
        if (i + a[i] > reach) reach = i + a[i];      // @extend
    }
    return 1;                                        // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr)
      need(a.length >= 1 && a.length <= 12, 'Give 1 to 12 squares.')
      need(a.every((x) => x >= 0), 'Jump lengths cannot be negative.')
      const A = t.array('a', a, { label: 'jump length from each square' })
      const n = a.length
      let reach = 0
      const paint = (i: number) => {
        A.clear()
        A.range([{ from: 0, to: Math.min(reach, n - 1), role: 'window', label: 'reachable' }])
        A.role(i, 'active')
      }
      A.range([{ from: 0, to: 0, role: 'window', label: 'reachable' }])
      t.step('init', 'We stand on square 0, so square 0 is reachable. reach = 0.', { i: 0, reach })
      for (let i = 0; i < n; i++) {
        if (i > reach) {
          A.clear()
          A.range([{ from: 0, to: reach, role: 'window', label: 'reachable' }])
          for (let j = i; j < n; j++) A.role(j, 'removed')
          A.ptr('i', i)
          t.step('stuck', `Square ${i} is past reach ${reach}. Nothing before it jumps this far, so the end is out of reach.`, { i, reach })
          return
        }
        const old = reach
        reach = Math.max(reach, i + a[i])
        paint(i)
        A.ptr('i', i)
        if (reach > old) A.role(Math.min(reach, n - 1), 'found')
        t.step('extend', reach > old ? `From square ${i} we can jump to ${i + a[i]}. reach grows from ${old} to ${reach}.` : `From square ${i} we reach only ${i + a[i]}, not past ${reach}. reach stays.`, { i, reach })
        if (reach >= n - 1) break
      }
      A.ptr('i', null)
      t.step('done', `reach = ${reach} ≥ ${n - 1}, the last square. Every square up to reach is reachable, so we can finish.`, { reach })
    }),
}

/* ───────────────────────── 2. Fewest jumps: levels like BFS ───────────────────────── */

export const grJumpMin: Algorithm = {
  id: 'gr-jump-min',
  title: 'Fewest jumps: one window per jump',
  blurb: 'Squares reachable with k jumps form a window. The next window ends at the farthest jump from inside this one.',
  legend: { window: 'reachable with this many jumps', active: 'scanning', found: 'farthest so far' },
  inputs: [{ name: 'arr', label: 'Jump lengths (all ≥ 1)', type: 'array', default: '2 3 1 1 4 2 1 3 1', maxLen: 12, min: 1, max: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 11), 1, 3)) }),
  code: {
    pseudo: `
function fewestJumps(a)
  jumps ← 0; end ← 0; far ← 0                 // @init
  for i ← 0 to n − 2
    far ← max(far, i + a[i])                  // @scan
    if i = end                                // window used up
      jumps ← jumps + 1; end ← far            // @jump
  return jumps                                // @done`,
    cpp: `
int fewestJumps(const vector<int>& a) {
    int jumps = 0; long long end = 0, far = 0;       // @init
    for (size_t i = 0; i + 1 < a.size(); i++) {
        far = max(far, (long long)i + a[i]);         // @scan
        if ((long long)i == end) {
            jumps++; end = far;                      // @jump
        }
    }
    return jumps;                                    // @done
}`,
    java: `
static int fewestJumps(int[] a) {
    int jumps = 0; long end = 0, far = 0;            // @init
    for (int i = 0; i + 1 < a.length; i++) {
        far = Math.max(far, (long) i + a[i]);        // @scan
        if (i == end) {
            jumps++; end = far;                      // @jump
        }
    }
    return jumps;                                    // @done
}`,
    python: `
def fewest_jumps(a):
    jumps = end = far = 0                # @init
    for i in range(len(a) - 1):
        far = max(far, i + a[i])         # @scan
        if i == end:
            jumps += 1; end = far        # @jump
    return jumps                         # @done`,
    js: `
function fewestJumps(a) {
  let jumps = 0, end = 0, far = 0;                   // @init
  for (let i = 0; i + 1 < a.length; i++) {
    far = Math.max(far, i + a[i]);                   // @scan
    if (i === end) {
      jumps++; end = far;                            // @jump
    }
  }
  return jumps;                                      // @done
}`,
    c: `
int fewest_jumps(const int *a, int n) {
    int jumps = 0; long long end = 0, far = 0;       // @init
    for (int i = 0; i + 1 < n; i++) {
        if (i + a[i] > far) far = i + a[i];          // @scan
        if (i == end) {
            jumps++; end = far;                      // @jump
        }
    }
    return jumps;                                    // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = nums(arr)
      need(a.length >= 1 && a.length <= 12, 'Give 1 to 12 squares.')
      need(a.every((x) => x >= 1), 'Every jump length must be at least 1, so the end is always reachable.')
      const n = a.length
      const A = t.array('a', a, { label: 'jump length from each square' })
      let jumps = 0
      let start = 0
      let end = 0
      let far = 0
      A.range([{ from: 0, to: 0, role: 'window', label: '0 jumps' }])
      t.step('init', 'With 0 jumps we can only be on square 0.', { jumps, end, far })
      for (let i = 0; i + 1 < n; i++) {
        far = Math.max(far, i + a[i])
        A.clear()
        A.range([{ from: start, to: Math.min(end, n - 1), role: 'window', label: `${jumps} jump${jumps === 1 ? '' : 's'}` }])
        A.role(i, 'active')
        A.role(Math.min(far, n - 1), 'found')
        A.ptr('i', i)
        t.step('scan', `From square ${i} we could land on ${i + a[i]}. Farthest from this window: ${far}.`, { jumps, end, far })
        if (i === end) {
          jumps++
          start = end + 1
          end = far
          A.clear()
          A.range([{ from: start, to: Math.min(end, n - 1), role: 'window', label: `${jumps} jump${jumps === 1 ? '' : 's'}` }])
          t.step('jump', `This window is used up. One more jump reaches squares ${start} to ${Math.min(end, n - 1)}.`, { jumps, end, far })
          if (end >= n - 1) break
        }
      }
      A.clear().ptr('i', null)
      A.role(n - 1, 'found')
      t.step('done', `The last square is in window ${jumps}, so ${jumps} jump${jumps === 1 ? '' : 's'} is the fewest. A square in window k cannot be reached with fewer than k jumps.`, { jumps, end, far })
    }),
}

/* ───────────────────────── 3. Gas station ───────────────────────── */

export const grGas: Algorithm = {
  id: 'gr-gas',
  title: 'Gas station: restart after the tank goes negative',
  blurb: 'Drive round the circle. If the tank goes below zero, no station from the current start up to here can be the start.',
  legend: { window: 'tried from the current start', active: 'at this station', removed: 'cannot be a start', found: 'answer' },
  inputs: [
    { name: 'gas', label: 'Fuel at each station', type: 'array', default: '1 2 3 4 5', maxLen: 10, min: 0, max: 20 },
    { name: 'cost', label: 'Fuel to reach the next one', type: 'array', default: '3 4 5 1 2', maxLen: 10, min: 0, max: 20 },
  ],
  random: () => {
    const n = rint(4, 8)
    return { gas: list(rarr(n, 0, 8)), cost: list(rarr(n, 0, 8)) }
  },
  code: {
    pseudo: `
function startStation(gas, cost)
  total ← 0; tank ← 0; start ← 0          // @init
  for i ← 0 to n − 1
    d ← gas[i] − cost[i]
    total ← total + d; tank ← tank + d    // @drive
    if tank < 0
      start ← i + 1; tank ← 0             // @reset
  if total < 0: return −1                 // @fail
  return start                            // @done`,
    cpp: `
int startStation(const vector<int>& gas, const vector<int>& cost) {
    long long total = 0, tank = 0; int start = 0;    // @init
    for (size_t i = 0; i < gas.size(); i++) {
        long long d = gas[i] - cost[i];
        total += d; tank += d;                       // @drive
        if (tank < 0) {
            start = i + 1; tank = 0;                 // @reset
        }
    }
    if (total < 0) return -1;                        // @fail
    return start;                                    // @done
}`,
    java: `
static int startStation(int[] gas, int[] cost) {
    long total = 0, tank = 0; int start = 0;         // @init
    for (int i = 0; i < gas.length; i++) {
        long d = gas[i] - cost[i];
        total += d; tank += d;                       // @drive
        if (tank < 0) {
            start = i + 1; tank = 0;                 // @reset
        }
    }
    if (total < 0) return -1;                        // @fail
    return start;                                    // @done
}`,
    python: `
def start_station(gas, cost):
    total = tank = start = 0             # @init
    for i in range(len(gas)):
        d = gas[i] - cost[i]
        total += d; tank += d            # @drive
        if tank < 0:
            start = i + 1; tank = 0      # @reset
    if total < 0: return -1              # @fail
    return start                         # @done`,
    js: `
function startStation(gas, cost) {
  let total = 0, tank = 0, start = 0;                // @init
  for (let i = 0; i < gas.length; i++) {
    const d = gas[i] - cost[i];
    total += d; tank += d;                           // @drive
    if (tank < 0) {
      start = i + 1; tank = 0;                       // @reset
    }
  }
  if (total < 0) return -1;                          // @fail
  return start;                                      // @done
}`,
    c: `
int start_station(const int *gas, const int *cost, int n) {
    long long total = 0, tank = 0; int start = 0;    // @init
    for (int i = 0; i < n; i++) {
        long long d = gas[i] - cost[i];
        total += d; tank += d;                       // @drive
        if (tank < 0) {
            start = i + 1; tank = 0;                 // @reset
        }
    }
    if (total < 0) return -1;                        // @fail
    return start;                                    // @done
}`,
  },
  run: ({ gas, cost }) =>
    trace((t) => {
      const g = nums(gas)
      const c = nums(cost)
      need(g.length === c.length, 'Give one cost per station.')
      need(g.length >= 1 && g.length <= 10, 'Give 1 to 10 stations.')
      const n = g.length
      const D = t.array('d', g.map((x, i) => x - c[i]), { label: 'gas − cost at each station' })
      let total = 0
      let tank = 0
      let start = 0
      t.step('init', 'Each box is the fuel we gain (or lose) at that station and on the road after it. Start trying from station 0.', { start, tank, total })
      for (let i = 0; i < n; i++) {
        const d = g[i] - c[i]
        total += d
        tank += d
        D.clear()
        for (let j = 0; j < start; j++) D.role(j, 'removed')
        D.range([{ from: start, to: i, role: 'window', label: `from ${start}` }])
        D.role(i, 'active')
        D.ptr('i', i)
        t.step('drive', `At station ${i} the tank changes by ${d}, to ${tank}.`, { start, tank, total })
        if (tank < 0) {
          for (let j = start; j <= i; j++) D.role(j, 'removed')
          D.range([])
          const was = start
          start = i + 1
          tank = 0
          t.step('reset', `The tank is below zero. Starting anywhere from ${was} to ${i} would arrive here with even less, so try ${start} next.`, { start, tank, total })
        }
      }
      D.clear().ptr('i', null)
      if (total < 0) {
        for (let j = 0; j < n; j++) D.role(j, 'removed')
        t.step('fail', `Total fuel minus total cost is ${total} < 0. No start can work.`, { start: -1, tank, total })
        return
      }
      D.role(start, 'found')
      t.step('done', `Total is ${total} ≥ 0, so the circle can be finished. Station ${start} is the only start left, so it works.`, { start, tank, total })
    }),
}

/* ───────────────────────── 4. Huffman coding ───────────────────────── */

export const grHuffman: Algorithm = {
  id: 'gr-huffman',
  title: 'Huffman coding: merge the two rarest',
  blurb: 'Keep every tree in a min-heap by weight. Take out the two lightest, join them, put the result back.',
  legend: { active: 'two lightest, being joined', new: 'new parent', done: 'finished tree' },
  inputs: [
    { name: 'chars', label: 'Letters', type: 'string', default: 'ABCDEF' },
    { name: 'freq', label: 'Frequencies', type: 'array', default: '45 13 12 16 9 5', maxLen: 8, min: 1, max: 99 },
  ],
  random: () => {
    const n = rint(4, 7)
    return { chars: 'ABCDEFGH'.slice(0, n), freq: list(rarr(n, 1, 40)) }
  },
  code: {
    pseudo: `
function huffman(freq)
  heap ← one leaf per letter, keyed by frequency   // @init
  cost ← 0
  while heap has more than one tree
    x ← popMin(); y ← popMin()                    // @pop
    z ← node(x, y) with weight x.w + y.w
    cost ← cost + z.w; push z                     // @merge
  return heap's only tree, cost                   // @done`,
    cpp: `
long long huffmanCost(const vector<long long>& freq) {
    priority_queue<long long, vector<long long>, greater<>> pq(freq.begin(), freq.end());  // @init
    long long cost = 0;
    while (pq.size() > 1) {
        long long x = pq.top(); pq.pop();
        long long y = pq.top(); pq.pop();            // @pop
        cost += x + y; pq.push(x + y);               // @merge
    }
    return cost;                                     // @done
}`,
    java: `
static long huffmanCost(long[] freq) {
    PriorityQueue<Long> pq = new PriorityQueue<>();
    for (long f : freq) pq.add(f);                   // @init
    long cost = 0;
    while (pq.size() > 1) {
        long x = pq.poll(), y = pq.poll();           // @pop
        cost += x + y; pq.add(x + y);                // @merge
    }
    return cost;                                     // @done
}`,
    python: `
import heapq
def huffman_cost(freq):
    pq = list(freq); heapq.heapify(pq)   # @init
    cost = 0
    while len(pq) > 1:
        x = heapq.heappop(pq); y = heapq.heappop(pq)   # @pop
        cost += x + y; heapq.heappush(pq, x + y)       # @merge
    return cost                          # @done`,
    js: `
// MinHeap: any binary heap with push / pop / size
function huffmanCost(freq) {
  const pq = new MinHeap();
  for (const f of freq) pq.push(f);                  // @init
  let cost = 0;
  while (pq.size() > 1) {
    const x = pq.pop(), y = pq.pop();                // @pop
    cost += x + y; pq.push(x + y);                   // @merge
  }
  return cost;                                       // @done
}`,
    c: `
/* h[] is a binary min-heap of size *n; push and pop keep the heap order */
long long huffman_cost(long long *h, int n) {
    build_heap(h, n);                                // @init
    long long cost = 0;
    while (n > 1) {
        long long x = pop(h, &n), y = pop(h, &n);    // @pop
        cost += x + y; push(h, &n, x + y);           // @merge
    }
    return cost;                                     // @done
}`,
  },
  run: ({ chars, freq }) =>
    trace((t) => {
      const f = nums(freq)
      const cs = String(chars).replace(/\s+/g, '')
      need(f.length >= 2 && f.length <= 8, 'Give 2 to 8 frequencies.')
      need(cs.length === f.length, 'Give one letter per frequency.')
      need(f.every((x) => x >= 1), 'Frequencies must be positive.')
      const T = t.tree('forest', { label: 'the forest (each tree shows its weight)' })
      type Item = { id: string; w: number; name: string }
      let pool: Item[] = f.map((w, k) => {
        const id = T.node(`${cs[k]}:${w}`)
        T.addRoot(id)
        return { id, w, name: cs[k] }
      })
      const heap = t.queue('heap', 'min-heap, lightest first')
      const show = () => {
        pool.sort((a, b) => a.w - b.w)
        heap.items = []
        for (const p of pool) heap.push(p.w)
        heap.clear()
      }
      show()
      let cost = 0
      t.step('init', 'Every letter starts as a tree of one leaf, weighed by how often it appears.', { trees: pool.length, cost })
      while (pool.length > 1) {
        const [x, y] = [pool[0], pool[1]]
        T.clear().role(x.id, 'active').role(y.id, 'active')
        heap.role(0, 'active').role(1, 'active')
        t.step('pop', `The two lightest trees weigh ${x.w} and ${y.w}. Rare letters go deepest, so join these two.`, { trees: pool.length, cost })
        const z = T.node(x.w + y.w)
        T.removeRoot(x.id).removeRoot(y.id)
        T.setChild(z, 0, x.id, '0').setChild(z, 1, y.id, '1')
        T.roots = [...pool.slice(2).map((p) => p.id), z]
        cost += x.w + y.w
        pool = [...pool.slice(2), { id: z, w: x.w + y.w, name: x.name + y.name }]
        show()
        T.clear().role(z, 'new')
        t.step('merge', `New parent weighs ${x.w} + ${y.w} = ${x.w + y.w}. Every letter under it gets one more bit, so the cost grows by ${x.w + y.w} to ${cost}.`, { trees: pool.length, cost })
      }
      T.clear().role(pool[0].id, 'done')
      t.step('done', `One tree is left. Read a code by walking down: left is 0, right is 1. Total bits = ${cost}, the least any prefix code can use.`, { trees: 1, cost })
    }),
}

/* ───────────────────────── 5. Fractional knapsack ───────────────────────── */

export const grFractional: Algorithm = {
  id: 'gr-fractional',
  title: 'Fractional knapsack: best value per kilo first',
  blurb: 'You may take part of an item. Sort by value per kilo and pour items in until the bag is full.',
  legend: { found: 'taken whole', write: 'taken in part', active: 'being poured', dim: 'left out' },
  inputs: [
    { name: 'w', label: 'Weights', type: 'array', default: '10 20 30', maxLen: 7, min: 1, max: 50 },
    { name: 'v', label: 'Values', type: 'array', default: '60 100 120', maxLen: 7, min: 1, max: 500 },
    { name: 'cap', label: 'Bag capacity', type: 'number', default: '50', min: 1, max: 200 },
  ],
  random: () => {
    const n = rint(3, 6)
    return { w: list(rarr(n, 2, 20)), v: list(rarr(n, 5, 90)), cap: String(rint(10, 40)) }
  },
  code: {
    pseudo: `
function bestValue(items, cap)
  sort items by value / weight, largest first   // @sort
  total ← 0
  for each (w, v) in items
    take ← min(w, cap)                          // @take
    total ← total + v · take / w; cap ← cap − take
    if cap = 0: break                           // @full
  return total                                  // @done`,
    cpp: `
double bestValue(vector<pair<double,double>> it, double cap) {   // (weight, value)
    sort(it.begin(), it.end(), [](auto& a, auto& b) { return a.second * b.first > b.second * a.first; });  // @sort
    double total = 0;
    for (auto [w, v] : it) {
        double take = min(w, cap);                   // @take
        total += v * take / w; cap -= take;
        if (cap == 0) break;                         // @full
    }
    return total;                                    // @done
}`,
    java: `
static double bestValue(double[][] it, double cap) {   // {weight, value}
    Arrays.sort(it, (a, b) -> Double.compare(b[1] * a[0], a[1] * b[0]));  // @sort
    double total = 0;
    for (double[] x : it) {
        double take = Math.min(x[0], cap);           // @take
        total += x[1] * take / x[0]; cap -= take;
        if (cap == 0) break;                         // @full
    }
    return total;                                    // @done
}`,
    python: `
def best_value(items, cap):              # [(weight, value)]
    items.sort(key=lambda x: x[1] / x[0], reverse=True)   # @sort
    total = 0
    for w, v in items:
        take = min(w, cap)               # @take
        total += v * take / w; cap -= take
        if cap == 0: break               # @full
    return total                         # @done`,
    js: `
function bestValue(items, cap) {                     // [[weight, value]]
  items.sort((a, b) => b[1] * a[0] - a[1] * b[0]);   // @sort
  let total = 0;
  for (const [w, v] of items) {
    const take = Math.min(w, cap);                   // @take
    total += v * take / w; cap -= take;
    if (cap === 0) break;                            // @full
  }
  return total;                                      // @done
}`,
    c: `
typedef struct { double w, v; } Item;
int byRatio(const void *a, const void *b) {
    const Item *x = a, *y = b; double l = y->v * x->w, r = x->v * y->w;
    return (l > r) - (l < r);
}
double best_value(Item *it, int n, double cap) {
    qsort(it, n, sizeof(Item), byRatio);             // @sort
    double total = 0;
    for (int k = 0; k < n; k++) {
        double take = it[k].w < cap ? it[k].w : cap; // @take
        total += it[k].v * take / it[k].w; cap -= take;
        if (cap == 0) break;                         // @full
    }
    return total;                                    // @done
}`,
  },
  run: ({ w, v, cap }) =>
    trace((t) => {
      const W = nums(w)
      const V = nums(v)
      let C = Math.trunc(Number(cap))
      need(W.length === V.length, 'Give one value per weight.')
      need(W.length >= 1 && W.length <= 7, 'Give 1 to 7 items.')
      need(W.every((x) => x >= 1) && C >= 1, 'Weights and capacity must be positive.')
      const items = W.map((x, k) => ({ w: x, v: V[k], r: V[k] / x })).sort((a, b) => b.r - a.r)
      const R = t.array('ratio', items.map((x) => Math.round(x.r * 100) / 100), { label: 'value per kilo, best first' })
      const IW = t.array('w', items.map((x) => x.w), { label: 'weight (kg)' })
      const bag = t.meter('bag', 'kilos in the bag', [{ label: 'capacity', value: C }])
      let total = 0
      const show = (x: number) => Math.round(x * 100) / 100
      t.step('sort', 'Sort by value per kilo. Every kilo of space should hold the most valuable kilo still available.', { cap: C, total: 0 })
      for (let k = 0; k < items.length; k++) {
        const it = items[k]
        const take = Math.min(it.w, C)
        R.role(k, 'active')
        IW.role(k, 'active')
        total += (it.v * take) / it.w
        C -= take
        bag.add(take)
        R.role(k, take === it.w ? 'found' : 'write')
        IW.role(k, take === it.w ? 'found' : 'write')
        t.step('take', take === it.w ? `Take all ${it.w} kg (${it.v} worth, ${show(it.r)} a kilo). ${C} kg of space left; total ${show(total)}.` : `Only ${take} kg fit, so take ${take} of ${it.w} kg: ${show((it.v * take) / it.w)} worth. The bag is full; total ${show(total)}.`, { cap: C, total: show(total) })
        if (C === 0) {
          for (let j = k + 1; j < items.length; j++) {
            R.role(j, 'dim')
            IW.role(j, 'dim')
          }
          t.step('full', 'The bag is full. Every item left is worth less per kilo than anything inside.', { cap: C, total: show(total) })
          break
        }
      }
      t.step('done', `Best value ${show(total)}. Swapping any kilo inside for a kilo outside could only lower it.`, { cap: C, total: show(total) })
    }),
}

/* ───────────────────────── 6. When greedy fails: coins ───────────────────────── */

export const grCoinsFail: Algorithm = {
  id: 'gr-coins-fail',
  title: 'When greedy fails: coins 1, 3 and 4',
  blurb: 'Greedy grabs the 4 and pays 4 + 1 + 1. A table of best answers for every smaller amount finds 3 + 3.',
  legend: { active: 'greedy pick', compare: 'tried', found: 'best for this amount', done: 'filled' },
  inputs: [
    { name: 'coins', label: 'Coins', type: 'array', default: '1 3 4', maxLen: 5, min: 1, max: 20 },
    { name: 'amount', label: 'Amount', type: 'number', default: '6', min: 1, max: 15 },
  ],
  random: () => ({ coins: '1 ' + list(rarr(2, 2, 7)), amount: String(rint(6, 12)) }),
  code: {
    pseudo: `
function greedyCount(coins, x)          // largest coin first
  count ← 0
  for c in coins, largest first
    while c ≤ x: x ← x − c; count ← count + 1   // @greedy
  return count
function bestCount(coins, x)            // every amount up to x
  best[0] ← 0                                   // @init
  for a ← 1 to x
    best[a] ← min over c ≤ a of best[a − c] + 1 // @try,fill
  return best[x]                                // @done`,
    cpp: `
int bestCount(const vector<int>& coins, int x) {
    const int INF = 1e9;
    vector<int> best(x + 1, INF); best[0] = 0;               // @init
    for (int a = 1; a <= x; a++)
        for (int c : coins)
            if (c <= a && best[a - c] + 1 < best[a])         // @try
                best[a] = best[a - c] + 1;                   // @fill
    return best[x] >= INF ? -1 : best[x];                    // @done
}
// greedy, for comparison: largest coin first        @greedy`,
    java: `
static int bestCount(int[] coins, int x) {
    final int INF = 1_000_000_000;
    int[] best = new int[x + 1]; Arrays.fill(best, INF); best[0] = 0;   // @init
    for (int a = 1; a <= x; a++)
        for (int c : coins)
            if (c <= a && best[a - c] + 1 < best[a])         // @try
                best[a] = best[a - c] + 1;                   // @fill
    return best[x] >= INF ? -1 : best[x];                    // @done
}
// greedy, for comparison: largest coin first        @greedy`,
    python: `
def best_count(coins, x):
    INF = float('inf')
    best = [0] + [INF] * x                          # @init
    for a in range(1, x + 1):
        for c in coins:
            if c <= a and best[a - c] + 1 < best[a]:   # @try
                best[a] = best[a - c] + 1              # @fill
    return -1 if best[x] == INF else best[x]           # @done
# greedy, for comparison: largest coin first        @greedy`,
    js: `
function bestCount(coins, x) {
  const best = new Array(x + 1).fill(Infinity); best[0] = 0;   // @init
  for (let a = 1; a <= x; a++)
    for (const c of coins)
      if (c <= a && best[a - c] + 1 < best[a])                 // @try
        best[a] = best[a - c] + 1;                             // @fill
  return best[x] === Infinity ? -1 : best[x];                  // @done
}
// greedy, for comparison: largest coin first        @greedy`,
    c: `
int best_count(const int *coins, int k, int x, int *best) {    /* best has x + 1 slots */
    best[0] = 0;                                               // @init
    for (int a = 1; a <= x; a++) {
        best[a] = 1000000000;
        for (int j = 0; j < k; j++)
            if (coins[j] <= a && best[a - coins[j]] + 1 < best[a])   // @try
                best[a] = best[a - coins[j]] + 1;              // @fill
    }
    return best[x] >= 1000000000 ? -1 : best[x];               // @done
}
/* greedy, for comparison: largest coin first */      // @greedy`,
  },
  run: ({ coins, amount }) =>
    trace((t) => {
      const cs = [...new Set(nums(coins))].sort((a, b) => b - a)
      const X = Math.trunc(Number(amount))
      need(cs.length >= 1 && cs.length <= 5, 'Give 1 to 5 coins.')
      need(cs.every((c) => c >= 1), 'Coins must be positive.')
      need(X >= 1 && X <= 15, 'Pick an amount from 1 to 15.')
      const C = t.array('coins', cs, { label: 'coins, largest first' })
      let left = X
      let gc = 0
      const picks: number[] = []
      for (let i = 0; i < cs.length; i++) {
        while (cs[i] <= left) {
          left -= cs[i]
          gc++
          picks.push(cs[i])
          C.clear().role(i, 'active')
          t.step('greedy', `Greedy takes ${cs[i]}: ${left} left after ${picks.join(' + ')}.`, { greedy: gc, left })
        }
      }
      C.clear()
      const greedyText = left === 0 ? `${gc} coins (${picks.join(' + ')})` : `no answer (stuck with ${left} left)`
      const best: (number | string)[] = Array.from({ length: X + 1 }, (_, a) => (a === 0 ? 0 : '∞'))
      const B = t.array('best', best, { label: 'best[a] = fewest coins for amount a' })
      B.role(0, 'done')
      t.step('init', `Greedy gives ${greedyText}. Now fill best[a] for every amount, smallest first. best[0] = 0.`, { greedy: gc })
      const val = (a: number) => (B.get(a) === '∞' ? Infinity : Number(B.get(a)))
      for (let a = 1; a <= X; a++) {
        B.clear()
        for (let j = 0; j < a; j++) B.role(j, 'done')
        B.role(a, 'active')
        let bestC = -1
        for (const c of cs) {
          if (c > a) continue
          B.role(a - c, 'compare')
          if (val(a - c) + 1 < val(a)) {
            B.set(a, val(a - c) + 1)
            bestC = c
          }
        }
        if (a === X || bestC !== -1) {
          t.step('try', `Amount ${a}: try each coin c and look at best[${a} − c] + 1.`, { a, greedy: gc })
        }
        B.clear()
        for (let j = 0; j < a; j++) B.role(j, 'done')
        B.role(a, 'found')
        if (bestC !== -1) B.arrow(a - bestC, a, `+${bestC}`, 'found')
        t.step('fill', bestC === -1 ? `Amount ${a} cannot be paid.` : `best[${a}] = best[${a - bestC}] + 1 = ${B.get(a)} (last coin ${bestC}).`, { a, greedy: gc })
        B.arrows = []
      }
      B.clear().role(X, 'found')
      const opt = val(X)
      t.step('done', opt === Infinity ? `${X} cannot be paid with these coins.` : opt < gc || left > 0 ? `The best is ${opt} coins, fewer than greedy's ${left > 0 ? 'failure' : gc}. The largest coin first was the wrong choice here.` : `The best is ${opt} coins, the same as greedy this time. Try amount 6 with coins 1 3 4.`, { best: opt === Infinity ? -1 : opt, greedy: gc })
    }),
}

/* ───────────────────────── 7. When greedy fails: 0/1 knapsack ───────────────────────── */

export const grKnapFail: Algorithm = {
  id: 'gr-knap-fail',
  title: 'When greedy fails: whole items only',
  blurb: 'Without cutting items, the best value per kilo can leave a gap no other item fills. Compare with every subset.',
  legend: { found: 'in the bag', dim: 'does not fit', best: 'best subset' },
  inputs: [
    { name: 'w', label: 'Weights', type: 'array', default: '10 20 30', maxLen: 6, min: 1, max: 50 },
    { name: 'v', label: 'Values', type: 'array', default: '60 100 120', maxLen: 6, min: 1, max: 500 },
    { name: 'cap', label: 'Bag capacity', type: 'number', default: '50', min: 1, max: 200 },
  ],
  random: () => {
    const n = rint(3, 5)
    return { w: list(rarr(n, 2, 20)), v: list(rarr(n, 5, 90)), cap: String(rint(10, 40)) }
  },
  code: {
    pseudo: `
function greedyWhole(items, cap)
  sort by value / weight, largest first
  for each item: if it fits, put it in        // @greedy
function bestWhole(items, cap)               // tries every subset
  for mask ← 0 to 2ⁿ − 1                      // @subset
    if weight(mask) ≤ cap: best ← max(best, value(mask))   // @better
  return best                                 // @done`,
    cpp: `
int bestWhole(const vector<int>& w, const vector<int>& v, int cap) {
    int n = w.size(), best = 0;
    for (int mask = 0; mask < (1 << n); mask++) {             // @subset
        int W = 0, V = 0;
        for (int i = 0; i < n; i++) if (mask >> i & 1) { W += w[i]; V += v[i]; }
        if (W <= cap) best = max(best, V);                    // @better
    }
    return best;                                              // @done
}
// greedy by value per kilo, for comparison           @greedy`,
    java: `
static int bestWhole(int[] w, int[] v, int cap) {
    int n = w.length, best = 0;
    for (int mask = 0; mask < (1 << n); mask++) {             // @subset
        int W = 0, V = 0;
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) { W += w[i]; V += v[i]; }
        if (W <= cap) best = Math.max(best, V);               // @better
    }
    return best;                                              // @done
}
// greedy by value per kilo, for comparison           @greedy`,
    python: `
def best_whole(w, v, cap):
    n, best = len(w), 0
    for mask in range(1 << n):                         # @subset
        W = sum(w[i] for i in range(n) if mask >> i & 1)
        V = sum(v[i] for i in range(n) if mask >> i & 1)
        if W <= cap: best = max(best, V)               # @better
    return best                                        # @done
# greedy by value per kilo, for comparison           @greedy`,
    js: `
function bestWhole(w, v, cap) {
  const n = w.length; let best = 0;
  for (let mask = 0; mask < (1 << n); mask++) {               // @subset
    let W = 0, V = 0;
    for (let i = 0; i < n; i++) if (mask >> i & 1) { W += w[i]; V += v[i]; }
    if (W <= cap) best = Math.max(best, V);                   // @better
  }
  return best;                                                // @done
}
// greedy by value per kilo, for comparison           @greedy`,
    c: `
int best_whole(const int *w, const int *v, int n, int cap) {
    int best = 0;
    for (int mask = 0; mask < (1 << n); mask++) {             // @subset
        int W = 0, V = 0;
        for (int i = 0; i < n; i++) if (mask >> i & 1) { W += w[i]; V += v[i]; }
        if (W <= cap && V > best) best = V;                   // @better
    }
    return best;                                              // @done
}
/* greedy by value per kilo, for comparison */         // @greedy`,
  },
  run: ({ w, v, cap }) =>
    trace((t) => {
      const W = nums(w)
      const V = nums(v)
      const C = Math.trunc(Number(cap))
      need(W.length === V.length, 'Give one value per weight.')
      need(W.length >= 1 && W.length <= 6, 'Give 1 to 6 items.')
      need(W.every((x) => x >= 1) && C >= 1, 'Weights and capacity must be positive.')
      const n = W.length
      const order = [...Array(n).keys()].sort((a, b) => V[b] * W[a] - V[a] * W[b])
      const IW = t.array('w', order.map((i) => W[i]), { label: 'weight, sorted by value per kilo' })
      const IV = t.array('v', order.map((i) => V[i]), { label: 'value' })
      let room = C
      let gv = 0
      order.forEach((i, k) => {
        if (W[i] <= room) {
          room -= W[i]
          gv += V[i]
          IW.role(k, 'found')
          IV.role(k, 'found')
          t.step('greedy', `Greedy puts in the ${W[i]} kg item (worth ${V[i]}). ${room} kg left, value ${gv}.`, { room, greedy: gv })
        } else {
          IW.role(k, 'dim')
          IV.role(k, 'dim')
          t.step('greedy', `The ${W[i]} kg item does not fit in ${room} kg. Greedy skips it; the space it leaves is wasted.`, { room, greedy: gv })
        }
      })
      let best = 0
      let bestMask = 0
      for (let mask = 0; mask < 1 << n; mask++) {
        let sw = 0
        let sv = 0
        for (let k = 0; k < n; k++)
          if ((mask >> k) & 1) {
            sw += W[order[k]]
            sv += V[order[k]]
          }
        if (sw <= C && sv > best) {
          best = sv
          bestMask = mask
          IW.clear()
          IV.clear()
          for (let k = 0; k < n; k++)
            if ((mask >> k) & 1) {
              IW.role(k, 'best')
              IV.role(k, 'best')
            }
          t.step('better', `Subset weighing ${sw} kg is worth ${sv}: a new best.`, { greedy: gv, best })
        }
      }
      IW.clear()
      IV.clear()
      for (let k = 0; k < n; k++)
        if ((bestMask >> k) & 1) {
          IW.role(k, 'best')
          IV.role(k, 'best')
        }
      t.step('subset', `All ${1 << n} subsets checked.`, { greedy: gv, best })
      t.step('done', best > gv ? `The best whole-item bag is worth ${best}, greedy only ${gv}. With whole items, value per kilo is not safe.` : `Here greedy's ${gv} happens to be the best. Try weights 10 20 30, values 60 100 120, capacity 50.`, { greedy: gv, best })
    }),
}

/* ───────────────────────── 8. Candy: two passes ───────────────────────── */

export const grCandy: Algorithm = {
  id: 'gr-candy',
  title: 'Candy: one pass for each neighbour',
  blurb: 'Each child gets at least one sweet, and more than a neighbour with a lower rating. Fix the left neighbours, then the right ones.',
  legend: { active: 'checking', write: 'raised', done: 'final' },
  inputs: [{ name: 'arr', label: 'Ratings', type: 'array', default: '1 3 4 5 2 1 2 2 1', maxLen: 12, min: 0, max: 9 }],
  random: () => ({ arr: list(rarr(rint(6, 10), 1, 6)) }),
  code: {
    pseudo: `
function candy(r)
  c ← array of n ones                           // @init
  for i ← 1 to n − 1                            // left to right
    if r[i] > r[i − 1]: c[i] ← c[i − 1] + 1     // @left
  for i ← n − 2 downto 0                        // right to left
    if r[i] > r[i + 1]: c[i] ← max(c[i], c[i + 1] + 1)   // @right
  return sum(c)                                 // @done`,
    cpp: `
long long candy(const vector<int>& r) {
    int n = r.size(); vector<long long> c(n, 1);             // @init
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;            // @left
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1); // @right
    return accumulate(c.begin(), c.end(), 0LL);              // @done
}`,
    java: `
static long candy(int[] r) {
    int n = r.length; long[] c = new long[n]; Arrays.fill(c, 1);   // @init
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;            // @left
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);  // @right
    long s = 0; for (long x : c) s += x;
    return s;                                                // @done
}`,
    python: `
def candy(r):
    n = len(r); c = [1] * n                      # @init
    for i in range(1, n):
        if r[i] > r[i - 1]: c[i] = c[i - 1] + 1  # @left
    for i in range(n - 2, -1, -1):
        if r[i] > r[i + 1]: c[i] = max(c[i], c[i + 1] + 1)   # @right
    return sum(c)                                # @done`,
    js: `
function candy(r) {
  const n = r.length, c = new Array(n).fill(1);              // @init
  for (let i = 1; i < n; i++)
    if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;                // @left
  for (let i = n - 2; i >= 0; i--)
    if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);  // @right
  return c.reduce((s, x) => s + x, 0);                       // @done
}`,
    c: `
long long candy(const int *r, int n, long long *c) {         /* c has n slots */
    for (int i = 0; i < n; i++) c[i] = 1;                    // @init
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;            // @left
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1] && c[i + 1] + 1 > c[i]) c[i] = c[i + 1] + 1;  // @right
    long long s = 0; for (int i = 0; i < n; i++) s += c[i];
    return s;                                                // @done
}`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const r = nums(arr)
      need(r.length >= 1 && r.length <= 12, 'Give 1 to 12 ratings.')
      const n = r.length
      const R = t.array('r', r, { label: 'ratings' })
      const C = t.array('c', Array(n).fill(1), { label: 'sweets' })
      t.step('init', 'Everyone starts with one sweet.', { total: n })
      const sum = () => (C.values() as number[]).reduce((a, b) => a + b, 0)
      for (let i = 1; i < n; i++) {
        R.clear().role(i, 'active').role(i - 1, 'active')
        C.clear()
        if (r[i] > r[i - 1]) {
          C.set(i, (C.get(i - 1) as number) + 1)
          C.role(i, 'write')
          C.arrow(i - 1, i, '+1', 'write')
        }
        t.step('left', r[i] > r[i - 1] ? `${r[i]} > ${r[i - 1]} on the left, so child ${i} gets ${C.get(i)}, one more than the left neighbour.` : `${r[i]} is not more than ${r[i - 1]}; the left rule asks nothing.`, { i, total: sum() })
        C.arrows = []
      }
      for (let i = n - 2; i >= 0; i--) {
        R.clear().role(i, 'active').role(i + 1, 'active')
        C.clear()
        const raise = r[i] > r[i + 1] && (C.get(i + 1) as number) + 1 > (C.get(i) as number)
        if (raise) {
          C.set(i, (C.get(i + 1) as number) + 1)
          C.role(i, 'write')
          C.arrow(i + 1, i, '+1', 'write')
        }
        t.step('right', raise ? `${r[i]} > ${r[i + 1]} on the right, so child ${i} needs ${C.get(i)}. Taking the max keeps the left rule true too.` : r[i] > r[i + 1] ? `${r[i]} > ${r[i + 1]}, but child ${i} already has more than the right neighbour.` : `${r[i]} is not more than ${r[i + 1]}; nothing to fix.`, { i, total: sum() })
        C.arrows = []
      }
      R.clear()
      C.clear()
      for (let i = 0; i < n; i++) C.role(i, 'done')
      t.step('done', `Both rules hold with ${sum()} sweets. Each child has the least its two rules force, so no smaller total works.`, { total: sum() })
    }),
}

/* ───────────────────────── 9. Partition labels ───────────────────────── */

export const grPartition: Algorithm = {
  id: 'gr-partition',
  title: 'Partition labels: cut when the window closes',
  blurb: 'Every letter must stay in one piece. Stretch the current piece to the last place any of its letters appears.',
  legend: { window: 'current piece', active: 'reading', found: 'last place of a letter in the piece', done: 'finished piece' },
  inputs: [{ name: 's', label: 'Text (letters)', type: 'string', default: 'abacbdedfgf' }],
  random: () => {
    const n = rint(8, 12)
    return { s: Array.from({ length: n }, () => 'abcdef'[rint(0, 5)]).join('') }
  },
  code: {
    pseudo: `
function partition(s)
  last[ch] ← last index of each letter   // @init
  start ← 0; end ← 0
  for i ← 0 to n − 1
    end ← max(end, last[s[i]])           // @grow
    if i = end
      output end − start + 1; start ← i + 1   // @cut
  // pieces are as many as possible        @done`,
    cpp: `
vector<int> partition(const string& s) {
    int last[26]; for (int i = 0; i < (int)s.size(); i++) last[s[i] - 'a'] = i;   // @init
    vector<int> out; int start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        end = max(end, last[s[i] - 'a']);                    // @grow
        if (i == end) {
            out.push_back(end - start + 1); start = i + 1;   // @cut
        }
    }
    return out;                                              // @done
}`,
    java: `
static List<Integer> partition(String s) {
    int[] last = new int[26];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;   // @init
    List<Integer> out = new ArrayList<>(); int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        end = Math.max(end, last[s.charAt(i) - 'a']);        // @grow
        if (i == end) {
            out.add(end - start + 1); start = i + 1;         // @cut
        }
    }
    return out;                                              // @done
}`,
    python: `
def partition(s):
    last = {ch: i for i, ch in enumerate(s)}     # @init
    out, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])                 # @grow
        if i == end:
            out.append(end - start + 1); start = i + 1   # @cut
    return out                                   # @done`,
    js: `
function partition(s) {
  const last = {};
  for (let i = 0; i < s.length; i++) last[s[i]] = i;          // @init
  const out = []; let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s[i]]);                         // @grow
    if (i === end) {
      out.push(end - start + 1); start = i + 1;              // @cut
    }
  }
  return out;                                                // @done
}`,
    c: `
int partition(const char *s, int *out) {                     /* returns how many pieces */
    int n = strlen(s), last[26], k = 0, start = 0, end = 0;
    for (int i = 0; i < n; i++) last[s[i] - 'a'] = i;        // @init
    for (int i = 0; i < n; i++) {
        if (last[s[i] - 'a'] > end) end = last[s[i] - 'a'];  // @grow
        if (i == end) {
            out[k++] = end - start + 1; start = i + 1;       // @cut
        }
    }
    return k;                                                // @done
}`,
  },
  run: ({ s }) =>
    trace((t) => {
      const str = String(s).toLowerCase().replace(/[^a-z]/g, '')
      need(str.length >= 1 && str.length <= 16, 'Give 1 to 16 letters.')
      const n = str.length
      const last: Record<string, number> = {}
      for (let i = 0; i < n; i++) last[str[i]] = i
      const A = t.array('s', str.split(''), { label: 'the text', dense: true })
      const out: number[] = []
      t.step('init', 'First note where each letter appears for the last time.', { start: 0, end: 0 })
      let start = 0
      let end = 0
      const done: { from: number; to: number; role: 'done'; label: string }[] = []
      for (let i = 0; i < n; i++) {
        end = Math.max(end, last[str[i]])
        A.clear()
        A.range([...done, { from: start, to: end, role: 'window', label: 'piece' }])
        A.role(i, 'active')
        A.role(last[str[i]], 'found')
        A.ptr('i', i)
        t.step('grow', `'${str[i]}' last appears at ${last[str[i]]}, so the piece must reach at least ${end}.`, { i, start, end })
        if (i === end) {
          out.push(end - start + 1)
          done.push({ from: start, to: end, role: 'done', label: String(end - start + 1) })
          A.clear()
          A.range([...done])
          t.step('cut', `We reached ${end} and nothing inside needs to go further. Cut a piece of length ${end - start + 1}.`, { i, start, end })
          start = i + 1
        }
      }
      A.ptr('i', null)
      t.step('done', `Pieces: ${out.join(', ')}. Each cut is at the earliest point allowed, so we get as many pieces as possible.`, { pieces: out.length })
    }),
}

/* ───────────────────────── 10. Remove k digits ───────────────────────── */

export const grRemoveDigits: Algorithm = {
  id: 'gr-remove-digits',
  title: 'Remove k digits: drop a digit bigger than the next',
  blurb: 'The leftmost digits matter most. Keep a stack; while the top is bigger than the new digit and you may still remove, pop it.',
  legend: { active: 'new digit', removed: 'removed', found: 'kept' },
  inputs: [
    { name: 'num', label: 'Number', type: 'string', default: '1432219' },
    { name: 'k', label: 'Digits to remove', type: 'number', default: '3', min: 0, max: 10 },
  ],
  random: () => ({ num: String(rint(10000, 99999999)), k: String(rint(1, 4)) }),
  code: {
    pseudo: `
function removeK(num, k)
  st ← empty stack                             // @init
  for each digit d in num
    while k > 0 and st not empty and top > d
      pop; k ← k − 1                           // @pop
    push d                                     // @push
  pop k more from the end; strip leading zeros // @trim
  return st (or "0" if empty)                  // @done`,
    cpp: `
string removeK(const string& num, int k) {
    string st;                                               // @init
    for (char d : num) {
        while (k > 0 && !st.empty() && st.back() > d) {
            st.pop_back(); k--;                              // @pop
        }
        st.push_back(d);                                     // @push
    }
    while (k-- > 0 && !st.empty()) st.pop_back();
    size_t z = st.find_first_not_of('0');                    // @trim
    return z == string::npos ? "0" : st.substr(z);           // @done
}`,
    java: `
static String removeK(String num, int k) {
    StringBuilder st = new StringBuilder();                  // @init
    for (char d : num.toCharArray()) {
        while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > d) {
            st.deleteCharAt(st.length() - 1); k--;           // @pop
        }
        st.append(d);                                        // @push
    }
    while (k-- > 0 && st.length() > 0) st.deleteCharAt(st.length() - 1);
    int z = 0; while (z < st.length() && st.charAt(z) == '0') z++;   // @trim
    return z == st.length() ? "0" : st.substring(z);         // @done
}`,
    python: `
def remove_k(num, k):
    st = []                                      # @init
    for d in num:
        while k and st and st[-1] > d:
            st.pop(); k -= 1                     # @pop
        st.append(d)                             # @push
    if k: st = st[:-k]
    out = ''.join(st).lstrip('0')                # @trim
    return out or '0'                            # @done`,
    js: `
function removeK(num, k) {
  const st = [];                                             // @init
  for (const d of num) {
    while (k > 0 && st.length && st[st.length - 1] > d) {
      st.pop(); k--;                                         // @pop
    }
    st.push(d);                                              // @push
  }
  while (k-- > 0 && st.length) st.pop();
  const out = st.join('').replace(/^0+/, '');                // @trim
  return out || '0';                                         // @done
}`,
    c: `
char *remove_k(const char *num, int k, char *st) {           /* st: room for strlen(num)+1 */
    int top = 0;                                             // @init
    for (const char *p = num; *p; p++) {
        while (k > 0 && top > 0 && st[top - 1] > *p) {
            top--; k--;                                      // @pop
        }
        st[top++] = *p;                                      // @push
    }
    top = top > k ? top - k : 0; st[top] = 0;
    char *z = st; while (*z == '0') z++;                     // @trim
    return *z ? z : "0";                                     // @done
}`,
  },
  run: ({ num, k }) =>
    trace((t) => {
      const s = String(num).replace(/\D/g, '')
      let K = Math.trunc(Number(k))
      need(s.length >= 1 && s.length <= 12, 'Give a number with 1 to 12 digits.')
      need(K >= 0 && K <= s.length, 'k must be between 0 and the number of digits.')
      const D = t.array('num', s.split(''), { label: 'digits', dense: true })
      const st = t.stack('st', 'kept so far (top = last)')
      t.step('init', `Remove ${K} digits to make the number as small as possible. Smaller early digits win.`, { k: K })
      for (let i = 0; i < s.length; i++) {
        const d = s[i]
        D.role(i, 'active')
        while (K > 0 && st.length && String(st.peek()!.v) > d) {
          const top = String(st.peek()!.v)
          st.pop()
          K--
          const idx = [...Array(i).keys()].reverse().find((j) => D.roles[j] === 'found')
          if (idx !== undefined) D.role(idx, 'removed')
          t.step('pop', `${top} > ${d}: putting ${d} in ${top}'s place makes the number smaller, so remove ${top}. ${K} removal${K === 1 ? '' : 's'} left.`, { k: K })
        }
        st.push(d)
        D.role(i, 'found')
        t.step('push', `Keep ${d}.`, { k: K })
      }
      while (K > 0 && st.length) {
        st.pop()
        K--
        const idx = [...Array(s.length).keys()].reverse().find((j) => D.roles[j] === 'found')
        if (idx !== undefined) D.role(idx, 'removed')
      }
      const kept = st.items.map((c) => c.v).join('')
      const out = kept.replace(/^0+/, '') || '0'
      t.step('trim', `The digits left rise from left to right, so any removals left come off the end. Then leading zeros go.`, { k: K })
      t.step('done', `Smallest result: ${out}.`, { k: K })
    }),
}

export const algorithms2 = [grJump, grJumpMin, grGas, grHuffman, grFractional, grCoinsFail, grKnapFail, grCandy, grPartition, grRemoveDigits]
