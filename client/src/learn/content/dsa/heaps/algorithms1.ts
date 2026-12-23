import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { ARR, betterChild, HeapView, NUM, numsOf, randomNums, text, traced } from './shared'

/* Heaps — animations, part 1: the shape and the rule, sifting, building, heapsort, changing a key. */

/** Make a heap out of any values (quietly). */
function heapify(H: HeapView, vals: number[]) {
  for (const v of vals) H.append(v)
  for (let i = (H.size >> 1) - 1; i >= 0; i--) H.downQuiet(i)
}

/* ───────────── 1. Array ↔ tree ───────────── */

export const heapIndex: Algorithm = {
  id: 'heap-index',
  title: 'A heap is an array read row by row',
  blurb: 'No pointers: entry k of the array is a node whose parent sits at ⌊(k − 1) / 2⌋ and whose children sit at 2k + 1 and 2k + 2. Filling the array left to right fills the tree row by row.',
  legend: { new: 'placed now', compare: 'its parent' },
  inputs: [ARR('2 5 3 9 6 8 4 7 10')],
  random: () => ({ a: text(randomNums(rint(6, 11), 1, 40)) }),
  code: {
    pseudo: `
// node k of a heap lives at a[k]
parent(k) = ⌊(k − 1) / 2⌋          // @place
left(k)   = 2k + 1
right(k)  = 2k + 2
// every row is full except the last, filled from the left   // @done`,
    cpp: `
int parent(int k) { return (k - 1) / 2; }   // @place
int left(int k)   { return 2 * k + 1; }
int right(int k)  { return 2 * k + 2; }
// a[0] is the root; a[n-1] is the last leaf  // @done`,
    java: `
static int parent(int k) { return (k - 1) / 2; }   // @place
static int left(int k)   { return 2 * k + 1; }
static int right(int k)  { return 2 * k + 2; }
// a[0] is the root; a[n-1] is the last leaf  // @done`,
    python: `
def parent(k): return (k - 1) // 2   # @place
def left(k):   return 2 * k + 1
def right(k):  return 2 * k + 2
# a[0] is the root; a[n-1] is the last leaf  # @done`,
    js: `
const parent = (k) => (k - 1) >> 1;   // @place
const left = (k) => 2 * k + 1;
const right = (k) => 2 * k + 2;
// a[0] is the root; a[n-1] is the last leaf  // @done`,
    c: `
int parent(int k) { return (k - 1) / 2; }   // @place
int left(int k)   { return 2 * k + 1; }
int right(int k)  { return 2 * k + 2; }
/* a[0] is the root; a[n-1] is the last leaf */  // @done`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 15 })
      const H = new HeapView(t, { label: 'the tree', arrayLabel: 'the array' })
      for (let k = 0; k < vals.length; k++) {
        H.append(vals[k])
        H.clear().role(k, 'new').ptr('k', k)
        if (k === 0) {
          H.ptr('p', null)
          t.step('place', `a[0] = ${vals[0]} is the root. Nothing above it.`, { k })
          continue
        }
        const p = (k - 1) >> 1
        H.role(p, 'compare').edge(k, 'active').ptr('p', p)
        const side = k === 2 * p + 1 ? 'left' : 'right'
        t.step('place', `a[${k}] = ${vals[k]}: its parent is index ⌊(${k} − 1) / 2⌋ = ${p} (value ${vals[p]}), and it is the ${side} child because ${k} = 2·${p} + ${side === 'left' ? 1 : 2}.`, { k, parent: p })
      }
      H.clear().ptr('k', null).ptr('p', null)
      const rows: string[] = []
      for (let s = 0, w = 1; s < vals.length; s += w, w *= 2) rows.push(vals.slice(s, s + w).join(' '))
      t.step('done', `Row by row the array reads ${rows.map((r) => `[${r}]`).join(' ')}: each row is twice the one above, and only the last can be short. So the height is ⌊log₂ n⌋ + 1 = ${Math.floor(Math.log2(vals.length)) + 1}.`)
    }),
}

/* ───────────── 2. Is it a heap? ───────────── */

