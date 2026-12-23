import type { Page } from '../../../types'

/* Heaps — lessons 6 to 11: top-k, k-way merge, running median, scheduling, cheatsheet, chapter test. */

/* ═══════════════ 6. Top-k ═══════════════ */

export const topK: Page = {
  id: 'top-k',
  title: 'Top-k',
  summary: 'To keep the k largest, hold a min-heap of size k: its root is the weakest member and the only one that can be pushed out.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `"The 10 best scores out of a million." Sorting everything costs O(n log n) and needs all the data at once. A heap of just k entries does it in one pass, even on a stream that never ends.`,
    },
    {
      t: 'viz',
      algo: 'heap-topk',
      caption: 'A min-heap of the k largest so far. A new value only gets in by beating the root.',
      ask: [{ at: 'skip', nth: 1, q: 'heap-q-topk-next' }],
    },
    {
      t: 'idea',
      md: '**Opposite heap, on purpose.** For the k *largest*, keep a *min*-heap: the root is the k-th largest so far, the bar every newcomer must clear. For the k smallest, keep a max-heap.',
      points: ['O(n log k) time, O(k) memory', 'root = the k-th largest', 'works on streams'],
    },
    { t: 'check', ids: ['heap-q-topk-kind', 'heap-q-topk-cost', 'heap-q-topk-kth'] },
    {
      t: 'code',
      title: 'K-th largest element',
      code: {
        cpp: `int kthLargest(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> h;   // min-heap of the k largest
    for (int x : a) {
        if ((int)h.size() < k) h.push(x);
        else if (x > h.top()) { h.pop(); h.push(x); }
    }
    return h.top();
}`,
        java: `static int kthLargest(int[] a, int k) {
    PriorityQueue<Integer> h = new PriorityQueue<>();   // min-heap of the k largest
    for (int x : a) {
        if (h.size() < k) h.add(x);
        else if (x > h.peek()) { h.poll(); h.add(x); }
    }
    return h.peek();
}`,
        python: `import heapq

def kth_largest(a, k):
    h = []                                  # min-heap of the k largest
    for x in a:
        if len(h) < k:
            heapq.heappush(h, x)
        elif x > h[0]:
            heapq.heapreplace(h, x)         # pop the root and push x in one sift
    return h[0]`,
        js: `function kthLargest(a, k) {
    const h = new Heap((x, y) => x - y);    // min-heap of the k largest (Heap from lesson 5)
    for (const x of a) {
        if (h.size < k) h.push(x);
        else if (x > h.peek()) { h.pop(); h.push(x); }
    }
    return h.peek();
}`,
        c: `/* h[0 .. sz-1] is a min-heap; siftDown(h, sz, i) as in "Sift up, sift down" */
int kthLargest(const int *a, int n, int k, int *h) {
    int sz = 0;
    for (int i = 0; i < n; i++) {
        if (sz < k) push(h, &sz, a[i]);
        else if (a[i] > h[0]) { h[0] = a[i]; siftDown(h, sz, 0); }   /* replace the root */
    }
    return h[0];
}`,
      },
    },
    {
      t: 'viz',
      algo: 'heap-topk-freq',
      caption: 'Top-k by a score: count first, then keep the k best counts in a min-heap keyed by count.',
      ask: [{ at: 'push', nth: 4, q: 'heap-q-freq-evict' }],
    },
    { t: 'check', ids: ['heap-q-freq-key', 'heap-q-topk-closest'] },
    {
      t: 'deeper',
      title: 'Quickselect, and when the heap still wins',
      blocks: [
        {
          t: 'md',
          md: `**Quickselect** partitions like quicksort but recurses into one side only: O(n) on average for the k-th element, O(n²) in the worst case (median-of-medians fixes that, at a large constant). It needs the whole array in memory and rearranges it.

**The heap wins** when data arrives as a stream, when k is tiny compared with n, when you must not modify the input, or when you need the top k *in order* at the end (pop the heap: O(k log k)).

**Bucket counting.** For top-k frequent with counts at most n, put each value in bucket[count] and read buckets from the top: O(n).`,
        },
      ],
    },
  ],
}

/* ═══════════════ 7. k-way merge ═══════════════ */

