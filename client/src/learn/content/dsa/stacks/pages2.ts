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
      t: 'why',
      problem: 'For each of 100,000 trading days, an app shows for how many days in a row, up to that day, the price was not higher.',
      first: 'From each day, count backwards until a higher price appears.',
      hurts: 'While prices keep rising, every day counts back to the first: about 5 billion steps. And the words "next greater" appear nowhere.',
      idea: 'Find the hidden sentence: **how far does this item reach until something bigger, or smaller, stops it?** Then use the stack you know.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Span', md: 'The number of days in a row, ending today, that were not higher.' },
        { term: 'Wall', md: 'The nearest item that stops the reach. For the span it is the previous higher day.' },
        { term: 'Contribution', md: 'How much one element adds to the total over all subarrays.' },
        { term: 'Subarray', md: 'A part of the array without gaps.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-price',
      caption: 'Walk back until the wall. The wall is the only thing that decides the answer.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What ends the stretch of days?', md: 'The first day with a higher price. Everything between it and today counts.' },
        { ask: 'Then do I need the days in between?', md: 'No. If I know where the wall stands, I subtract two positions.' },
        { ask: 'Which known question asks for the wall?', md: '"The nearest greater value on my left." The same waiting stack, looking the other way.' },
        { ask: 'How do I recognise this in a new story?', md: 'Ask: how far does this item reach before something bigger or smaller stops it? The stopping thing is the wall.' },
        { ask: 'So what is the method?', md: 'Translate the story into **previous or next, greater or smaller**, keep positions on the stack, and get the answer from the distance.' },
      ],
    },
    {
      t: 'steps',
      title: 'Translate the stock span: prices 100 80 60 70 60 75 85',
      items: [
        { title: 'Take the day at 75', md: 'Look back: 60, 70, 60 are all at most 75. Then 80 is higher.' },
        { title: 'Name the wall', md: '80 is the **previous greater** value. The span stops there.' },
        { title: 'Read off the answer', md: 'From just after 80 up to today: 60, 70, 60, 75. The span is 4.' },
        { title: 'Use positions', md: 'Day 5 minus day 1 is 4. So store indices on the stack, not only prices.' },
      ],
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
      t: 'md',
      md: `**Check it on 3 1 2 4.** The 1 is the minimum of every subarray that contains it. Such a subarray can start at 2 places (3 or 1) and end at 3 places (1, 2 or 4), so there are 2 × 3 = 6 of them, adding 6. The others add 3, 4 and 4. Total: 17.`,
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
      t: 'examples',
      items: [
        {
          title: 'Span of the last day',
          ask: 'Prices 10 4 5 90 20 30. What is the span of the 30?',
          work: ['Look back: 20 is not higher.', '90 is higher: the wall, at position 3.', '30 stands at position 5.'],
          answer: '5 − 3 = 2 days',
        },
        {
          title: 'Who is the minimum where?',
          ask: 'In 4 2 5, in how many subarrays is 2 the minimum?',
          work: ['It can start at 4 or at 2: 2 ways.', 'It can end at 2 or at 5: 2 ways.'],
          answer: '2 × 2 = 4 subarrays',
        },
        {
          title: 'Cars on one lane',
          ask: 'Car A is 10 km from the end at 5 km/h, car B behind it 12 km away at 6 km/h. One group or two?',
          work: ['A needs 10 / 5 = 2 hours.', 'B needs 12 / 6 = 2 hours.', 'B does not need more time, so it catches A at the end.'],
          answer: 'one group',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Stock charts', md: 'The span is a known measure of how strong today’s price is.' },
        { place: 'Traffic', md: 'Fast cars bunch up behind a slow one where nobody can overtake: the car fleets below.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'A checklist for translating',
      md: 'Ask four things. Looking left or right? Stopped by something bigger or smaller? Does an equal value stop it? Do I want the value, the distance, or the number of choices?',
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
      t: 'why',
      problem: 'A wall of houses with heights 2 1 5 6 2 3 gets one rectangular poster. It may not stick out above any house it covers. How big can it be?',
      first: 'Take each bar’s height in turn. Stretch left and right while the bars are at least that tall, and keep the best area.',
      hurts: 'It is correct, because the best rectangle always touches the top of some bar. But with n bars of similar height it costs n² steps.',
      idea: 'Each bar only needs its **nearest lower bar** on each side. One pass with a stack finds both.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Histogram', md: 'Bars of width 1 standing side by side.' },
        { term: 'Left and right wall', md: 'The nearest lower bar on each side. The rectangle stops there.' },
        { term: 'Area', md: 'Height times the number of bars covered.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-poster',
      caption: 'Each house takes a turn as the lowest one. Lower houses on both sides stop the poster.',
    },
    {
      t: 'think',
      items: [
        { ask: 'There are many rectangles. Which must I try?', md: 'The best one touches the top of some house, or it could grow. So one candidate per house is enough.' },
        { ask: 'How wide is that candidate?', md: 'It grows left and right until a lower house. So I need two walls: the nearest lower on each side.' },
        { ask: 'Do I know a tool for the nearest lower one?', md: 'Yes, the monotonic stack. Keep houses waiting while they can still grow to the right.' },
        { ask: 'Can one pass give both walls?', md: 'A lower house arrives: it is the right wall of the one on top. What lies below the top is its left wall.' },
        { ask: 'So what is the method?', md: 'Pop when a lower bar arrives, and work out height × (right wall − left wall − 1): the **largest rectangle in a histogram**.' },
      ],
    },
    {
      t: 'steps',
      title: 'What stops each bar in 2 1 5 6 2 3?',
      items: [
        { title: 'The 5', md: 'Left: stopped by 1. Right: it covers 5 and 6, stopped by 2. Width 2, area 10.' },
        { title: 'The 6', md: 'Stopped by 5 on the left and 2 on the right. Width 1, area 6.' },
        { title: 'The 1', md: 'Nothing is lower. Width 6, area 6.' },
        { title: 'So the question is', md: 'For each bar: where is the **nearest lower bar** on each side? You already know the tool for that.' },
      ],
    },
    {
      t: 'md',
      md: `## One stack finds both walls

Keep bars waiting while they can still stretch right. When a lower bar arrives, every taller waiting bar has just found its **right wall**. And the bar lying under it on the stack is lower than it, so that is its **left wall**. Both walls are known at the same moment.`,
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
      t: 'examples',
      items: [
        {
          title: 'Three bars',
          ask: 'Heights 2 4 3. What is the largest rectangle?',
          work: ['Height 2: all three wide, 6.', 'Height 4: one wide, 4.', 'Height 3: covers 4 and 3, two wide, 6.'],
          answer: '6',
        },
        {
          title: 'Water between walls',
          ask: 'Heights 3 0 2. How much water stays?',
          work: ['The dip has walls 3 and 2.', 'Water reaches the lower wall: 2.', 'It is one cell wide and 2 high.'],
          answer: '2',
        },
        {
          title: 'Rows of ones',
          ask: 'Row 1: 1 1 0. Row 2: 1 1 1. The largest rectangle of 1s?',
          work: ['Standing on row 2 the heights are 2 2 1.', 'Height 2, two wide: 4.', 'Height 1, three wide: 3.'],
          answer: '4',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Free space on a plan', md: 'The largest empty rectangle in a grid of used and free cells is found row by row this way.' },
        { place: 'Rain water', md: 'The same walls, turned round, tell how much water stays between buildings.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Where the shape appears',
      md: 'The largest empty block in a floor plan, the biggest free rectangle in a grid of seats, the largest square of 1s. If you can count upwards from each row, you have a histogram.',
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
      t: 'why',
      problem: 'A game keeps the scores of your moves. You can undo moves, and the screen always shows the lowest score that is still there.',
      first: 'Keep one variable `min` and update it at every push.',
      hurts: 'Push 5, 3, 8, then pop twice. The 3 is gone, but the variable has forgotten that 5 was the minimum before. You must search again, O(n).',
      idea: 'Note the minimum **beside every value**, at the moment it is pushed. Popping then brings the old answer back.',
    },
    {
      t: 'terms',
      items: [
        { term: 'getMin', md: 'Return the smallest value in the stack without removing anything.' },
        { term: 'O(1)', md: 'A fixed amount of work, however full the stack is.' },
        { term: 'Frequency', md: 'How many copies of a value are inside at the moment.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-score',
      caption: 'The single variable forgets. The note beside each score brings the old answer back.',
    },
    {
      t: 'think',
      items: [
        { ask: 'When does one variable go wrong?', md: 'When the minimum itself is popped. The variable does not know what came before.' },
        { ask: 'When was the old answer known?', md: 'Just before the push that changed it. At that moment it was in my hand.' },
        { ask: 'So when should I write it down?', md: 'At every push: store the value and "the minimum with me on top".' },
        { ask: 'Why does this never become wrong?', md: 'While a value is in the stack, everything below it stays the same. So its note stays true until it leaves.' },
        { ask: 'So what is the method?', md: 'Store the answer **beside each element**: a **min stack**. The same works for a maximum, a sum, or any answer about "all below".' },
      ],
    },
    {
      t: 'md',
      md: `## Write it down at the time

A shopkeeper who notes only today’s balance cannot tell you last week’s. One who writes the balance **beside every entry** can: just turn back the page.

Do the same. Beside each value, write the minimum of the stack **at that moment**.`,
    },
    {
      t: 'steps',
      title: 'Push 5, 3, 8, then pop twice',
      items: [
        { title: 'Push 5', md: 'Store (5, min 5).' },
        { title: 'Push 3', md: 'min(3, 5) = 3. Store (3, min 3).' },
        { title: 'Push 8', md: 'min(8, 3) = 3. Store (8, min 3).' },
        { title: 'Pop, pop', md: '8 and 3 leave, and take their notes with them. The top is (5, min 5). The old minimum is back, with no search.' },
      ],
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
      t: 'examples',
      items: [
        {
          title: 'Follow the notes',
          ask: 'push 6, push 2, push 4, pop, pop. What is the minimum now?',
          work: ['Notes: (6, 6), (2, 2), (4, 2).', 'Two pops remove 4 and 2.', 'The top is (6, 6).'],
          answer: '6',
        },
        {
          title: 'Equal values',
          ask: 'A second stack holds only minimums. push 3, push 3, pop. Why must it have stored both 3s?',
          work: ['If only one was stored, the pop removes it.', 'But one 3 is still in the main stack.'],
          answer: 'store a value that is less than or EQUAL to the minimum',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Undo with a summary', md: 'Any total or best value stored beside each step comes back by itself on undo.' },
        { place: 'Queues with a maximum', md: 'Two such stacks make a queue that knows its maximum, which is another way to solve sliding windows.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Why this works for a stack',
      md: 'A cell never leaves before the ones above it. So what was true below it when it was pushed stays true as long as it is there. You can store a maximum, a sum or a count the same way.',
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
      t: 'why',
      problem: 'A long number must lose 3 digits and become as small as possible. For 1432219 the best answer is 1219.',
      first: 'Try every way to delete 3 digits, and keep the smallest result.',
      hurts: 'Seven digits give 35 ways. With 100 digits and 50 deletions there are about 10²⁹ ways.',
      idea: 'A new digit has a quarrel only with the digit **just before it**. If it is smaller, it pushes that one out, then meets the next. That is a stack.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Simulate', md: 'Play the rules step by step, just as the story tells them.' },
        { term: 'Survive', md: 'Stay on the stack after meeting the new item.' },
        { term: 'Greedy', md: 'Take the best choice now and never go back on it.' },
      ],
    },
    {
      t: 'viz',
      algo: 'stk-scene-path',
      caption: 'A folder path is a list of orders. Each ".." takes back the newest folder.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Who can the new item affect?', md: 'Only its direct neighbour on the left. The ones behind that are covered.' },
        { ask: 'And if that neighbour disappears?', md: 'Then the next one is the neighbour, and the same question is asked again.' },
        { ask: 'When does it stop?', md: 'When the neighbour stays, or nobody is left. Then the newcomer takes its place, or disappears itself.' },
        { ask: 'How do I recognise such a problem?', md: 'Words like cancel, collide, undo, nest, "just before". What came last is dealt with first.' },
        { ask: 'So what is the method?', md: 'Read from left to right, let the newcomer meet the **top of the stack** in a while loop, then push or drop it: a **stack simulation**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Follow it on 1432219, three deletions',
      items: [
        { title: '1, then 4', md: 'Keep both. 4 is bigger than 1, so there is no reason to delete the 1.' },
        { title: '3 arrives', md: 'A smaller digit in 4’s place is worth more than anything later. Delete 4. Left: 1 3.' },
        { title: '2 arrives', md: 'It beats 3. Delete 3. Left: 1 2.' },
        { title: '2, then 1', md: 'The second 2 stays: 1 2 2. The 1 beats it, so delete one 2. That was the third deletion.' },
        { title: 'The rest is copied', md: '1 2 1 and then 9: 1219.' },
      ],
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
      t: 'examples',
      items: [
        {
          title: 'Typing with a backspace',
          ask: 'You type a b # c, where # deletes. What is left?',
          work: ['a, then a b.', '# removes b.', 'c is added.'],
          answer: 'ac',
        },
        {
          title: 'Two asteroids',
          ask: '5 flies right, −8 flies left behind it. What happens?',
          work: ['They move towards each other.', '8 is larger than 5, so 5 is destroyed.', 'Nobody else is there.'],
          answer: '−8 is left',
        },
        {
          title: 'A packed text',
          ask: 'Unpack 2[a3[b]].',
          work: ['Outside: put aside "" with 2. Inside: a, then put it aside with 3.', 'b three times: bbb, back to a: abbb.', 'Twice.'],
          answer: 'abbbabbb',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Games', md: 'Matching tiles that vanish and let the ones around them meet work like the "remove k equal letters" problem.' },
        { place: 'Measuring programs', md: 'A profiler gives running time to the function on top of the call stack: the exclusive time problem below.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'How to simulate without mistakes',
      md: 'Write one sentence before coding: "When x arrives, while [condition on the top], pop and [effect]; then push x if [it survived]." Every problem here is that sentence with different words in the brackets.',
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