export const heapCheck: Algorithm = {
  id: 'heap-check',
  title: 'Is this array a min-heap?',
  blurb: 'The heap rule is local: every parent is at most each of its children. Only the first ⌊n/2⌋ entries have children, so check those and stop at the first parent that is larger than a child.',
  legend: { active: 'parent checked', compare: 'its children', removed: 'breaks the rule' },
  inputs: [ARR('1 3 2 7 4 5 9 8 6')],
  random: () => {
    const v = randomNums(rint(6, 10), 1, 40)
    if (Math.random() < 0.5) v.sort((x, y) => x - y)
    return { a: text(v) }
  },
  code: {
    pseudo: `
function isMinHeap(a)
  for i ← 0 … ⌊n/2⌋ − 1                 // only these have children
    for c in (2i + 1, 2i + 2) with c < n
      if a[c] < a[i]: return false       // @bad
    // node i is not above any smaller child   // @pair
  return true                            // @ok`,
    cpp: `
bool isMinHeap(const vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n / 2; i++) {
        for (int c = 2 * i + 1; c <= 2 * i + 2 && c < n; c++)
            if (a[c] < a[i]) return false;      // @bad
        // node i is fine                      // @pair
    }
    return true;                               // @ok
}`,
    java: `
static boolean isMinHeap(int[] a) {
    int n = a.length;
    for (int i = 0; i < n / 2; i++) {
        for (int c = 2 * i + 1; c <= 2 * i + 2 && c < n; c++)
            if (a[c] < a[i]) return false;      // @bad
        // node i is fine                      // @pair
    }
    return true;                               // @ok
}`,
    python: `
def is_min_heap(a):
    n = len(a)
    for i in range(n // 2):
        for c in (2 * i + 1, 2 * i + 2):
            if c < n and a[c] < a[i]:
                return False              # @bad
        # node i is fine                 # @pair
    return True                           # @ok`,
    js: `
function isMinHeap(a) {
    const n = a.length;
    for (let i = 0; i < n >> 1; i++) {
        for (let c = 2 * i + 1; c <= 2 * i + 2 && c < n; c++)
            if (a[c] < a[i]) return false;      // @bad
        // node i is fine                      // @pair
    }
    return true;                               // @ok
}`,
    c: `
int is_min_heap(const int *a, int n) {
    for (int i = 0; i < n / 2; i++) {
        for (int c = 2 * i + 1; c <= 2 * i + 2 && c < n; c++)
            if (a[c] < a[i]) return 0;          // @bad
        /* node i is fine */                   // @pair
    }
    return 1;                                  // @ok
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 15, min: 2 })
      const H = new HeapView(t, { label: 'as a tree', arrayLabel: 'the array' })
      for (const v of vals) H.append(v)
      const n = vals.length
      for (let i = 0; i < n >> 1; i++) {
        const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < n)
        const bad = kids.find((c) => vals[c] < vals[i])
        H.clear().role(i, 'active').ptr('i', i)
        if (bad !== undefined) {
          H.role(bad, 'removed')
          for (const c of kids) if (c !== bad) H.role(c, 'compare')
          t.step('bad', `a[${bad}] = ${vals[bad]} is smaller than its parent a[${i}] = ${vals[i]}. The rule breaks here: not a min-heap.`, { i, answer: 'no' })
          return
        }
        for (const c of kids) H.role(c, 'compare')
        t.step('pair', `a[${i}] = ${vals[i]} ≤ ${kids.map((c) => vals[c]).join(' and ')}: this parent is fine.`, { i })
      }
      H.clear().ptr('i', null)
      t.step('ok', `Every parent is at most its children: a min-heap. Only ${n >> 1} of the ${n} entries needed a check; the rest are leaves.`, { answer: 'yes' })
    }),
}

/* ───────────── 3. Push: sift up ───────────── */

export const heapPush: Algorithm = {
  id: 'heap-push',
  title: 'Push: add at the end, then sift up',
  blurb: 'A new value goes into the next free leaf, which keeps the shape complete. Then it climbs: while it is smaller than its parent, the two swap. At most one swap per level: O(log n).',
  legend: { new: 'new value', compare: 'value and parent', swap: 'moved up' },
  inputs: [ARR('9 5 7 2 8 1', 10, 'a', 'Push in this order')],
  random: () => ({ a: text(randomNums(rint(5, 9), 1, 40)) }),
  code: {
    pseudo: `
function push(x)
  a.append(x); i ← n − 1                       // @append
  while i > 0 and a[parent(i)] > a[i]          // @cmp
    swap a[i], a[parent(i)]; i ← parent(i)     // @swap
  // a[parent(i)] ≤ a[i]: in place              // @stop`,
    cpp: `
void push(vector<int>& a, int x) {
    a.push_back(x);                              // @append
    int i = a.size() - 1;
    while (i > 0 && a[(i - 1) / 2] > a[i]) {     // @cmp
        swap(a[i], a[(i - 1) / 2]);              // @swap
        i = (i - 1) / 2;
    }
    // in place                                  // @stop
}`,
    java: `
void push(List<Integer> a, int x) {
    a.add(x);                                          // @append
    int i = a.size() - 1;
    while (i > 0 && a.get((i - 1) / 2) > a.get(i)) {   // @cmp
        Collections.swap(a, i, (i - 1) / 2);           // @swap
        i = (i - 1) / 2;
    }
    // in place                                        // @stop
}`,
    python: `
def push(a, x):
    a.append(x)                                  # @append
    i = len(a) - 1
    while i > 0 and a[(i - 1) // 2] > a[i]:      # @cmp
        a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]   # @swap
        i = (i - 1) // 2
    # in place                                   # @stop`,
    js: `
function push(a, x) {
    a.push(x);                                   // @append
    let i = a.length - 1;
    while (i > 0 && a[(i - 1) >> 1] > a[i]) {    // @cmp
        const p = (i - 1) >> 1;
        [a[i], a[p]] = [a[p], a[i]];             // @swap
        i = p;
    }
    // in place                                  // @stop
}`,
    c: `
void push(int *a, int *n, int x) {
    int i = (*n)++;
    a[i] = x;                                    // @append
    while (i > 0 && a[(i - 1) / 2] > a[i]) {     // @cmp
        int p = (i - 1) / 2, t = a[i];
        a[i] = a[p]; a[p] = t;                   // @swap
        i = p;
    }
    /* in place */                               // @stop
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12 })
      const H = new HeapView(t)
      let swaps = 0
      for (const x of vals) {
        let i = H.append(x)
        H.clear().role(i, 'new').ptr('i', i)
        t.step('append', `Push ${x}: it goes to index ${i}, the next free leaf, so the tree stays complete.`, { x, swaps })
        while (i > 0) {
          const p = (i - 1) >> 1
          H.clear().role(i, 'compare').role(p, 'compare').ptr('i', i)
          if (H.key(p) <= H.key(i)) {
            t.step('stop', `Parent ${H.key(p)} ≤ ${H.key(i)}: the rule holds, ${x} stays at index ${i}.`, { x, swaps })
            break
          }
          t.step('cmp', `Parent ${H.key(p)} > ${H.key(i)}: ${x} must climb.`, { x, swaps })
          H.swap(i, p)
          swaps++
          i = p
          H.clear().role(i, 'swap').ptr('i', i)
          t.step('swap', `Swap: ${x} moves up to index ${i}.${i === 0 ? ' It is the new minimum, at the root.' : ''}`, { x, swaps })
        }
      }
      H.clear().ptr('i', null)
      t.step('stop', `All ${vals.length} values pushed with ${swaps} swap${swaps === 1 ? '' : 's'} in total. The smallest, ${H.key(0)}, sits at the root.`, { swaps })
    }),
}

/* ───────────── 4. Pop: sift down ───────────── */

export const heapPop: Algorithm = {
  id: 'heap-pop',
  title: 'Pop: take the root, move the last leaf up, sift down',
  blurb: 'The minimum is at the root. Removing it leaves a hole; the last leaf fills it (the shape stays complete), then sinks: swap it with its smaller child until both children are at least as large.',
  legend: { found: 'popped', active: 'sinking value', compare: 'its children', swap: 'moved' },
  inputs: [ARR('1 3 2 6 4 5 9 8 7', 12, 'a', 'Values (made a heap first)'), NUM('k', 'Pops', 3, 1, 12)],
  random: () => {
    const n = rint(6, 10)
    return { a: text(randomNums(n, 1, 40)), k: String(rint(1, 3)) }
  },
  code: {
    pseudo: `
function pop(a)
  top ← a[0]                                  // @take
  a[0] ← a[n − 1]; remove the last entry      // @move
  i ← 0
  loop
    c ← the smaller child of i                // @cmp
    if c is none or a[i] ≤ a[c]: break        // @stop
    swap a[i], a[c]; i ← c                    // @swap
  return top`,
    cpp: `
int pop(vector<int>& a) {
    int top = a[0];                               // @take
    a[0] = a.back(); a.pop_back();                // @move
    int i = 0, n = a.size();
    while (true) {
        int c = 2 * i + 1;                        // @cmp
        if (c + 1 < n && a[c + 1] < a[c]) c++;
        if (c >= n || a[i] <= a[c]) break;        // @stop
        swap(a[i], a[c]); i = c;                  // @swap
    }
    return top;
}`,
    java: `
int pop(List<Integer> a) {
    int top = a.get(0);                                     // @take
    a.set(0, a.get(a.size() - 1)); a.remove(a.size() - 1);  // @move
    int i = 0, n = a.size();
    while (true) {
        int c = 2 * i + 1;                                  // @cmp
        if (c + 1 < n && a.get(c + 1) < a.get(c)) c++;
        if (c >= n || a.get(i) <= a.get(c)) break;          // @stop
        Collections.swap(a, i, c); i = c;                   // @swap
    }
    return top;
}`,
    python: `
def pop(a):
    top = a[0]                                   # @take
    a[0] = a[-1]; a.pop()                        # @move
    i, n = 0, len(a)
    while True:
        c = 2 * i + 1                            # @cmp
        if c + 1 < n and a[c + 1] < a[c]: c += 1
        if c >= n or a[i] <= a[c]: break         # @stop
        a[i], a[c] = a[c], a[i]; i = c           # @swap
    return top`,
    js: `
function pop(a) {
    const top = a[0];                             // @take
    a[0] = a[a.length - 1]; a.pop();              // @move
    let i = 0;
    const n = a.length;
    while (true) {
        let c = 2 * i + 1;                        // @cmp
        if (c + 1 < n && a[c + 1] < a[c]) c++;
        if (c >= n || a[i] <= a[c]) break;        // @stop
        [a[i], a[c]] = [a[c], a[i]]; i = c;       // @swap
    }
    return top;
}`,
    c: `
int pop(int *a, int *n) {
    int top = a[0];                               // @take
    a[0] = a[--(*n)];                             // @move
    int i = 0;
    while (1) {
        int c = 2 * i + 1;                        // @cmp
        if (c + 1 < *n && a[c + 1] < a[c]) c++;
        if (c >= *n || a[i] <= a[c]) break;       // @stop
        int t = a[i]; a[i] = a[c]; a[c] = t; i = c;   // @swap
    }
    return top;
}`,
  },
  run: ({ a, k }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12 })
      const K = Number(k)
      if (!Number.isInteger(K) || K < 1 || K > vals.length) throw new Error(`Pops must be between 1 and ${vals.length}.`)
      const H = new HeapView(t)
      heapify(H, vals)
      const out: number[] = []
      for (let r = 0; r < K; r++) {
        const top = H.key(0)
        out.push(top)
        H.clear().role(0, 'found').ptr('i', 0)
        t.step('take', `Pop ${r + 1}: the root ${top} is the minimum. Take it.`, { popped: out.join(' ') })
        const last = H.size - 1
        if (last === 0) {
          H.dropLast()
          H.ptr('i', null)
          t.step('stop', 'That was the last value: the heap is empty.', { popped: out.join(' ') })
          break
        }
        const moved = H.key(last)
        H.swap(0, last)
        H.dropLast()
        H.clear().role(0, 'active').ptr('i', 0)
        t.step('move', `The last leaf, ${moved}, fills the root's place. The shape is complete again, but ${moved} may be too big for the top.`, { popped: out.join(' ') })
        let i = 0
        for (;;) {
          const c = betterChild(H, i)
          const kids = [2 * i + 1, 2 * i + 2].filter((x) => x < H.size)
          H.clear().role(i, 'active').ptr('i', i)
          for (const x of kids) H.role(x, 'compare')
          if (c < 0) {
            t.step('stop', kids.length ? `${moved} ≤ its children (${kids.map((x) => H.key(x)).join(', ')}): it stays at index ${i}.` : `${moved} reached a leaf at index ${i}.`, { popped: out.join(' ') })
            break
          }
          t.step('cmp', `The smaller child is ${H.key(c)}${kids.length === 2 ? ` (of ${kids.map((x) => H.key(x)).join(' and ')})` : ''}, and ${moved} > ${H.key(c)}: swap with it, so the smaller one rises.`, { popped: out.join(' ') })
          H.swap(i, c)
          H.clear().role(c, 'swap').ptr('i', c)
          t.step('swap', `${H.key(i)} moves up to index ${i}; ${moved} sinks to index ${c}.`, { popped: out.join(' ') })
          i = c
        }
      }
      H.clear().ptr('i', null)
      t.step('stop', `Popped ${out.join(', ')}: always the smallest left, in increasing order. Each pop costs O(log n).`, { popped: out.join(' ') })
    }),
}