export const kWayMerge: Page = {
  id: 'k-way-merge',
  title: 'k-way merge',
  summary: 'Merge k sorted lists by keeping one front from each in a heap. The heap never holds more than k entries.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Merging two sorted lists needs one comparison per step. With k lists, comparing all k fronts every step costs O(k). A heap of the fronts picks the smallest in O(log k).`,
    },
    {
      t: 'viz',
      algo: 'heap-kmerge',
      caption: 'Each entry remembers its list. Popping a value pushes the next value of the same list.',
      ask: [{ at: 'pop', nth: 1, q: 'heap-q-kmerge-next' }],
    },
    {
      t: 'idea',
      md: '**One representative per list.** The smallest remaining value overall must be the front of some list, so the heap of fronts always holds the answer.',
      points: ['entry = (value, list, position)', 'O(N log k) for N values in total', 'memory O(k)'],
    },
    { t: 'check', ids: ['heap-q-kmerge-cost', 'heap-q-kmerge-size'] },
    {
      t: 'code',
      title: 'Merge k sorted arrays',
      code: {
        cpp: `vector<int> mergeK(const vector<vector<int>>& L) {
    using E = tuple<int, int, int>;                      // value, list, position
    priority_queue<E, vector<E>, greater<E>> h;
    for (int i = 0; i < (int)L.size(); i++)
        if (!L[i].empty()) h.push({L[i][0], i, 0});
    vector<int> out;
    while (!h.empty()) {
        auto [v, i, j] = h.top(); h.pop();
        out.push_back(v);
        if (j + 1 < (int)L[i].size()) h.push({L[i][j + 1], i, j + 1});
    }
    return out;
}`,
        java: `static List<Integer> mergeK(int[][] L) {
    PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));
    for (int i = 0; i < L.length; i++)
        if (L[i].length > 0) h.add(new int[]{L[i][0], i, 0});   // value, list, position
    List<Integer> out = new ArrayList<>();
    while (!h.isEmpty()) {
        int[] e = h.poll();
        out.add(e[0]);
        int i = e[1], j = e[2] + 1;
        if (j < L[i].length) h.add(new int[]{L[i][j], i, j});
    }
    return out;
}`,
        python: `import heapq

def merge_k(lists):
    h = [(l[0], i, 0) for i, l in enumerate(lists) if l]   # value, list, position
    heapq.heapify(h)
    out = []
    while h:
        v, i, j = heapq.heappop(h)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(h, (lists[i][j + 1], i, j + 1))
    return out
# heapq.merge(*lists) does the same lazily`,
        js: `function mergeK(L) {
    const h = new Heap((x, y) => x[0] - y[0]);           // [value, list, position]
    L.forEach((l, i) => { if (l.length) h.push([l[0], i, 0]); });
    const out = [];
    while (h.size) {
        const [v, i, j] = h.pop();
        out.push(v);
        if (j + 1 < L[i].length) h.push([L[i][j + 1], i, j + 1]);
    }
    return out;
}`,
        c: `typedef struct { int v, list, pos; } E;
/* a min-heap of E ordered by v: pushE / popE like the int version */
int mergeK(int **L, const int *len, int k, int *out, E *h) {
    int sz = 0, n = 0;
    for (int i = 0; i < k; i++) if (len[i]) pushE(h, &sz, (E){L[i][0], i, 0});
    while (sz) {
        E e = popE(h, &sz);
        out[n++] = e.v;
        if (e.pos + 1 < len[e.list]) pushE(h, &sz, (E){L[e.list][e.pos + 1], e.list, e.pos + 1});
    }
    return n;
}`,
      },
    },
    {
      t: 'viz',
      algo: 'heap-pairs',
      caption: 'The same idea on a grid of sums: a[i] + b[j] is sorted along each row, so each row is a list.',
      ask: [{ at: 'pop', nth: 3, q: 'heap-q-pairs-next' }],
    },
    { t: 'check', ids: ['heap-q-pairs-start', 'heap-q-matrix-kth'] },
    {
      t: 'deeper',
      title: 'External sorting',
      blocks: [
        {
          t: 'md',
          md: `A 100 GB file does not fit in 8 GB of memory. **External merge sort** reads 8 GB at a time, sorts it, and writes a sorted "run" to disk: about 13 runs. Then a 13-way heap merge streams through all runs at once, reading each in large blocks. Databases sort big tables and build indexes exactly like this, and so do tools like GNU \`sort\`.

**Tournament (loser) trees** replace the heap in serious implementations: each step needs exactly $\\lceil\\log_2 k\\rceil$ comparisons instead of up to $2\\log_2 k$.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 8. Running median ═══════════════ */

export const runningMedian: Page = {
  id: 'running-median',
  title: 'Running median',
  summary: 'Two heaps split the values in half: a max-heap of the smaller half, a min-heap of the larger. The median sits on their tops.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A stream of prices arrives and after every one you must report the median. Re-sorting each time is O(n log n) per value. Two heaps make it O(log n) per value and O(1) per query.`,
    },
    {
      t: 'viz',
      algo: 'heap-median',
      caption: 'Left: max-heap of the smaller half. Right: min-heap of the larger half. The tops face each other.',
      ask: [{ at: 'lo', nth: 3, q: 'heap-q-median-move' }],
    },
    {
      t: 'idea',
      md: '**Two invariants.** Every value on the left ≤ every value on the right, and the left holds the same number or one more. Then the median is the left top (odd count) or the average of both tops (even).',
      points: ['add: push to one side', 'rebalance: move one top across', 'query: O(1)'],
    },
    { t: 'check', ids: ['heap-q-median-heaps', 'heap-q-median-value', 'heap-q-median-cost'] },
    {
      t: 'code',
      title: 'Median finder',
      code: {
        cpp: `struct MedianFinder {
    priority_queue<int> lo;                              // max-heap: smaller half
    priority_queue<int, vector<int>, greater<int>> hi;   // min-heap: larger half
    void add(int x) {
        if (lo.empty() || x <= lo.top()) lo.push(x); else hi.push(x);
        if (lo.size() > hi.size() + 1) { hi.push(lo.top()); lo.pop(); }
        else if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    double median() const {
        return lo.size() > hi.size() ? lo.top() : (lo.top() + (double)hi.top()) / 2;
    }
};`,
        java: `class MedianFinder {
    PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());  // smaller half
    PriorityQueue<Integer> hi = new PriorityQueue<>();                            // larger half
    void add(int x) {
        if (lo.isEmpty() || x <= lo.peek()) lo.add(x); else hi.add(x);
        if (lo.size() > hi.size() + 1) hi.add(lo.poll());
        else if (hi.size() > lo.size()) lo.add(hi.poll());
    }
    double median() {
        return lo.size() > hi.size() ? lo.peek() : (lo.peek() + (double) hi.peek()) / 2;
    }
}`,
        python: `import heapq

class MedianFinder:
    def __init__(self):
        self.lo = []                         # smaller half, stored negated (max-heap)
        self.hi = []                         # larger half (min-heap)

    def add(self, x):
        if not self.lo or x <= -self.lo[0]:
            heapq.heappush(self.lo, -x)
        else:
            heapq.heappush(self.hi, x)
        if len(self.lo) > len(self.hi) + 1:
            heapq.heappush(self.hi, -heapq.heappop(self.lo))
        elif len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2`,
        js: `class MedianFinder {
    constructor() {
        this.lo = new Heap((x, y) => y - x);   // max-heap: smaller half
        this.hi = new Heap((x, y) => x - y);   // min-heap: larger half
    }
    add(x) {
        if (!this.lo.size || x <= this.lo.peek()) this.lo.push(x); else this.hi.push(x);
        if (this.lo.size > this.hi.size + 1) this.hi.push(this.lo.pop());
        else if (this.hi.size > this.lo.size) this.lo.push(this.hi.pop());
    }
    median() {
        return this.lo.size > this.hi.size ? this.lo.peek() : (this.lo.peek() + this.hi.peek()) / 2;
    }
}`,
        c: `/* lo is a max-heap (store -x in a min-heap), hi a min-heap; push/pop as before */
void add(int x) {
    if (nlo == 0 || x <= -lo[0]) push(lo, &nlo, -x); else push(hi, &nhi, x);
    if (nlo > nhi + 1) push(hi, &nhi, -pop(lo, &nlo));
    else if (nhi > nlo) push(lo, &nlo, -pop(hi, &nhi));
}

double median(void) {
    return nlo > nhi ? -lo[0] : (-lo[0] + (double)hi[0]) / 2;
}`,
      },
    },
    { t: 'check', ids: ['heap-q-median-window'] },
    {
      t: 'deeper',
      title: 'Any percentile, and sliding windows',
      blocks: [
        {
          t: 'md',
          md: `**Other percentiles.** For the 90th percentile keep the left heap at 90% of the values instead of half. The same two-heap structure tracks any fixed rank.

**Sliding window median.** Values also leave the window. Library heaps cannot delete, so use lazy deletion (a map of "to delete" counts, cleaned when they reach a top) while tracking the *real* sizes, or use two ordered multisets, which delete directly in O(log n).

**Order-statistics trees** (a BST with subtree sizes) answer "the k-th smallest" for any k, but the two heaps are simpler and faster when only the median matters.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 9. Scheduling with heaps ═══════════════ */

export const scheduling: Page = {
  id: 'scheduling',
  title: 'Scheduling with heaps',
  summary: 'Rooms, CPUs and greedy merges: whenever the next decision depends on "what finishes first" or "what is cheapest now", a heap answers it.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Interviewers love scheduling: meeting rooms, task servers, CPU queues. Under the stories hides one pattern: sort by time, and keep the active things in a heap ordered by when they end.`,
    },
    {
      t: 'viz',
      algo: 'heap-rooms',
      caption: 'The heap holds the end time of each busy room. Its root is the room that frees up first.',
      ask: [{ at: 'new', nth: 4, q: 'heap-q-rooms-next' }],
    },
    {
      t: 'idea',
      md: '**Free the earliest-ending room first.** Before placing a meeting, pop every room whose meeting has ended. The heap size is then the number of rooms in use; its largest value over time is the answer.',
      points: ['sort by start', 'heap of end times', 'answer = the most rooms at once'],
    },
    { t: 'check', ids: ['heap-q-rooms-touch', 'heap-q-rooms-why'] },
    {
      t: 'viz',
      algo: 'heap-sjf',
      caption: 'Tasks arrive over time. Whenever the CPU is free, it runs the shortest task waiting.',
      ask: [{ at: 'arrive', nth: 2, q: 'heap-q-sjf-next' }],
    },
    { t: 'check', ids: ['heap-q-sjf-key'] },
    {
      t: 'viz',
      algo: 'heap-ropes',
      caption: 'Joining two ropes costs their total length. Always join the two shortest.',
      ask: [{ at: 'merge', nth: 1, q: 'heap-q-ropes-next' }],
    },
    {
      t: 'idea',
      md: '**Greedy + heap.** When the cheapest choice now is always safe, a min-heap serves it in O(log n). Huffman coding is the same algorithm as the ropes, with letter frequencies.',
      points: ['ropes = Huffman', 'task servers: two heaps (free, busy)', 'Dijkstra: heap of distances'],
    },
    { t: 'check', ids: ['heap-q-ropes-cost', 'heap-q-sched-pick'] },
    {
      t: 'deeper',
      title: 'Why "two shortest first" is optimal',
      blocks: [
        {
          t: 'md',
          md: `Draw the joins as a binary tree with the ropes as leaves: each rope is paid once for every join above it, so the cost is $\\sum \\text{length} \\times \\text{depth}$. In some optimal tree the two shortest ropes are siblings at the deepest level (swapping a longer rope down there can only raise the cost). Join them, treat the result as one rope, and the same argument applies to the smaller problem. ∎

This is exactly the proof that **Huffman codes** are optimal prefix codes, and the reason ZIP, PNG and JPEG all use Huffman (or its relatives) somewhere inside.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 10. Cheatsheet ═══════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Heaps cheatsheet',
  summary: 'Every heap operation and its cost, the library calls, and the signals that say "use a heap".',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `**Operations** (0-based array: parent ⌊(k − 1)/2⌋, children 2k + 1, 2k + 2)

| Operation | How | Cost |
|---|---|---|
| peek | a[0] | O(1) |
| push | append, sift up | O(log n) |
| pop | last to root, sift down | O(log n) |
| build | sift down from ⌊n/2⌋ − 1 to 0 | O(n) |
| change a key | sift up or down | O(log n) |
| search, delete any | not supported: lazy delete | O(n) / amortised |`,
    },
    {
      t: 'md',
      md: `| Language | Min-heap | Max-heap |
|---|---|---|
| C++ | \`priority_queue<int, vector<int>, greater<int>>\` | \`priority_queue<int>\` (default) |
| Java | \`new PriorityQueue<>()\` (default) | \`new PriorityQueue<>(Collections.reverseOrder())\` |
| Python | \`heapq\` on a list (default) | push \`-x\` |
| JS, C | write one (lesson 2) | flip the comparison |`,
    },
    {
      t: 'md',
      md: `| Pattern | Heap | Cost |
|---|---|---|
| k largest | min-heap of size k | O(n log k) |
| merge k sorted | heap of fronts | O(N log k) |
| running median | max-heap + min-heap | O(log n) per value |
| rooms, servers | heap of end times | O(n log n) |
| cheapest join | min-heap, take two | O(n log n) |`,
    },
    {
      t: 'idea',
      md: '**Traps:** C++ default is a max-heap; for the k largest you need a *min*-heap; Python tuples with uncomparable second items; forgetting to skip stale entries after lazy deletion.',
      points: ['"k-th", "top k", "closest k" → heap of size k', '"next to finish", "earliest" → heap of times', '"median of a stream" → two heaps'],
    },
    { t: 'check', ids: ['heap-q-cheat-pick', 'heap-q-cheat-cost', 'heap-q-cheat-trap'] },
  ],
}

/* ═══════════════ 11. Chapter test ═══════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: heaps and priority queues',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on to tries.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Twenty questions from every lesson, mixed. Work them on paper first; each explanation says which lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'heap-t-parent', 'heap-t-valid', 'heap-t-leaves', 'heap-t-push', 'heap-t-pop',
        'heap-t-build', 'heap-t-build-cost', 'heap-t-sort-pass', 'heap-t-sort-props', 'heap-t-cpp',
        'heap-t-decrease', 'heap-t-kth', 'heap-t-topk-size', 'heap-t-kmerge', 'heap-t-median',
        'heap-t-median-sizes', 'heap-t-rooms', 'heap-t-ropes', 'heap-t-second', 'heap-t-pattern',
      ],
    },
  ],
}
