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
      t: 'why',
      problem: 'A national exam has a million candidates. The website shows the 10 best scores, while results are still coming in.',
      first: 'Sort all million scores, and take the first ten.',
      hurts: 'That is about 20 million comparisons, and you must wait until the last score has arrived.',
      idea: 'Keep a **list of ten** only. A new score needs to beat just one of them: the weakest. So have the weakest on top, ready to leave.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Top k', md: 'The k best items.' },
        { term: 'Stream', md: 'Data that arrives one by one, perhaps without end.' },
        { term: 'The bar', md: 'The weakest of the current best k. A newcomer has to pass it.' },
        { term: 'k-th largest', md: 'That bar, at the end.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-bar',
      caption: 'Who sits next to the door? Count how many must be asked.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does sorting do too much?', md: 'It orders 999,990 scores that will never be shown.' },
        { ask: 'What must I keep while scores come in?', md: 'The best ten so far. A score outside them can never come back in.' },
        { ask: 'What do I ask when a new one arrives?', md: '"Does it beat the weakest of the ten?" Nothing else.' },
        { ask: 'So who should be easy to find?', md: 'The weakest. That is why the heap for the **largest** ten has the **smallest** on top. It looks odd, and it is the point.' },
        { ask: 'So what is the method?', md: 'A heap of size k with the weakest on top: push, and pop when it has k + 1. O(n log k): **top-k**.' },
      ],
    },
    {
      t: 'steps',
      title: 'The best 3 of 5 9 2 7 8 1',
      items: [
        { title: '5 9 2', md: 'Everybody gets in. The weakest is 2.' },
        { title: '7', md: '7 > 2: out goes 2. Now 5 7 9, and the bar is 5.' },
        { title: '8', md: '8 > 5: out goes 5. Now 7 8 9, and the bar is 7.' },
        { title: '1', md: '1 < 7: it does not get in. One comparison, and nothing changes.' },
        { title: 'Result', md: '7 8 9. The top of the heap, 7, is the 3rd largest.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'The 2nd largest',
          ask: 'Values 6 1 8 7. Keep a heap of size 2.',
          work: ['6; then 1 6.', '8 comes, 1 leaves: 6 8. 7 comes, 6 leaves: 7 8.'],
          answer: 'the top is 7',
        },
        {
          title: 'Two smallest',
          ask: 'Which heap do you keep for the 2 smallest of 5 3 9 1?',
          work: ['The weakest is now the largest of the two: a max-heap.', '5 3; 9 is not better; 1 comes, 5 leaves.'],
          answer: 'max-heap, result 3 1',
        },
        {
          title: 'Most frequent',
          ask: 'a b a c a b: the 1 most frequent letter?',
          work: ['Count first: a 3, b 2, c 1.', 'Then top-k over the counts.'],
          answer: 'a',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Trending words', md: 'Count each word first, then keep the k largest counts.' },
        { place: 'Nearest places', md: 'The 5 closest restaurants: keep the 5 smallest distances, with the largest of them on top.' },
        { place: 'Search engines', md: 'Of many matching pages, only the best page of results is wanted.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Say it aloud',
      md: '"I keep the best k, so I must be able to throw out the **worst** of them quickly." That sentence tells you which heap to take.',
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
      t: 'why',
      problem: 'Fifty shops send their sales of the day, each list sorted by time. You need one list for the whole company.',
      first: 'Look at the first entry of all 50 lists, take the earliest, and repeat.',
      hurts: 'With 1,000,000 entries that is about 50 million looks. In each round, 49 of the 50 first entries are the same as before.',
      idea: 'Remember them in a heap. When one entry leaves, only **one new entry** comes in, from the same shop. That costs about 6 steps instead of 50.',
    },
    {
      t: 'terms',
      items: [
        { term: 'k-way merge', md: 'Joining k sorted lists into one sorted list.' },
        { term: 'Front', md: 'The first entry of a list that has not been taken yet.' },
        { term: 'N', md: 'The number of entries in all lists together.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-shops',
      caption: 'Only the shop that has just given a sale sends a new one.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Who can be the first of all?', md: 'Only the first of some list, because each list is sorted. So 50 candidates, not a million.' },
        { ask: 'After taking one, how many candidates change?', md: 'One. The next entry of the same list comes in, 49 stay.' },
        { ask: 'Why compare all 50 again?', md: 'No reason. I want a structure that keeps 50 values, gives the smallest, and takes in one new.' },
        { ask: 'Which one does that?', md: 'A heap. And each entry must say from which list it came, or I do not know who sends the next.' },
        { ask: 'So what is the method?', md: 'A heap with one entry (value, list, position) per list: **k-way merge**, O(n log k).' },
      ],
    },
    {
      t: 'steps',
      title: 'Merge A = 1 5, B = 2 6 and C = 3 4',
      items: [
        { title: 'Fill the heap', md: 'The three fronts: 1 (A), 2 (B), 3 (C).' },
        { title: 'Take 1', md: 'It came from A, so A offers its next: 5. Heap: 2, 3, 5.' },
        { title: 'Take 2, then 3', md: 'B offers 6, then C offers 4. Heap: 4, 5, 6.' },
        { title: 'Take 4, 5, 6', md: 'No list has anything left. The result: 1 2 3 4 5 6.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Three lists',
          ask: '1 4, 2 2 and 3. What does the heap hold after two values were taken?',
          work: ['Fronts: 1 2 3. Take 1, 4 comes: 2 3 4.', 'Take 2, the other 2 comes: 2 3 4.'],
          answer: '2 3 4',
        },
        {
          title: 'Smallest sums',
          ask: 'A = 1 7, B = 2 5. The two smallest sums of one from each?',
          work: ['Start: 1 + 2 = 3.', 'Next to it: 1 + 5 = 6 and 7 + 2 = 9.'],
          answer: '3 and 6',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Sorting huge files', md: 'Sort parts that fit into memory, write them out, then merge the parts.' },
        { place: 'Log viewers', md: 'Logs of many machines are shown as one timeline.' },
        { place: 'Social feeds', md: 'The newest posts of everyone you follow, joined by time.' },
      ],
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
      t: 'why',
      problem: 'A flat costs 40, others 42, 45, 48 and 900 lakh. The average says 215, which describes none of them. The middle value, 45, does. New flats are listed every minute.',
      first: 'Keep all prices sorted, and read the middle one.',
      hurts: 'Reading is quick. But each new price must be squeezed into the sorted list, and up to n prices move.',
      idea: 'Only the **middle** matters. Cut the prices into a lower half and an upper half, and keep the two values that face each other at the cut on top of two heaps.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Median', md: 'The middle value when all are sorted. With an even count, the average of the two in the middle.' },
        { term: 'Lower half', md: 'A max-heap: its largest is on top.' },
        { term: 'Upper half', md: 'A min-heap: its smallest is on top.' },
        { term: 'Rebalance', md: 'Move one value across, so that the halves stay equally large.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-flats',
      caption: 'Watch the cut. Only the two values beside it are used.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Which values does the median need?', md: 'Only the one or two in the middle. All others just have to be on the correct side.' },
        { ask: 'So how much order do I need?', md: 'Two groups: lower and upper. Inside a group the order does not matter.' },
        { ask: 'Which member of each group must I reach?', md: 'The largest of the lower one and the smallest of the upper one: those that face each other.' },
        { ask: 'Which structure gives that?', md: 'A max-heap for the lower half and a min-heap for the upper half.' },
        { ask: 'What keeps it true?', md: 'A new value goes to its side, then one may move across so that the sizes differ by at most 1: the **two-heap median**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Add 5, 2, 8, 9',
      items: [
        { title: '5', md: 'Lower half: 5. Upper half: empty. The median is 5.' },
        { title: '2', md: 'It belongs to the lower half, which now has two and the other none. Move 5 across. Lower: 2. Upper: 5. Median: 3.5.' },
        { title: '8', md: 'Upper half: 5 8. One too many, so 5 goes back. Lower: 2 5. Upper: 8. Median: 5.' },
        { title: '9', md: 'Upper half: 8 9. Both have two. Median: (5 + 8) / 2 = 6.5.' },
        { title: 'Check', md: 'Sorted: 2 5 8 9. The middle two are 5 and 8.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Three numbers',
          ask: '7, 1, 4 arrive. The median after each?',
          work: ['7: 7.', '1 and 7: (1 + 7) / 2 = 4.', '1 4 7: 4.'],
          answer: '7, 4, 4',
        },
        {
          title: 'Who moves across?',
          ask: 'Lower: 2 5, upper: 8. Now 4 arrives. What happens?',
          work: ['4 < 5: it goes to the lower half: 2 4 5.', 'Sizes 3 and 1: the largest, 5, moves across.'],
          answer: 'lower 2 4, upper 5 8; median 4.5',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Salaries and house prices', md: 'The median is reported because a few extreme values do not pull it.' },
        { place: 'Response times', md: 'Servers watch the median and the 95th percentile. The same idea works with the cut in another place.' },
      ],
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
      t: 'why',
      problem: 'A college has a list of classes with start and end times. How many rooms does it need, so that no two classes meet in one room?',
      first: 'For each class, check every room for one that is free.',
      hurts: 'With 10,000 classes and hundreds of rooms that is millions of checks. Nearly all of them ask about rooms that are still busy.',
      idea: 'Only one room matters: the one that **gets free first**. If even that one is busy, all are. A heap of end times has it on top.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Interval', md: 'A start time and an end time.' },
        { term: 'Overlap', md: 'Two intervals that share some time.' },
        { term: 'End-time heap', md: 'The end times of all busy rooms, the earliest on top.' },
        { term: 'Greedy', md: 'Always taking the choice that is best right now.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-rooms',
      caption: 'Each class asks one room only: the one that gets free first.',
    },
    {
      t: 'think',
      items: [
        { ask: 'In which order should I decide?', md: 'As the day runs: by start time. Then all earlier classes already have their rooms.' },
        { ask: 'Which room should a new class ask?', md: 'Any free one will do. If the room that ends first is still busy, all others are too.' },
        { ask: 'So what do I need from the rooms?', md: 'Only the earliest end. Then replace it by the new end.' },
        { ask: 'Which structure is that?', md: 'A min-heap of end times. Its size is the number of rooms in use.' },
        { ask: 'So what is the method?', md: '**Sort by start, keep the running ones in a heap by end.** The same pattern plans processors, servers and machines.' },
      ],
    },
    {
      t: 'steps',
      title: 'Classes 9–11, 9:30–10, 10–12, 10:30–11:30',
      items: [
        { title: '9–11', md: 'No room yet. Open room 1. Ends: 11.' },
        { title: '9:30–10', md: 'The earliest end is 11, which is too late. Open room 2. Ends: 10, 11.' },
        { title: '10–12', md: 'The earliest end is 10. That room is free. Use it again. Ends: 11, 12.' },
        { title: '10:30–11:30', md: 'The earliest end is 11, still busy. Open room 3. Ends: 11, 11:30, 12.' },
        { title: 'Answer', md: '3 rooms. At 10:30 three classes really are running at once.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Two rooms?',
          ask: 'Classes 1–4, 2–3, 3–5. How many rooms?',
          work: ['1–4: room 1. 2–3: the earliest end is 4, so room 2.', '3–5: the earliest end is 3, room 2 again.'],
          answer: '2',
        },
        {
          title: 'Join ropes cheaply',
          ask: 'Ropes 2 3 4. Joining costs the sum of both lengths. The cheapest total?',
          work: ['Join the two shortest: 2 + 3 = 5.', 'Then 5 + 4 = 9.'],
          answer: '5 + 9 = 14',
        },
        {
          title: 'The shortest job first',
          ask: 'At time 0 the jobs A (5) and B (2) wait. Which first, and what is the average waiting time?',
          work: ['B first: B waits 0, A waits 2.'],
          answer: 'B; average 1 instead of 2.5',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Cloud servers', md: 'Each new task goes to the machine that gets free first.' },
        { place: 'Trains', md: '"How many platforms does the station need?" is the same question.' },
        { place: 'Data compression', md: 'Huffman coding joins the two rarest symbols again and again, like the ropes below.' },
      ],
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