/* ───────────── 5. Build-heap ───────────── */

export const heapBuild: Algorithm = {
  id: 'heap-build',
  title: 'Build a heap in O(n): sift down from the last parent',
  blurb: 'Leaves are already heaps of one. Going backwards from the last parent, sift each node down: its two subtrees are already heaps, so one sift-down makes its own subtree a heap. Most nodes are near the bottom and move little: O(n) in total.',
  legend: { active: 'sinking value', compare: 'its children', swap: 'moved', found: 'subtree is a heap' },
  inputs: [ARR('9 4 7 1 8 2 6 3 5')],
  random: () => ({ a: text(randomNums(rint(6, 10), 1, 40)) }),
  code: {
    pseudo: `
function buildHeap(a)
  for i ← ⌊n/2⌋ − 1 down to 0              // @start
    siftDown(a, i)
  // a is now a min-heap                     // @done
function siftDown(a, i)
  loop
    c ← the smaller child of i               // @cmp
    if c is none or a[i] ≤ a[c]: return      // @ok
    swap a[i], a[c]; i ← c                   // @swap`,
    cpp: `
void siftDown(vector<int>& a, int i) {
    int n = a.size();
    while (true) {
        int c = 2 * i + 1;                         // @cmp
        if (c + 1 < n && a[c + 1] < a[c]) c++;
        if (c >= n || a[i] <= a[c]) return;        // @ok
        swap(a[i], a[c]); i = c;                   // @swap
    }
}
void buildHeap(vector<int>& a) {
    for (int i = a.size() / 2 - 1; i >= 0; i--)    // @start
        siftDown(a, i);
    // a is now a min-heap                         // @done
}`,
    java: `
static void siftDown(int[] a, int i) {
    int n = a.length;
    while (true) {
        int c = 2 * i + 1;                         // @cmp
        if (c + 1 < n && a[c + 1] < a[c]) c++;
        if (c >= n || a[i] <= a[c]) return;        // @ok
        int t = a[i]; a[i] = a[c]; a[c] = t; i = c;   // @swap
    }
}
static void buildHeap(int[] a) {
    for (int i = a.length / 2 - 1; i >= 0; i--)    // @start
        siftDown(a, i);
    // a is now a min-heap                         // @done
}`,
    python: `
def sift_down(a, i):
    n = len(a)
    while True:
        c = 2 * i + 1                            # @cmp
        if c + 1 < n and a[c + 1] < a[c]: c += 1
        if c >= n or a[i] <= a[c]: return        # @ok
        a[i], a[c] = a[c], a[i]; i = c           # @swap

def build_heap(a):
    for i in range(len(a) // 2 - 1, -1, -1):     # @start
        sift_down(a, i)
    # a is now a min-heap (heapq.heapify does this)   # @done`,
    js: `
function siftDown(a, i) {
    const n = a.length;
    while (true) {
        let c = 2 * i + 1;                         // @cmp
        if (c + 1 < n && a[c + 1] < a[c]) c++;
        if (c >= n || a[i] <= a[c]) return;        // @ok
        [a[i], a[c]] = [a[c], a[i]]; i = c;        // @swap
    }
}
function buildHeap(a) {
    for (let i = (a.length >> 1) - 1; i >= 0; i--) // @start
        siftDown(a, i);
    // a is now a min-heap                         // @done
}`,
    c: `
void sift_down(int *a, int n, int i) {
    while (1) {
        int c = 2 * i + 1;                         // @cmp
        if (c + 1 < n && a[c + 1] < a[c]) c++;
        if (c >= n || a[i] <= a[c]) return;        // @ok
        int t = a[i]; a[i] = a[c]; a[c] = t; i = c;   // @swap
    }
}
void build_heap(int *a, int n) {
    for (int i = n / 2 - 1; i >= 0; i--)           // @start
        sift_down(a, n, i);
    /* a is now a min-heap */                      // @done
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12, min: 2 })
      const H = new HeapView(t)
      for (const v of vals) H.append(v)
      const n = vals.length
      let swaps = 0
      const settled: number[] = []
      const paintSettled = () => {
        for (const s of settled) for (let q = [s]; q.length; ) {
          const x = q.pop()!
          if (x < n) {
            H.role(x, 'found')
            q.push(2 * x + 1, 2 * x + 2)
          }
        }
      }
      for (let i = (n >> 1) - 1; i >= 0; i--) {
        H.clear()
        paintSettled()
        H.role(i, 'active').ptr('i', i)
        t.step('start', `i = ${i}: sift ${H.key(i)} down. ${i === (n >> 1) - 1 ? `Indices ${n >> 1} … ${n - 1} are leaves, already heaps of one.` : 'Both its subtrees are already heaps.'}`, { i, swaps })
        let j = i
        for (;;) {
          const c = betterChild(H, j)
          const kids = [2 * j + 1, 2 * j + 2].filter((x) => x < n)
          H.clear()
          paintSettled()
          H.role(j, 'active').ptr('i', j)
          for (const x of kids) H.role(x, 'compare')
          if (c < 0) {
            settled.push(i)
            H.clear()
            paintSettled()
            H.ptr('i', i)
            t.step('ok', kids.length ? `${H.key(j)} ≤ its children: the subtree under index ${i} is a heap now.` : `${H.key(j)} reached a leaf: the subtree under index ${i} is a heap now.`, { i, swaps })
            break
          }
          t.step('cmp', `${H.key(j)} > its smaller child ${H.key(c)}: swap.`, { i, swaps })
          H.swap(j, c)
          swaps++
          H.clear()
          paintSettled()
          H.role(c, 'swap').ptr('i', c)
          t.step('swap', `${H.key(j)} rises to index ${j}, ${H.key(c)} sinks to index ${c}.`, { i, swaps })
          j = c
        }
      }
      H.clear().ptr('i', null)
      t.step('done', `A min-heap after ${swaps} swap${swaps === 1 ? '' : 's'}. The bound: at most n swaps in total (here n = ${n}), because half the nodes are leaves that never move, a quarter move at most once, and so on.`, { swaps })
    }),
}

/* ───────────── 6. Building by pushing (the slower way) ───────────── */

export const heapBuildPush: Algorithm = {
  id: 'heap-build-push',
  title: 'Building by pushing one by one (for comparison)',
  blurb: 'Pushing every value also builds a heap, but each push can climb the whole height: O(n log n) in the worst case. On increasing input it costs nothing; on decreasing input every value climbs to the root.',
  legend: { new: 'new value', swap: 'climbing' },
  inputs: [ARR('9 8 7 6 5 4 3 2 1')],
  random: () => ({ a: text(randomNums(rint(6, 10), 1, 40)) }),
  code: {
    pseudo: `
function buildByPushing(a)
  h ← empty heap
  for x in a
    h.append(x)                              // @append
    while x is smaller than its parent
      swap it up                             // @swap
  // up to n·log n swaps                     // @done`,
    cpp: `
vector<int> buildByPushing(const vector<int>& a) {
    vector<int> h;
    for (int x : a) {
        h.push_back(x);                                  // @append
        for (int i = h.size() - 1; i > 0 && h[(i - 1) / 2] > h[i]; i = (i - 1) / 2)
            swap(h[i], h[(i - 1) / 2]);                  // @swap
    }
    return h;  // up to n log n swaps                    // @done
}`,
    java: `
static List<Integer> buildByPushing(int[] a) {
    List<Integer> h = new ArrayList<>();
    for (int x : a) {
        h.add(x);                                                    // @append
        for (int i = h.size() - 1; i > 0 && h.get((i - 1) / 2) > h.get(i); i = (i - 1) / 2)
            Collections.swap(h, i, (i - 1) / 2);                     // @swap
    }
    return h;  // up to n log n swaps                                // @done
}`,
    python: `
def build_by_pushing(a):
    h = []
    for x in a:
        h.append(x)                                   # @append
        i = len(h) - 1
        while i > 0 and h[(i - 1) // 2] > h[i]:
            h[i], h[(i - 1) // 2] = h[(i - 1) // 2], h[i]   # @swap
            i = (i - 1) // 2
    return h  # up to n log n swaps                   # @done`,
    js: `
function buildByPushing(a) {
    const h = [];
    for (const x of a) {
        h.push(x);                                         // @append
        for (let i = h.length - 1; i > 0 && h[(i - 1) >> 1] > h[i]; i = (i - 1) >> 1) {
            const p = (i - 1) >> 1;
            [h[i], h[p]] = [h[p], h[i]];                   // @swap
        }
    }
    return h; // up to n log n swaps                       // @done
}`,
    c: `
void build_by_pushing(const int *a, int n, int *h) {
    for (int k = 0; k < n; k++) {
        h[k] = a[k];                                       // @append
        for (int i = k; i > 0 && h[(i - 1) / 2] > h[i]; i = (i - 1) / 2) {
            int p = (i - 1) / 2, t = h[i];
            h[i] = h[p]; h[p] = t;                         // @swap
        }
    }
    /* up to n log n swaps */                              // @done
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12, min: 2 })
      const H = new HeapView(t)
      let swaps = 0
      for (const x of vals) {
        let i = H.append(x)
        H.clear().role(i, 'new').ptr('i', i)
        t.step('append', `Append ${x} at index ${i}.`, { swaps })
        const climbed: number[] = [i]
        while (i > 0 && H.above(i, (i - 1) >> 1)) {
          H.swap(i, (i - 1) >> 1)
          i = (i - 1) >> 1
          swaps++
          climbed.push(i)
        }
        const levels = climbed.length - 1
        if (levels) {
          H.clear().role(i, 'swap').ptr('i', i)
          for (const c of climbed) if (c !== i) H.edge(c, 'active')
          t.step('swap', `${x} climbs ${levels} level${levels === 1 ? '' : 's'} to index ${i} (the lit path).`, { swaps })
        }
      }
      H.clear().ptr('i', null)
      const n = vals.length
      let bottomUp = 0
      {
        const b = [...vals]
        for (let i = (n >> 1) - 1; i >= 0; i--) {
          let j = i
          for (;;) {
            let c = 2 * j + 1
            if (c + 1 < n && b[c + 1] < b[c]) c++
            if (c >= n || b[j] <= b[c]) break
            ;[b[j], b[c]] = [b[c], b[j]]
            bottomUp++
            j = c
          }
        }
      }
      t.step('done', `Pushing one by one took ${swaps} swaps. Sifting down from the last parent (build-heap) needs only ${bottomUp} on the same input. Pushing is O(n log n); build-heap is O(n).`, { swaps, 'build-heap swaps': bottomUp })
    }),
}

/* ───────────── 7. Heapsort ───────────── */

export const heapSort: Algorithm = {
  id: 'heap-sort',
  title: 'Heapsort: build a max-heap, then move the top to the end',
  blurb: 'In a max-heap the largest value is at a[0]. Swap it with the last entry of the heap, shrink the heap by one (that slot is now sorted), and sift the new root down. Repeat. In place, O(n log n), never worse.',
  legend: { found: 'sorted', active: 'sinking value', compare: 'its children', swap: 'moved' },
  inputs: [ARR('5 9 3 7 1 8 2', 10)],
  random: () => ({ a: text(randomNums(rint(5, 9), 1, 40)) }),
  code: {
    pseudo: `
function heapSort(a)
  build a max-heap in a                      // @build
  for end ← n − 1 down to 1
    swap a[0], a[end]   // the max goes to its final place   // @take
    i ← 0                // sift down inside a[0 … end − 1]
    loop
      c ← the larger child of i (below end)  // @cmp
      if c is none or a[i] ≥ a[c]: break
      swap a[i], a[c]; i ← c                 // @swap
  // a is sorted                             // @done`,
    cpp: `
void siftDown(vector<int>& a, int i, int n) {
    while (true) {
        int c = 2 * i + 1;                           // @cmp
        if (c + 1 < n && a[c + 1] > a[c]) c++;
        if (c >= n || a[i] >= a[c]) return;
        swap(a[i], a[c]); i = c;                     // @swap
    }
}
void heapSort(vector<int>& a) {
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);   // @build
    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);                          // @take
        siftDown(a, 0, end);
    }
    // sorted                                        // @done
}`,
    java: `
static void siftDown(int[] a, int i, int n) {
    while (true) {
        int c = 2 * i + 1;                           // @cmp
        if (c + 1 < n && a[c + 1] > a[c]) c++;
        if (c >= n || a[i] >= a[c]) return;
        int t = a[i]; a[i] = a[c]; a[c] = t; i = c;  // @swap
    }
}
static void heapSort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);   // @build
    for (int end = n - 1; end > 0; end--) {
        int t = a[0]; a[0] = a[end]; a[end] = t;     // @take
        siftDown(a, 0, end);
    }
    // sorted                                        // @done
}`,
    python: `
def sift_down(a, i, n):
    while True:
        c = 2 * i + 1                                # @cmp
        if c + 1 < n and a[c + 1] > a[c]: c += 1
        if c >= n or a[i] >= a[c]: return
        a[i], a[c] = a[c], a[i]; i = c               # @swap

def heap_sort(a):
    n = len(a)
    for i in range(n // 2 - 1, -1, -1): sift_down(a, i, n)   # @build
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]                  # @take
        sift_down(a, 0, end)
    # sorted                                         # @done`,
    js: `
function siftDown(a, i, n) {
    while (true) {
        let c = 2 * i + 1;                           // @cmp
        if (c + 1 < n && a[c + 1] > a[c]) c++;
        if (c >= n || a[i] >= a[c]) return;
        [a[i], a[c]] = [a[c], a[i]]; i = c;          // @swap
    }
}
function heapSort(a) {
    const n = a.length;
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(a, i, n);   // @build
    for (let end = n - 1; end > 0; end--) {
        [a[0], a[end]] = [a[end], a[0]];             // @take
        siftDown(a, 0, end);
    }
    // sorted                                        // @done
}`,
    c: `
void sift_down(int *a, int i, int n) {
    while (1) {
        int c = 2 * i + 1;                           // @cmp
        if (c + 1 < n && a[c + 1] > a[c]) c++;
        if (c >= n || a[i] >= a[c]) return;
        int t = a[i]; a[i] = a[c]; a[c] = t; i = c;  // @swap
    }
}
void heap_sort(int *a, int n) {
    for (int i = n / 2 - 1; i >= 0; i--) sift_down(a, i, n);   // @build
    for (int end = n - 1; end > 0; end--) {
        int t = a[0]; a[0] = a[end]; a[end] = t;     // @take
        sift_down(a, 0, end);
    }
    /* sorted */                                     // @done
}`,
  },
  run: ({ a }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 10, min: 2 })
      const H = new HeapView(t, { kind: 'max' })
      heapify(H, vals)
      const n = vals.length
      const paint = (end: number) => {
        H.clear()
        for (let k = end; k < n; k++) H.role(k, 'found')
        H.A.range(end < n ? [{ from: end, to: n - 1, role: 'done', label: 'sorted' }] : [])
      }
      paint(n)
      t.step('build', `First make a max-heap (build-heap, O(n)): the largest value, ${H.key(0)}, is now at a[0].`, { end: n - 1 })
      for (let end = n - 1; end > 0; end--) {
        const big = H.key(0)
        H.swap(0, end)
        paint(end)
        H.role(0, 'active').ptr('i', 0)
        t.step('take', `Swap the top ${big} with a[${end}]: ${big} is in its final place. The heap shrinks to a[0 … ${end - 1}].`, { end })
        let i = 0
        for (;;) {
          const c = betterChild(H, i, end)
          const kids = [2 * i + 1, 2 * i + 2].filter((x) => x < end)
          if (!kids.length) break
          paint(end)
          H.role(i, 'active').ptr('i', i)
          for (const x of kids) H.role(x, 'compare')
          if (c < 0) {
            t.step('cmp', `${H.key(i)} ≥ its children: the heap is restored.`, { end })
            break
          }
          t.step('cmp', `${H.key(i)} < its larger child ${H.key(c)}: swap.`, { end })
          H.swap(i, c)
          paint(end)
          H.role(c, 'swap').ptr('i', c)
          t.step('swap', `${H.key(i)} rises to index ${i}.`, { end })
          i = c
        }
      }
      paint(0)
      H.ptr('i', null)
      t.step('done', `Sorted: ${H.A.values().join(' ')}. n − 1 rounds of O(log n) each, in place and with no bad cases (unlike quicksort), but not stable.`, { end: 0 })
    }),
}

