import type { Page } from '../../../types'

/* ═══════════════════════════════ 5. Variants of next greater ═══════════════════════════════ */

export const ngeVariants: Page = {
  id: 'nge-variants',
  title: 'Next greater, in disguise',
  summary: 'Stock span, days until warmer, the sum of subarray minimums by contribution, and car fleets: the same stack answering different questions.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `
        A share’s price today is 75. For how many days in a row, ending today, was it at most 75? That is the **stock span**. It hides a monotonic stack: the span stops at the previous **higher** day.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-span',
      ask: [{ at: 'push', nth: 5, q: 'stk-q-ask-span' }],
      caption: 'Pop every day that was not higher. The day left on top is the wall; the span is the distance to it.',
    },
    {
      t: 'idea',
      md: '**Many problems are "nearest bigger or smaller" in disguise.** Find that question, and the answer is a distance, a count or a product read off the stack.',
      points: ['Span: distance to the previous higher day', 'Warmer day: distance to the next greater', 'Sum of minimums: count where each value is the minimum'],
    },
    {
      t: 'code',
      title: 'Stock span',
      code: {
        cpp: `vector<int> spans(const vector<int>& a) {
    vector<int> res, st;                      // indices with falling prices
    for (int i = 0; i < (int)a.size(); i++) {
        while (!st.empty() && a[st.back()] <= a[i]) st.pop_back();
        res.push_back(st.empty() ? i + 1 : i - st.back());
        st.push_back(i);
    }
    return res;
}`,
        java: `int[] spans(int[] a) {
    int[] res = new int[a.length];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && a[st.peek()] <= a[i]) st.pop();
        res[i] = st.isEmpty() ? i + 1 : i - st.peek();
        st.push(i);
    }
    return res;
}`,
        python: `def spans(a):
    res, st = [], []                 # indices with falling prices
    for i, x in enumerate(a):
        while st and a[st[-1]] <= x:
            st.pop()
        res.append(i - st[-1] if st else i + 1)
        st.append(i)
    return res`,
        js: `function spans(a) {
  const res = [], st = [];
  for (let i = 0; i < a.length; i++) {
    while (st.length && a[st[st.length - 1]] <= a[i]) st.pop();
    res.push(st.length ? i - st[st.length - 1] : i + 1);
    st.push(i);
  }
  return res;
}`,
        c: `void spans(const int *a, int n, int *res, int *st) {
    int top = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] <= a[i]) top--;
        res[i] = top == 0 ? i + 1 : i - st[top - 1];
        st[top++] = i;
    }
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Count, don't enumerate

        The sum of the minimums of all subarrays of 3 1 2 4 is 17. Listing all n² subarrays is slow. Flip it: **in how many subarrays is a[i] the minimum?** It is left × right, where left and right reach to the nearest smaller values.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-sum-min',
      caption: 'Each value’s window is where it stays the minimum. It adds value × (choices of start) × (choices of end).',
    },
    {
      t: 'md',
      md: `
        ## Car fleets

        Cars drive to a target and cannot pass. Sort them from the front. A car needing **more** time than the fleet ahead can never catch it, so it starts a new fleet.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-fleet',
      caption: 'The stack holds fleet arrival times, growing from the front car back.',
    },
    {
      t: 'check',
      ids: ['stk-q-span-trace', 'stk-q-temps', 'stk-q-summin', 'stk-q-summin-ties', 'stk-q-fleet'],
    },
    {
      t: 'deeper',
      title: 'Contribution counting, ties, and the modulo',
      blocks: [
        {
          t: 'md',
          md: `
            **The contribution technique.** A sum over all subarrays of some property of one element (the minimum, maximum, …) equals the sum over elements of (value × number of subarrays where it is that element). With L[i] = i − (previous strictly smaller index, or −1) and R[i] = (next smaller-or-equal index, or n) − i, a[i] is the minimum of exactly L[i] · R[i] subarrays.

            **Ties.** If both sides used strict comparisons, a subarray with two equal minimums would be counted twice; with ≤ on both sides, never. Strict on one side and not on the other credits each subarray to exactly one of its equal minimums.

            **Sum of ranges.** max − min summed over subarrays is (sum of maximums) − (sum of minimums): run the same method twice, or negate the array for the maximum.

            **Size.** a[i] · L · R can reach 10⁹ · 10¹⁰: reduce L · R modulo 10⁹ + 7 before multiplying, or use 128-bit integers.

            **Car fleets.** Compare times without floating point: (target − p₁)/s₁ > (target − p₂)/s₂ exactly when (target − p₁)·s₂ > (target − p₂)·s₁. Only the last fleet's time is ever compared, so a single variable can replace the stack.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 6. Histograms ═══════════════════════════════ */

export const histogram: Page = {
  id: 'histogram',
  title: 'Histograms and rain water',
  summary: 'The largest rectangle in a histogram, the largest block of ones in a grid, and trapped rain water, each with one monotonic stack.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `
        Bars of heights 2 1 5 6 2 3 stand side by side. What is the biggest rectangle you can draw inside them? Every candidate has the height of some bar, stretched left and right until a **lower** bar stops it.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-histogram',
      ask: [{ at: 'push', nth: 4, q: 'stk-q-ask-hist' }],
      caption: 'When a lower bar arrives, the taller bars on top are finished: measure each one as it is popped.',
    },
    {
      t: 'idea',
      md: '**Measure a bar at the moment it is popped.** The bar that pops it is its right wall, the bar under it on the stack is its left wall.',
      points: ['The stack rises from bottom to top', 'A height-0 bar at the end flushes everything', 'Area = height × (right − left − 1)'],
    },
    {
      t: 'code',
      title: 'Largest rectangle in a histogram',
      code: {
        cpp: `long long largest(const vector<int>& h) {
    int n = h.size();
    vector<int> st;
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = i == n ? 0 : h[i];             // the 0 flushes the stack
        while (!st.empty() && h[st.back()] >= cur) {
            long long height = h[st.back()];
            st.pop_back();
            long long width = st.empty() ? i : i - st.back() - 1;
            best = max(best, height * width);
        }
        st.push_back(i);
    }
    return best;
}`,
        java: `long largest(int[] h) {
    int n = h.length;
    Deque<Integer> st = new ArrayDeque<>();
    long best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = i == n ? 0 : h[i];
        while (!st.isEmpty() && h[st.peek()] >= cur) {
            long height = h[st.pop()];
            long width = st.isEmpty() ? i : i - st.peek() - 1;
            best = Math.max(best, height * width);
        }
        st.push(i);
    }
    return best;
}`,
        python: `def largest(h):
    st, best, n = [], 0, len(h)
    for i in range(n + 1):
        cur = h[i] if i < n else 0       # the 0 flushes the stack
        while st and h[st[-1]] >= cur:
            height = h[st.pop()]
            width = i - st[-1] - 1 if st else i
            best = max(best, height * width)
        st.append(i)
    return best`,
        js: `function largest(h) {
  const st = [], n = h.length;
  let best = 0;
  for (let i = 0; i <= n; i++) {
    const cur = i === n ? 0 : h[i];
    while (st.length && h[st[st.length - 1]] >= cur) {
      const height = h[st.pop()];
      const width = st.length ? i - st[st.length - 1] - 1 : i;
      best = Math.max(best, height * width);
    }
    st.push(i);
  }
  return best;
}`,
        c: `long long largest(const int *h, int n, int *st) {
    int top = 0;
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = i == n ? 0 : h[i];
        while (top > 0 && h[st[top - 1]] >= cur) {
            long long height = h[st[--top]];
            long long width = top == 0 ? i : i - st[top - 1] - 1;
            if (height * width > best) best = height * width;
        }
        st[top++] = i;
    }
    return best;
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Rain water, one layer at a time

        Water sits in a dip: a floor with a higher wall on each side. Keep bars with falling heights. A taller bar pops the floor; the bar under it is the left wall. Fill up to the lower wall.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-rain',
      caption: 'Each pop fills one horizontal layer between the two nearest taller walls.',
    },
    {
      t: 'md',
      md: `
        ## A grid of 0s and 1s

        Fix the bottom row of the rectangle. Count the 1s standing in a row above each cell: that is a histogram. Run the histogram stack once per row.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-maximal-rect',
      caption: 'Each row turns the grid into a histogram. The best over all rows is the answer.',
    },
    {
      t: 'check',
      ids: ['stk-q-hist-walls', 'stk-q-hist-sentinel', 'stk-q-rain', 'stk-q-maxrect', 'stk-q-rain-ways'],
    },
    {
      t: 'deeper',
      title: 'Why every rectangle is found, and three ways to trap rain',
      blocks: [
        {
          t: 'md',
          md: `
            **Every candidate is measured.** The largest rectangle has some bar j as its lowest bar, and it stretches from just after the nearest lower bar on the left to just before the nearest lower-or-equal bar on the right (else it could be wider). When j is popped, the popping bar is that right wall and the bar below j on the stack is that left wall, so this exact rectangle is measured. With equal heights, the earlier bar is popped by the later one and measures a shorter width, but the later bar (or one popped after it) measures the full width.

            **Cost.** Each bar is pushed and popped once: O(n). The grid version is O(rows × columns).

            **Rain water, three ways.** (1) Prefix and suffix maxima: water above bar i is min(maxLeft[i], maxRight[i]) − h[i]; O(n) time, O(n) memory. (2) Two pointers: move the side with the lower running maximum, whose water level is already settled; O(1) memory. (3) The stack fills layers: each pop adds (min(h[left], h[i]) − h[floor]) × (i − left − 1). All three give the same total.

            **2D rain water** (water on a grid of heights) needs a heap and a flood from the border instead: the stack idea only works in one dimension.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 7. Stacks that remember more ═══════════════════════════════ */

export const minStack: Page = {
  id: 'min-stack',
  title: 'Min stack and friends',
  summary: 'Design stacks with extra powers: the minimum in O(1), popMax with lazy deletion, and the most-frequent-first stack.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `
        Build a stack that can also tell you its smallest value instantly. A single "min" variable breaks the moment you pop the minimum: what was the minimum before it? The stack must remember.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-min-stack',
      ask: [{ at: 'min', nth: 3, q: 'stk-q-ask-min' }],
      caption: 'Each cell stores its value and the minimum of everything up to it. Popping brings back the old minimum for free.',
    },
    {
      t: 'idea',
      md: '**Store the answer next to each cell.** The cells below the top never change, so their stored answers stay true.',
      points: ['push: m = min(x, top.min)', 'min: read top.min, O(1)', 'The price: one extra number per cell'],
    },
    {
      t: 'code',
      title: 'Min stack',
      code: {
        cpp: `struct MinStack {
    vector<pair<int, int>> st;                   // (value, minimum so far)
    void push(int x) { st.push_back({x, st.empty() ? x : min(x, st.back().second)}); }
    void pop() { st.pop_back(); }
    int top() { return st.back().first; }
    int getMin() { return st.back().second; }
};`,
        java: `class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();   // {value, minimum so far}
    void push(int x) { st.push(new int[]{x, st.isEmpty() ? x : Math.min(x, st.peek()[1])}); }
    void pop() { st.pop(); }
    int top() { return st.peek()[0]; }
    int getMin() { return st.peek()[1]; }
}`,
        python: `class MinStack:
    def __init__(self):
        self.st = []                     # (value, minimum so far)
    def push(self, x):
        self.st.append((x, min(x, self.st[-1][1]) if self.st else x))
    def pop(self):
        self.st.pop()
    def top(self):
        return self.st[-1][0]
    def get_min(self):
        return self.st[-1][1]`,
        js: `class MinStack {
  constructor() { this.st = []; }                // [value, minimum so far]
  push(x) { this.st.push([x, this.st.length ? Math.min(x, this.st[this.st.length - 1][1]) : x]); }
  pop() { this.st.pop(); }
  top() { return this.st[this.st.length - 1][0]; }
  getMin() { return this.st[this.st.length - 1][1]; }
}`,
        c: `int val[MAXN], mn[MAXN], size = 0;
void push(int x) {
    val[size] = x;
    mn[size] = (size > 0 && mn[size - 1] < x) ? mn[size - 1] : x;
    size++;
}
void pop(void) { size--; }
int top(void) { return val[size - 1]; }
int get_min(void) { return mn[size - 1]; }`,
      },
    },
    {
      t: 'md',
      md: `
        ## Most frequent first

        Pop must remove the most frequent value, and the most recent one among ties. Keep **one stack per frequency level**: a value pushed for the 3rd time goes on level 3. Pop takes the top of the highest level.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-freq-stack',
      caption: 'Copies on lower levels stay put, so a popped value’s frequency drops by itself.',
    },
    {
      t: 'check',
      ids: ['stk-q-min-single', 'stk-q-min-fill', 'stk-q-freq', 'stk-q-maxstack', 'stk-q-minstack-cost'],
    },
    {
      t: 'deeper',
      title: 'Saving memory, popMax, and lazy deletion',
      blocks: [
        {
          t: 'md',
          md: `
            **A second stack of minimums.** Push x onto the minimum stack only when x ≤ its top; on pop, pop it too when the popped value equals its top. Use ≤, not <: with two equal minimums pushed, < would keep one copy and lose it on the first pop. This saves memory when values rarely drop.

            **O(1) extra memory.** Store x − min instead of x. A negative stored value means x became the new minimum, and the old minimum can be recovered as min − stored on pop. It works, but it overflows easily and is hard to read; mention it, rarely write it.

            **Max stack with popMax.** popMax removes from the middle. Keep a stack and a max-heap of the same items, each with an id. Removing an item from one structure marks its id dead; the other throws dead ids away when they reach its top (lazy deletion). Every item is discarded at most once from each structure, so each operation is O(log n) amortised. A balanced tree keyed by (value, id) plus a doubly linked list gives the same bound without lazy deletion.

            **Frequency stack correctness.** A value of frequency f sits on levels 1..f, once each, in push order. The top of the highest level is the most frequent value pushed most recently. After popping it, its copies below match its new frequency, and the highest non-empty level drops by at most one.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 8. Stack simulations ═══════════════════════════════ */

export const stackSimulations: Page = {
  id: 'stack-simulations',
  title: 'Stack simulations',
  summary: 'Remove k digits, asteroid collisions, decoding nested strings, removing equal neighbours, the 1-3-2 pattern and exclusive time of functions.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `
        Delete 3 digits from 1432219 to leave the smallest number. Deleting the three biggest digits (4, 3, 9) leaves 1221, but 1219 is smaller. The **leftmost** digits matter most, so a small digit should push out the bigger digits before it.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-remove-k',
      ask: [{ at: 'push', nth: 5, q: 'stk-q-ask-removek' }],
      caption: 'While deletions are left, a new digit pops every bigger digit on top. Leftover deletions come off the end.',
    },
    {
      t: 'idea',
      md: '**When the newest item cancels, merges with or beats the previous ones, simulate it on a stack.** The top is always the item it meets next.',
      points: ['Pop while the new item wins', 'Push what survives', 'Each item is pushed and popped at most once: O(n)'],
    },
    {
      t: 'code',
      title: 'Remove k digits',
      code: {
        cpp: `string removeKdigits(const string& num, int k) {
    string st;
    for (char d : num) {
        while (k > 0 && !st.empty() && st.back() > d) { st.pop_back(); k--; }
        st.push_back(d);
    }
    st.resize(st.size() - k);                    // leftover deletions from the end
    size_t i = st.find_first_not_of('0');
    return i == string::npos ? "0" : st.substr(i);
}`,
        java: `String removeKdigits(String num, int k) {
    StringBuilder st = new StringBuilder();
    for (char d : num.toCharArray()) {
        while (k > 0 && st.length() > 0 && st.charAt(st.length() - 1) > d) {
            st.setLength(st.length() - 1);
            k--;
        }
        st.append(d);
    }
    st.setLength(st.length() - k);
    int i = 0;
    while (i < st.length() && st.charAt(i) == '0') i++;
    return i == st.length() ? "0" : st.substring(i);
}`,
        python: `def remove_k_digits(num, k):
    st = []
    for d in num:
        while k and st and st[-1] > d:
            st.pop()
            k -= 1
        st.append(d)
    if k:
        st = st[:-k]                     # leftover deletions from the end
    return ''.join(st).lstrip('0') or '0'`,
        js: `function removeKdigits(num, k) {
  const st = [];
  for (const d of num) {
    while (k > 0 && st.length && st[st.length - 1] > d) { st.pop(); k--; }
    st.push(d);
  }
  st.length -= k;
  return st.join('').replace(/^0+/, '') || '0';
}`,
        c: `void remove_k_digits(const char *num, int k, char *st) {
    int top = 0;
    for (int i = 0; num[i]; i++) {
        while (k > 0 && top > 0 && st[top - 1] > num[i]) { top--; k--; }
        st[top++] = num[i];
    }
    top -= k;
    st[top] = 0;
    int s = 0;
    while (s < top && st[s] == '0') s++;
    puts(s == top ? "0" : st + s);
}`,
      },
    },
    {
      t: 'md',
      md: `
        ## Things that collide

        Asteroids fly in a row; positive ones move right. Only a left-mover meeting an earlier right-mover collides, and the nearest right-mover is the top of the stack.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-asteroids',
      caption: 'A left-mover keeps fighting the top until it loses, ties, or flies away.',
    },
    {
      t: 'md',
      md: `
        ## Things that nest

        **3[a2[c]]** means acc written three times. At every [ put aside the text so far; at ] repeat the inside and glue it back. Removing runs of k equal letters works the same way: a run that vanishes uncovers the one below.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-decode',
      caption: 'The stack holds, for each open [, the count and the text written before it.',
    },
    {
      t: 'viz',
      algo: 'stk-adjacent',
      caption: 'Runs are (letter, count). When the top run reaches k it disappears, and the run below may grow again.',
    },
    {
      t: 'md',
      md: `
        ## Two more classics

        The 1-3-2 pattern walks from the right and keeps the best "2". Exclusive time charges each stretch of the log to the function on top of the call stack.
      `,
    },
    {
      t: 'viz',
      algo: 'stk-132',
      caption: 'Values popped by a bigger value become candidates for the "2"; anything below the best one is a "1".',
    },
    {
      t: 'viz',
      algo: 'stk-exclusive',
      caption: 'Between two log lines exactly one function runs: the one on top.',
    },
    {
      t: 'check',
      ids: ['stk-q-asteroids', 'stk-q-decode', 'stk-q-path', 'stk-q-132', 'stk-q-exclusive'],
    },
    {
      t: 'deeper',
      title: 'Why the greedy choices are safe',
      blocks: [
        {
          t: 'md',
          md: `
            **Remove k digits.** Two numbers of the same length compare at their first different digit. If a digit d is followed by a smaller digit, deleting d makes that position smaller, and no deletion further right can beat that gain. When the kept digits never decrease, the largest are at the end, so the leftover deletions go there. Each digit is pushed and popped once: O(n).

            **Smallest subsequence with every letter once** is the same greedy with one more rule: a letter may be popped only if another copy of it comes later, and a letter already on the stack is skipped.

            **Asteroids.** The stack is always the final state of the asteroids seen so far: some left-movers at the bottom (nothing can reach them), then right-movers. A new left-mover meets the nearest right-mover first, the top.

            **Removing equal neighbours.** The result does not depend on the order of deletions, and the stack of runs reaches it in one pass: only the top run can grow, so only it can reach k.

            **1-3-2.** Every popped value v has a larger value to its left (the one that popped it), so (that value, v) is a valid "3, 2". Keeping the largest such v makes the test a[i] < v as easy as possible to pass.

            **Exclusive time.** A start happens at the beginning of its unit and an end at the end of its unit, hence the +1 on ends and prev = t + 1 after them.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 9. Cheatsheet ═══════════════════════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Stacks cheatsheet',
  summary: 'How to recognise a stack problem, the templates to write from memory, and the costs.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `
        ## If the problem says X, think Y

        | the problem says | think |
        |---|---|
        | brackets, nesting, matching tags | push openers, match the top |
        | evaluate an expression | postfix, or two stacks (shunting-yard) |
        | undo, back, most recent first | a plain stack |
        | could this order come out of a stack? | replay it, pop when wanted |
      `,
    },
    {
      t: 'md',
      md: `
        | the problem says | think |
        |---|---|
        | next / previous greater or smaller | monotonic stack |
        | how many days until, how far back | monotonic stack of indices, distances |
        | sum over all subarrays of a min or max | contribution, left × right |
        | largest rectangle, block of ones, rain water | histogram stack, measure on pop |
        | getMin, getMax, most frequent in O(1) | store the answer per cell, levels |
        | collisions, cancelling, removing to make smallest | simulate, pop while the new item wins |
      `,
    },
    {
      t: 'md',
      md: `
        ## Templates

        1. **Brackets**: opener → push; closer → top must match, pop; end → empty.
        2. **Postfix**: number → push; operator → b = pop, a = pop, push a op b.
        3. **Next greater**: while a[top] < a[i], answer top with a[i], pop; push i.
        4. **Previous smaller**: while top ≥ x, pop; answer = top; push x.
        5. **Histogram**: run to i = n with height 0; on pop, width = i − top − 1.
        6. **Min stack**: push (x, min(x, top.min)).
      `,
    },
    {
      t: 'complexity',
      title: 'The whole chapter, one ledger',
      rows: [
        { op: 'push / pop / top', time: 'O(1)', space: 'O(n)', note: 'amortised on a dynamic array' },
        { op: 'balanced brackets', time: 'O(n)', space: 'O(n)', note: 'O(1) with one kind (a counter)' },
        { op: 'longest balanced stretch', time: 'O(n)', space: 'O(n) / O(1)', note: 'stack / two counter scans' },
        { op: 'postfix / prefix evaluation', time: 'O(n)', space: 'O(n)' },
        { op: 'shunting-yard, infix calculator', time: 'O(n)', space: 'O(n)' },
        { op: 'next greater, previous smaller, span', time: 'O(n)', space: 'O(n)', note: 'n pushes, ≤ n pops' },
        { op: 'sum of subarray minimums / ranges', time: 'O(n)', space: 'O(n)' },
        { op: 'largest rectangle in a histogram', time: 'O(n)', space: 'O(n)' },
        { op: 'largest block of ones', time: 'O(r·c)', space: 'O(c)' },
        { op: 'trapping rain water', time: 'O(n)', space: 'O(n) / O(1)', note: 'stack / two pointers' },
        { op: 'min stack', time: 'O(1) each', space: 'O(n)' },
        { op: 'max stack with popMax', time: 'O(log n)', space: 'O(n)', note: 'heap + lazy deletion' },
        { op: 'frequency stack', time: 'O(1) each', space: 'O(n)' },
        { op: 'remove k digits, asteroids, decode', time: 'O(n)', space: 'O(n)', note: 'decode: O(output)' },
      ],
    },
    {
      t: 'check',
      ids: ['stk-q-cheat-match', 'stk-q-cheat-order', 'stk-q-cheat-fill', 'stk-q-cheat-signals', 'stk-q-cheat-strict', 'stk-q-cheat-amortised'],
    },
    {
      t: 'deeper',
      title: 'The interview checklist',
      blocks: [
        {
          t: 'md',
          md: `
            Before you say "done" on a stack problem:

            - **Empty stack**: every pop and top is guarded.
            - **Indices or values?** Push indices whenever you need a distance or a width.
            - **Strict or not?** Decide what equal values do, and write < or ≤ on purpose.
            - **Leftovers**: what happens to items still on the stack at the end (−1, a flush with a sentinel, a final check)?
            - **Operand order**: in postfix the top is the right operand.
            - **Overflow**: areas, sums of minimums and products need 64 bits.
            - **Say the cost right**: a while inside a for is still O(n) when each item is popped at most once.
          `,
        },
      ],
    },
  ],
}

/* ═══════════════════════════════ 10. Chapter test ═══════════════════════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Stacks: chapter test',
  summary: 'Seventeen mixed questions from the whole chapter: traces, conversions, monotonic stacks, designs and costs.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `
        Seventeen questions from every lesson, mixed. Answer from memory first, then read the explanation of any you miss and go back to that lesson.
      `,
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'stk-q-test-lifo', 'stk-q-test-balanced', 'stk-q-test-postfix', 'stk-q-test-to-postfix', 'stk-q-test-caret',
        'stk-q-test-nge', 'stk-q-test-prev', 'stk-q-test-span', 'stk-q-test-hist', 'stk-q-test-rain',
        'stk-q-test-minstack', 'stk-q-test-removek', 'stk-q-test-asteroids', 'stk-q-test-cost', 'stk-q-test-pattern',
        'stk-q-test-sequence', 'stk-q-test-decode',
      ],
    },
  ],
}
