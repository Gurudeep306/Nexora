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
      t: 'why',
      problem: 'Patients arrive all night, each with an urgency number: 1 is the most urgent. Again and again the doctor asks one question only: who is next?',
      first: 'Write everyone on a list. When the doctor is free, read the whole list for the smallest number.',
      hurts: 'With 1,000 waiting, that is 1,000 looks per patient. A list kept sorted answers at once, but each new patient must be squeezed in: up to 1,000 moves.',
      idea: 'The doctor never asks who is 57th. So do not sort everybody. Keep only enough order that **the most urgent is always on top**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Priority queue', md: 'A waiting line where the most important leaves first, not the earliest.' },
        { term: 'Heap', md: 'The usual way to build one: a tree that is only partly sorted.' },
        { term: 'Min-heap, max-heap', md: 'The smallest value on top, or the largest.' },
        { term: 'Complete tree', md: 'Every row is full, and the last one fills from the left, with no gaps.' },
        { term: 'Index', md: 'The position in the array: 0, 1, 2 …' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-story-er',
      caption: 'An emergency room at work. Watch how few people are compared when someone arrives or is called.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What does the doctor need?', md: 'Only the most urgent one. The order among the others is never asked for.' },
        { ask: 'What does full sorting do too much?', md: 'It decides who is 57th before whom is 58th. Nobody uses that, and every newcomer pays for it.' },
        { ask: 'How little order is enough?', md: 'Each one only has to be at least as urgent as the two below. Then nobody can be more urgent than the top.' },
        { ask: 'Which shape is best?', md: 'As low as possible, without gaps. Then a repair takes few steps, and the rows fit into an array.' },
        { ask: 'So what is the structure?', md: 'A tree without gaps in which **parents come before their children**: a **heap**.' },
      ],
    },
    {
      t: 'md',
      md: `## A tree that lives in an array

Because the tree has no gaps, its rows can be written one after another into an array. Then no links are needed: a small calculation tells you who stands above or below whom.`,
    },
    {
      t: 'steps',
      title: 'Read the array 1 3 2 7 4 as a tree',
      items: [
        { title: 'Row by row', md: '1 is on top. 3 and 2 are below it. 7 and 4 are below the 3.' },
        { title: 'Children of index 1', md: '2 · 1 + 1 = 3 and 2 · 1 + 2 = 4. Those cells hold 7 and 4.' },
        { title: 'Parent of index 4', md: '(4 − 1) / 2, rounded down, is 1. That cell holds 3.' },
        { title: 'Is it a heap?', md: '1 ≤ 3, 1 ≤ 2, 3 ≤ 7 and 3 ≤ 4. Yes.' },
        { title: 'Is it sorted?', md: 'No: 3 comes before 2. That is allowed, and it is what makes a heap cheap.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Is it a heap?',
          ask: 'Is 2 4 3 9 5 1 a min-heap?',
          work: ['Index 0: 2 ≤ 4 and 2 ≤ 3.', 'Index 2 holds 3, its child at index 5 holds 1.'],
          answer: 'no, 1 is below 3',
        },
        {
          title: 'Family of index 6',
          ask: 'What are the parent and the children of index 6?',
          work: ['Parent: (6 − 1) / 2, rounded down.', 'Children: 2 · 6 + 1 and 2 · 6 + 2.'],
          answer: 'parent 2, children 13 and 14',
        },
        {
          title: 'Where can the largest be?',
          ask: 'In a min-heap, where must you look for the largest value?',
          work: ['A node with a child is not larger than that child.', 'So only nodes without children.'],
          answer: 'among the leaves, about half of all',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Operating systems', md: 'The next timer to ring is the smallest time, so timers are often kept in a heap.' },
        { place: 'Route planners', md: 'Dijkstra’s algorithm always continues from the nearest place that is not finished.' },
        { place: 'Hospitals and help desks', md: 'Urgent cases go first, whoever came earlier.' },
      ],
    },
    {
      t: 'md',
      md: `**The road through this chapter.** First how a heap repairs itself with few steps. Then how to build one quickly, and sort with it. After that the patterns that interviews love: the best k, merging many lists, the running median, and scheduling.`,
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
      t: 'why',
      problem: 'A new patient comes in, or the top one is called. After each, the heap must be right again.',
      first: 'Sort the whole array after every change.',
      hurts: 'With 1,000 patients that is about 10,000 comparisons, although only **one** value stands in the wrong place.',
      idea: 'Move only that one. Let it climb while it is more urgent than its parent, or sink while a child is more urgent. One path, about 10 steps.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Sift up', md: 'A value climbs: it changes places with its parent.' },
        { term: 'Sift down', md: 'A value sinks: it changes places with its smaller child.' },
        { term: 'Push', md: 'Add a value.' },
        { term: 'Pop', md: 'Take the top value out.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-gap',
      caption: 'Two ideas for the empty top chair. The first one leaves a hole.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Where can a newcomer sit?', md: 'Only at the next free place, or the shape gets a gap. There, only the promise to the parent can be broken.' },
        { ask: 'How do I repair one broken promise?', md: 'Change places with the parent. The other child is fine: it was not better than the old parent.' },
        { ask: 'And then?', md: 'The same question one floor higher. At most as many steps as there are floors.' },
        { ask: 'When the top leaves, who fills the place?', md: 'The last one, because removing it leaves no gap. It is probably too weak, so let it sink.' },
        { ask: 'With which child does it change?', md: 'The better one, because that one must stand above the other. That is **sift up** and **sift down**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Push 1 into the heap 2 3 5 7 4',
      items: [
        { title: 'Next free place', md: 'Index 5, so that the tree keeps its shape. The parent is index 2, which holds 5.' },
        { title: '1 < 5', md: 'Change places. 1 is now at index 2, and its parent is index 0, which holds 2.' },
        { title: '1 < 2', md: 'Change places. 1 is on top. Finished after two steps: 1 3 2 7 4 5.' },
      ],
    },
    {
      t: 'steps',
      title: 'Now pop it again',
      items: [
        { title: 'Take the 1', md: 'The top is empty. The last value, 5, fills it, and the shape is right again: 5 3 2 7 4.' },
        { title: '5 is too large for the top', md: 'Its children are 3 and 2. The **smaller** one, 2, moves up.' },
        { title: '5 has arrived', md: 'It has no children there. The heap is 2 3 5 7 4.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Push 2',
          ask: 'Heap 3 5 4. Push 2.',
          work: ['It goes to index 3, its parent is 5: change.', 'At index 1, its parent is 3: change.'],
          answer: '2 3 4 5',
        },
        {
          title: 'Pop',
          ask: 'Heap 1 3 2 8. Pop once.',
          work: ['The last one, 8, goes to the top: 8 3 2.', 'The smaller child is 2: change.'],
          answer: '2 3 8',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Every priority queue in a library', md: '`push` and `pop` in C++, Java and Python run these two walks.' },
        { place: 'Changing a priority', md: 'If a waiting task becomes more urgent, it sifts up from where it is.' },
      ],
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
      t: 'why',
      problem: 'At the start of a shift, 1,000 patients are already in the room. The heap must be made from all of them at once.',
      first: 'Push them one after another.',
      hurts: 'Each one may climb to the top: up to 9 levels for 1,000 patients. And half of all patients are in the lowest rows, where the climb is longest.',
      idea: 'Work the other way. Leave everyone where they are and let the **parents sink**, starting from the bottom. The many low nodes then have almost no way to go.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Heapify', md: 'Turn any array into a heap.' },
        { term: 'In place', md: 'Inside the same array.' },
        { term: 'Last parent', md: 'Index ⌊n/2⌋ − 1. Everything after it is a leaf.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-stairs',
      caption: 'The last row is the largest. In the first way it walks most, in the second not at all.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Who has to do the most work?', md: 'In a tree without gaps, half of all nodes are in the last row. Their cost decides.' },
        { ask: 'What does pushing ask of them?', md: 'To climb, perhaps all the way to the top. Many nodes, long ways.' },
        { ask: 'What if nodes sink instead?', md: 'The last row cannot sink at all. Only the few near the top have a long way.' },
        { ask: 'In which order?', md: 'A node can sink correctly only if both sides below it are heaps already. So from the last parent back to the top.' },
        { ask: 'So what is the method?', md: 'Let each parent sink, from the bottom up: **heapify**. The steps add up to less than n.' },
      ],
    },
    {
      t: 'steps',
      title: 'Heapify 5 3 8 1 2',
      items: [
        { title: 'Leaves', md: '8, 1 and 2 have no children, so each is a tiny heap already.' },
        { title: 'Last parent: index 1', md: 'It holds 3, with children 1 and 2. The smaller is 1, so they change: 5 1 8 3 2.' },
        { title: 'Index 0', md: 'It holds 5, with children 1 and 8. Change with 1: 1 5 8 3 2.' },
        { title: '5 sinks on', md: 'Its children are now 3 and 2. Change with 2: 1 2 8 3 5.' },
        { title: 'Finished', md: 'Three swaps in all. Every parent is at most as large as its children.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Who begins?',
          ask: 'An array of 10 values. At which index does heapify start?',
          work: ['The last index is 9.', 'Its parent: (9 − 1) / 2 = 4.'],
          answer: 'at 4, then 3, 2, 1, 0',
        },
        {
          title: 'Do it',
          ask: 'Heapify 4 2 1.',
          work: ['Only index 0 has children: 2 and 1.', 'The smaller is 1: change.'],
          answer: '1 2 4',
        },
        {
          title: 'Count the steps',
          ask: '7 nodes: 4 leaves, 2 in the middle, 1 on top. How many steps at most?',
          work: ['4 · 0 + 2 · 1 + 1 · 2.'],
          answer: '4',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: '`heapify` and `make_heap`', md: 'Python and C++ offer this directly. Use it when you have all values at the start.' },
        { place: 'Heapsort', md: 'Its first half is exactly this step.' },
      ],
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
      t: 'why',
      problem: 'A small device must sort its readings. It has no spare memory, and it must never be slow, whatever the data.',
      first: 'Use merge sort or quicksort.',
      hurts: 'Merge sort needs a second array. Quicksort is quick on most data, but can fall to n² steps on unlucky data.',
      idea: 'Selection sort takes the largest again and again, but it searches n values each time. Let a **heap** hand out the largest in log n steps.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Max-heap', md: 'A heap with the largest value on top.' },
        { term: 'Sorted part', md: 'The end of the array, where values have reached their final place.' },
        { term: 'Stable', md: 'Equal values keep their order. Heapsort does not promise this.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-forget',
      caption: 'The marked range is read again and again. Everything learned there is thrown away.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What is good about "take the largest"?', md: 'It needs no second array: the largest goes to the end, where it stays.' },
        { ask: 'What is slow?', md: 'Finding it. Each round compares the same values again and forgets the results.' },
        { ask: 'Which structure remembers them?', md: 'A heap. After the largest has left, the next one is found in about log n steps.' },
        { ask: 'Where does the heap live?', md: 'In the same array: the heap in front, the finished values behind. Each round the border moves one to the left.' },
        { ask: 'So what is the method?', md: 'Build a max-heap, swap the top with the last, repair, repeat: **heapsort**, O(n log n) always and in place.' },
      ],
    },
    {
      t: 'steps',
      title: 'Sort 4 1 3',
      items: [
        { title: 'Make a max-heap', md: '4 is already on top of 1 and 3.' },
        { title: 'Move the largest to the end', md: 'Swap 4 with the last value, 3: 3 1 | 4. The 4 is finished.' },
        { title: 'Repair', md: 'The heap is now only 3 1, and 3 is on top. Fine.' },
        { title: 'Again', md: 'Swap 3 with 1: 1 | 3 4. One value is left, so it is sorted: 1 3 4.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'One round',
          ask: 'Max-heap 9 5 8 1. What does the array look like after one round?',
          work: ['Swap 9 with 1: 1 5 8 | 9.', '1 sinks: change with the larger child, 8.'],
          answer: '8 5 1 | 9',
        },
        {
          title: 'Why a max-heap?',
          ask: 'You want to sort upwards. What goes wrong with a min-heap in the same array?',
          work: ['The smallest must go to the front.', 'But the front is where the heap has its top.'],
          answer: 'the finished part would be in the way; with a max-heap it grows at the end',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Safety net', md: 'C++’s `std::sort` usually starts as quicksort and switches to heapsort when the splits go badly.' },
        { place: 'Partial results', md: 'Stop after k rounds, and you have the k largest without sorting the rest.' },
      ],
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
      t: 'why',
      problem: 'You know how a heap works. In a contest you have 20 minutes, and the heap is only one part of the solution.',
      first: 'Write the heap yourself each time.',
      hurts: 'That is about 30 lines, with index errors waiting in them, before the real problem has begun.',
      idea: 'Use the one in your language. What you must know by heart is **which end comes out first**, and what it cannot do.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Default order', md: 'What the library puts on top if you say nothing. It differs between languages.' },
        { term: 'Comparator', md: 'A small function that says which of two items goes first.' },
        { term: 'Pair', md: 'A value with extra data, such as (distance, city). It is ordered by its first part.' },
        { term: 'Stale entry', md: 'An old entry that no longer counts.' },
      ],
    },
    {
      t: 'viz',
      algo: 'heap-scene-flip',
      caption: 'The same three numbers. Look at the first column.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I need from a library?', md: 'Add one, look at the first, remove the first. All three call it a priority queue.' },
        { ask: 'What does "first" mean there?', md: 'That differs: the largest in C++, the smallest in Java and Python. So I check before I trust.' },
        { ask: 'My items are pairs. What decides?', md: 'Usually the first part, then the second. So put the priority in front: (distance, town).' },
        { ask: 'A priority changes. How do I find the old entry?', md: 'I cannot, a heap has no search. So add a new entry and leave the old one.' },
        { ask: 'And when the old one comes out?', md: 'I notice that it is no longer true and skip it: **lazy deletion**. That habit solves most uses of a **priority queue**.' },
      ],
    },
    {
      t: 'steps',
      title: 'How to turn the order round',
      items: [
        { title: 'C++', md: 'The default gives the **largest**. For the smallest, add `greater<int>`.' },
        { title: 'Java', md: 'The default gives the smallest. For the largest, pass `Collections.reverseOrder()`.' },
        { title: 'Python', md: '`heapq` gives the smallest. For the largest, push −x and turn the sign again after popping.' },
        { title: 'Test it', md: 'Push 1 and 2, then pop. One look tells you which one you have.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Three nearest',
          ask: 'Python, heapq. You need the largest of 4, 9, 6. What do you push, and what comes out?',
          work: ['Push −4, −9, −6.', 'The smallest is −9. Turn the sign.'],
          answer: '9',
        },
        {
          title: 'An outdated entry',
          ask: 'Push (7, A). A improves to 3: push (3, A). What comes out, and what do you do?',
          work: ['(3, A): use it and mark A as finished.', '(7, A): A is finished, skip it.'],
          answer: 'A is used once, with 3',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Event simulations', md: 'The next event is always the one with the smallest time.' },
        { place: 'Print and job servers', md: 'Jobs with a higher priority leave first.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'What a heap cannot do',
      md: 'It cannot find or delete a value in the middle quickly, and it cannot give you the values in order without popping. If you need that, use an ordered set.',
    },
    { t: 'check', ids: ['heap-q-pq-delete', 'heap-q-pq-search'] },
  ],
}