/* ───────────── 8. Changing a key ───────────── */

export const heapUpdateKey: Algorithm = {
  id: 'heap-update-key',
  title: 'Change a key: sift up if it shrank, down if it grew',
  blurb: 'When an entry’s key changes (a task gets more urgent, a shorter path is found), only that entry can break the rule. A smaller key may need to climb; a larger one may need to sink. One sift, O(log n). You need to know the entry’s index, so keep a position map.',
  legend: { write: 'changed', compare: 'compared', swap: 'moved' },
  inputs: [ARR('2 5 3 9 6 8 4 12 10', 12, 'a', 'A min-heap'), NUM('i', 'Index', 7, 0, 11), NUM('v', 'New key', 1)],
  random: () => {
    const v = randomNums(rint(6, 10), 1, 40).sort((x, y) => x - y)
    return { a: text(v), i: String(rint(1, v.length - 1)), v: String(rint(0, 45)) }
  },
  code: {
    pseudo: `
function changeKey(a, i, v)
  old ← a[i]; a[i] ← v                       // @set
  if v < old: sift up from i                 // @up
  else: sift down from i                     // @down
  // the rule holds again                    // @stop`,
    cpp: `
void changeKey(vector<int>& a, int i, int v) {
    int old = a[i]; a[i] = v;                         // @set
    if (v < old)
        for (; i > 0 && a[(i - 1) / 2] > a[i]; i = (i - 1) / 2)
            swap(a[i], a[(i - 1) / 2]);               // @up
    else
        siftDown(a, i);                               // @down
    // the rule holds again                           // @stop
}`,
    java: `
static void changeKey(int[] a, int i, int v) {
    int old = a[i]; a[i] = v;                         // @set
    if (v < old)
        for (; i > 0 && a[(i - 1) / 2] > a[i]; i = (i - 1) / 2) {
            int p = (i - 1) / 2, t = a[i]; a[i] = a[p]; a[p] = t;   // @up
        }
    else
        siftDown(a, i);                               // @down
    // the rule holds again                           // @stop
}`,
    python: `
def change_key(a, i, v):
    old, a[i] = a[i], v                               # @set
    if v < old:
        while i > 0 and a[(i - 1) // 2] > a[i]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]; i = p            # @up
    else:
        sift_down(a, i)                               # @down
    # the rule holds again                            # @stop`,
    js: `
function changeKey(a, i, v) {
    const old = a[i]; a[i] = v;                       // @set
    if (v < old) {
        for (; i > 0 && a[(i - 1) >> 1] > a[i]; i = (i - 1) >> 1) {
            const p = (i - 1) >> 1;
            [a[i], a[p]] = [a[p], a[i]];              // @up
        }
    } else siftDown(a, i);                            // @down
    // the rule holds again                           // @stop
}`,
    c: `
void change_key(int *a, int n, int i, int v) {
    int old = a[i]; a[i] = v;                         // @set
    if (v < old)
        for (; i > 0 && a[(i - 1) / 2] > a[i]; i = (i - 1) / 2) {
            int p = (i - 1) / 2, t = a[i]; a[i] = a[p]; a[p] = t;   // @up
        }
    else
        sift_down(a, n, i);                           // @down
    /* the rule holds again */                        // @stop
}`,
  },
  run: ({ a, i, v }) =>
    traced((t) => {
      const vals = numsOf(a, { max: 12, min: 2 })
      for (let k = 1; k < vals.length; k++) if (vals[(k - 1) >> 1] > vals[k]) throw new Error(`That is not a min-heap: a[${k}] = ${vals[k]} is below its parent ${vals[(k - 1) >> 1]}.`)
      const I = Number(i)
      const V = Number(v)
      if (!Number.isInteger(I) || I < 0 || I >= vals.length) throw new Error(`Index must be between 0 and ${vals.length - 1}.`)
      if (!Number.isInteger(V) || V < -99 || V > 999) throw new Error('The new key must be a whole number from −99 to 999.')
      const H = new HeapView(t)
      for (const x of vals) H.append(x)
      const old = H.key(I)
      H.put(I, V)
      H.clear().role(I, 'write').ptr('i', I)
      t.step('set', `a[${I}] changes from ${old} to ${V}. Only this entry can now break the rule.`, { old, new: V })
      let j = I
      if (V < old) {
        while (j > 0 && H.above(j, (j - 1) >> 1)) {
          const p = (j - 1) >> 1
          H.swap(j, p)
          H.clear().role(p, 'swap').edge(j, 'active').ptr('i', p)
          t.step('up', `${V} is smaller than its parent ${H.key(j)}: swap, ${V} climbs to index ${p}.`, { old, new: V })
          j = p
        }
      } else {
        for (;;) {
          const c = betterChild(H, j)
          if (c < 0) break
          H.swap(j, c)
          H.clear().role(c, 'swap').edge(c, 'active').ptr('i', c)
          t.step('down', `${V} is larger than its smaller child ${H.key(j)}: swap, ${V} sinks to index ${c}.`, { old, new: V })
          j = c
        }
      }
      H.clear().ptr('i', j)
      t.step('stop', `${V} rests at index ${j}${j === I ? ' (it did not need to move)' : ''}. One sift, O(log n). Dijkstra and Prim use this as "decrease-key".`, { old, new: V })
    }),
}

export const algorithms1: Algorithm[] = [heapIndex, heapCheck, heapPush, heapPop, heapBuild, heapBuildPush, heapSort, heapUpdateKey]
