import type { Page } from '../../../types'

/* Heaps — lessons 1 to 5: the shape and the rule, sifting, build-heap, heapsort, priority queues. */

/* ═══════════════ 1. The heap shape and rule ═══════════════ */

export const heapRule: Page = {
  id: 'heap-rule',
  title: 'The heap shape and rule',
  summary: 'A complete binary tree where every parent is at most its children, stored in a plain array with no pointers at all.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `An emergency room does not treat patients in arrival order: the most urgent goes first, whoever came in. A **heap** is the structure that always knows who is most urgent, and finds the next one in O(log n).`,
    },
    {
      t: 'viz',
      algo: 'heap-index',
      caption: 'The array, read left to right, fills the tree row by row. Index arithmetic replaces pointers.',
      ask: [{ at: 'place', nth: 7, q: 'heap-q-index-parent' }],
    },
    {
      t: 'idea',
      md: '**Two promises.** Shape: a complete tree, every row full except the last, which fills from the left. Order: every parent is at most each child (a min-heap; a max-heap flips it). The minimum is always `a[0]`.',
      points: ['parent(k) = ⌊(k − 1) / 2⌋', 'children 2k + 1 and 2k + 2', 'height ⌊log₂ n⌋ + 1'],
    },
    { t: 'check', ids: ['heap-q-children', 'heap-q-height', 'heap-q-not-sorted'] },
    {
      t: 'md',
      md: `The order promise is only between a parent and its children. Siblings, cousins and whole rows are in no particular order, which is exactly why a heap is cheaper to maintain than a sorted array.`,
    },
    {
      t: 'viz',
      algo: 'heap-check',
      caption: 'Only the first ⌊n/2⌋ entries have children, so only they need checking.',
      ask: [{ at: 'pair', nth: 3, q: 'heap-q-check-bad' }],
    },
    { t: 'check', ids: ['heap-q-which-heap', 'heap-q-max-where'] },
    {
      t: 'deeper',
      title: 'Why the formulas work, and other layouts',
      blocks: [
        {
          t: 'md',
          md: `**The formulas.** Row $r$ (from 0) holds indices $2^r - 1$ to $2^{r+1} - 2$. The $j$-th node of row $r$ has index $2^r - 1 + j$; its children are the $2j$-th and $(2j+1)$-th nodes of row $r + 1$, at $2^{r+1} - 1 + 2j = 2(2^r - 1 + j) + 1$. That is $2k + 1$. ∎

**1-based arrays.** Many textbooks start at index 1: children $2k$ and $2k + 1$, parent $\\lfloor k/2 \\rfloor$. Same tree, one wasted slot, slightly simpler arithmetic.

**d-ary heaps.** Give every node $d$ children ($dk + 1 … dk + d$). The tree is shorter ($\\log_d n$), so pushes are faster, but each sift-down compares $d$ children. Dijkstra on dense graphs often uses $d = 4$.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 2. Sift up, sift down ═══════════════ */

export const sift: Page = {
  id: 'sift',
  title: 'Sift up, sift down',
  summary: 'Push adds a leaf and lets it climb; pop moves the last leaf to the root and lets it sink. Both walk one path: O(log n).',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Every change to a heap breaks the order promise in exactly one place. Repairing it means walking that one value up or down a single path, never touching the rest of the tree.`,
    },
    {
      t: 'viz',
      algo: 'heap-push',
      caption: 'The new value enters at the next free leaf, then swaps with its parent while it is smaller.',
      ask: [{ at: 'append', nth: 4, q: 'heap-q-push-swaps' }],
    },
    { t: 'check', ids: ['heap-q-push-cost', 'heap-q-push-result'] },
    {
      t: 'viz',
      algo: 'heap-pop',
      caption: 'The root leaves; the last leaf takes its place and sinks, always swapping with the smaller child.',
      ask: [{ at: 'take', nth: 2, q: 'heap-q-pop-moved' }],
    },
    {
      t: 'idea',
      md: '**Sift down picks the smaller child.** Swapping with the larger one would put it above the smaller one and break the rule right there.',
      points: ['push: append, sift up', 'pop: last to root, sift down', 'peek: a[0], O(1)'],
    },
    {
      t: 'code',
      title: 'A min-heap from scratch',
      code: {
        cpp: `struct MinHeap {
    vector<int> a;
    void push(int x) {
        a.push_back(x);
        int i = a.size() - 1;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            swap(a[i], a[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }
    int pop() {                       // assumes a is not empty
        int top = a[0];
        a[0] = a.back(); a.pop_back();
        int i = 0, n = a.size();
        while (true) {
            int c = 2 * i + 1;
            if (c + 1 < n && a[c + 1] < a[c]) c++;   // the smaller child
            if (c >= n || a[i] <= a[c]) break;
            swap(a[i], a[c]); i = c;
        }
        return top;
    }
    int peek() const { return a[0]; }
    bool empty() const { return a.empty(); }
};`,
        java: `class MinHeap {
    private int[] a = new int[16];
    private int n = 0;

    void push(int x) {
        if (n == a.length) a = Arrays.copyOf(a, 2 * n);
        int i = n++;
        a[i] = x;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            int p = (i - 1) / 2, t = a[i]; a[i] = a[p]; a[p] = t; i = p;
        }
    }
    int pop() {                       // assumes n > 0
        int top = a[0];
        a[0] = a[--n];
        int i = 0;
        while (true) {
            int c = 2 * i + 1;
            if (c + 1 < n && a[c + 1] < a[c]) c++;   // the smaller child
            if (c >= n || a[i] <= a[c]) break;
            int t = a[i]; a[i] = a[c]; a[c] = t; i = c;
        }
        return top;
    }
    int peek() { return a[0]; }
    boolean isEmpty() { return n == 0; }
}`,
        python: `class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[(i - 1) // 2] > a[i]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p

    def pop(self):                    # assumes the heap is not empty
        a = self.a
        top = a[0]
        a[0] = a[-1]
        a.pop()
        i, n = 0, len(a)
        while True:
            c = 2 * i + 1
            if c + 1 < n and a[c + 1] < a[c]:
                c += 1                # the smaller child
            if c >= n or a[i] <= a[c]:
                break
            a[i], a[c] = a[c], a[i]
            i = c
        return top`,
        js: `class MinHeap {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a;
        a.push(x);
        let i = a.length - 1;
        while (i > 0 && a[(i - 1) >> 1] > a[i]) {
            const p = (i - 1) >> 1;
            [a[i], a[p]] = [a[p], a[i]];
            i = p;
        }
    }
    pop() {                           // assumes size > 0
        const a = this.a;
        const top = a[0];
        const last = a.pop();
        if (a.length) {
            a[0] = last;
            let i = 0;
            for (;;) {
                let c = 2 * i + 1;
                if (c + 1 < a.length && a[c + 1] < a[c]) c++;   // the smaller child
                if (c >= a.length || a[i] <= a[c]) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}`,
        c: `int heap[100000], n = 0;

void push(int x) {
    int i = n++;
    heap[i] = x;
    while (i > 0 && heap[(i - 1) / 2] > heap[i]) {
        int p = (i - 1) / 2, t = heap[i];
        heap[i] = heap[p]; heap[p] = t; i = p;
    }
}

int pop(void) {                       /* assumes n > 0 */
    int top = heap[0];
    heap[0] = heap[--n];
    int i = 0;
    for (;;) {
        int c = 2 * i + 1;
        if (c + 1 < n && heap[c + 1] < heap[c]) c++;   /* the smaller child */
        if (c >= n || heap[i] <= heap[c]) break;
        int t = heap[i]; heap[i] = heap[c]; heap[c] = t; i = c;
    }
    return top;
}`,
      },
    },
    { t: 'check', ids: ['heap-q-pop-child', 'heap-q-pop-order', 'heap-q-max-flip'] },
    {
      t: 'deeper',
      title: 'Counting comparisons',
      blocks: [
        {
          t: 'md',
          md: `Sift up makes at most one comparison per level, so at most $\\lfloor \\log_2 n \\rfloor$. Sift down makes two per level (which child is smaller, then parent against it), so about $2\\log_2 n$.

**Floyd's trick** for pop: sink the hole all the way to a leaf choosing the smaller child (one comparison per level), drop the last value there, and sift it up. Since the last value usually belongs near the bottom, this saves almost half the comparisons on average. Heapsort implementations use it.

**Inserting is O(1) on average.** A random value climbs only about 1.6 levels on average, because most of the tree lives in its bottom rows.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 3. Build-heap in O(n) ═══════════════ */

export const buildHeap: Page = {
  id: 'build-heap',
  title: 'Build-heap in O(n)',
  summary: 'Turning an array into a heap does not need n pushes: sifting down from the last parent backwards takes linear time.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `You have all n values at once. Pushing them one by one costs O(n log n). There is a faster way, and it is what \`heapq.heapify\` and C++'s \`make_heap\` do.`,
    },
    {
      t: 'viz',
      algo: 'heap-build',
      caption: 'Leaves are already heaps. Each parent, processed from the bottom up, joins two heaps with one sift-down.',
      ask: [{ at: 'start', nth: 4, q: 'heap-q-build-swaps' }],
    },
    {
      t: 'idea',
      md: '**Bottom-up is cheap because most nodes are near the bottom.** Half the nodes are leaves (no work), a quarter sink at most 1 level, an eighth at most 2… The total is under n swaps.',
      points: ['start at ⌊n/2⌋ − 1, go down to 0', 'each step: sift down', 'O(n) total, in place'],
    },
    { t: 'check', ids: ['heap-q-build-start', 'heap-q-build-cost'] },
    {
      t: 'viz',
      algo: 'heap-build-push',
      caption: 'Pushing decreasing values one by one: every value climbs to the root.',
    },
    { t: 'check', ids: ['heap-q-build-why-down', 'heap-q-build-result'] },
    {
      t: 'deeper',
      title: 'The O(n) proof',
      blocks: [
        {
          t: 'md',
          md: `A node at height $h$ (leaves have $h = 0$) sinks at most $h$ levels. A heap of $n$ nodes has at most $\\lceil n / 2^{h+1} \\rceil$ nodes of height $h$. So the total work is at most

$$\\sum_{h \\ge 0} \\frac{n}{2^{h+1}} \\cdot h = \\frac{n}{2} \\sum_{h \\ge 0} \\frac{h}{2^h} = \\frac{n}{2} \\cdot 2 = n.$$

Pushing one by one is the opposite: most nodes are deep, and a pushed value may climb its full depth, so the worst case is $\\Theta(n \\log n)$ (sorted decreasing input for a min-heap).`,
        },
      ],
    },
  ],
}

/* ═══════════════ 4. Heapsort ═══════════════ */

export const heapsort: Page = {
  id: 'heapsort',
  title: 'Heapsort',
  summary: 'Build a max-heap, then repeatedly swap the top to the end and sift down. O(n log n) in every case, in place.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `A heap hands out values in order, one pop at a time. Do that inside the same array, putting each popped maximum at the end, and you have a sort that needs no extra memory and has no bad inputs.`,
    },
    {
      t: 'viz',
      algo: 'heap-sort',
      caption: 'The sorted part grows from the right; the heap shrinks on the left.',
      ask: [{ at: 'swap', nth: 2, q: 'heap-q-sort-next' }],
    },
    {
      t: 'idea',
      md: '**Max-heap for ascending order.** The largest value belongs at the end, and a max-heap gives it first. Each round places one value for good.',
      points: ['O(n log n) worst case', 'O(1) extra memory', 'not stable'],
    },
    { t: 'check', ids: ['heap-q-sort-heap-kind', 'heap-q-sort-compare', 'heap-q-sort-stable'] },
    {
      t: 'deeper',
      title: 'Why libraries still prefer other sorts',
      blocks: [
        {
          t: 'md',
          md: `Heapsort jumps around the array ($i \\to 2i + 1$), so it uses the CPU cache poorly and is usually 2–3 times slower than a good quicksort in practice. That is why C++'s \`std::sort\` is **introsort**: quicksort that switches to heapsort only when the recursion gets too deep, keeping the O(n log n) guarantee without paying heapsort's constant most of the time.

**Partial sorting.** If you only need the k smallest in order, build a heap (O(n)) and pop k times (O(k log n)). C++'s \`std::partial_sort\` uses a heap this way.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 5. Priority queues in five languages ═══════════════ */

export const priorityQueues: Page = {
  id: 'priority-queues',
  title: 'Priority queues in five languages',
  summary: 'Every language has a heap built in (except JavaScript and C). Learn the defaults, the min/max traps, and how to delete or update entries.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `In interviews and contests you rarely write a heap: you call the library. The traps are in the defaults. C++ gives you a max-heap, Java and Python a min-heap.`,
    },
    {
      t: 'viz',
      algo: 'heap-pq-ops',
      caption: 'Numbers push, dashes pop. The root is always the smallest value still waiting.',
      ask: [{ at: 'push', nth: 5, q: 'heap-q-pq-pop' }],
    },
    {
      t: 'code',
      title: 'Min-heap, max-heap and pairs in each language',
      code: {
        cpp: `priority_queue<int> mx;                                   // MAX-heap by default
priority_queue<int, vector<int>, greater<int>> mn;        // min-heap
priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;   // min by first, then second
mn.push(5); mn.top(); mn.pop(); mn.size(); mn.empty();`,
        java: `PriorityQueue<Integer> mn = new PriorityQueue<>();                          // min-heap
PriorityQueue<Integer> mx = new PriorityQueue<>(Collections.reverseOrder());  // max-heap
PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));
mn.add(5); mn.peek(); mn.poll(); mn.size(); mn.isEmpty();`,
        python: `import heapq
mn = []                         # heapq works on a plain list: always a min-heap
heapq.heappush(mn, 5); mn[0]; heapq.heappop(mn)
mx = []                         # max-heap: push negatives
heapq.heappush(mx, -5); -mx[0]
pq = []                         # tuples compare by first item, then second
heapq.heappush(pq, (priority, name))`,
        js: `// No built-in heap: a small generic one with a comparator
class Heap {
    constructor(less = (x, y) => x - y) { this.a = []; this.less = less; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a; a.push(x);
        for (let i = a.length - 1; i > 0;) {
            const p = (i - 1) >> 1;
            if (this.less(a[i], a[p]) >= 0) break;
            [a[i], a[p]] = [a[p], a[i]]; i = p;
        }
    }
    pop() {
        const a = this.a, top = a[0], last = a.pop();
        if (a.length) {
            a[0] = last;
            for (let i = 0;;) {
                let c = 2 * i + 1;
                if (c + 1 < a.length && this.less(a[c + 1], a[c]) < 0) c++;
                if (c >= a.length || this.less(a[c], a[i]) >= 0) break;
                [a[i], a[c]] = [a[c], a[i]]; i = c;
            }
        }
        return top;
    }
}
const mx = new Heap((x, y) => y - x);   // max-heap`,
        c: `/* No library heap: keep an array and the push/pop from "Sift up, sift down".
   For a max-heap flip the two comparisons; for pairs compare a struct field. */
struct E { int key, id; };
int less(struct E x, struct E y) { return x.key < y.key || (x.key == y.key && x.id < y.id); }`,
      },
    },
    { t: 'check', ids: ['heap-q-pq-cpp-default', 'heap-q-pq-python-max', 'heap-q-pq-ties'] },
    {
      t: 'viz',
      algo: 'heap-update-key',
      caption: 'Changing one key breaks the rule in one place: sift that entry up or down.',
      ask: [{ at: 'up', nth: 1, q: 'heap-q-update-where' }],
    },
    {
      t: 'viz',
      algo: 'heap-window-max',
      caption: 'Library heaps cannot delete from the middle. Store indices and discard stale tops lazily.',
      ask: [{ at: 'push', nth: 4, q: 'heap-q-window-stale' }],
    },
    {
      t: 'idea',
      md: '**Lazy deletion.** Mark an entry dead (or check its index) and skip it when it reaches the top. Each entry is still pushed and popped once.',
      points: ['C++ set / Java TreeSet if you need real deletes', 'decrease-key: push again, skip outdated copies', 'Dijkstra uses exactly this'],
    },
    { t: 'check', ids: ['heap-q-pq-delete', 'heap-q-pq-search'] },
  ],
}
