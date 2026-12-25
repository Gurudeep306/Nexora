import type { Page } from '../../../types'

/* Sliding window: fixed windows, variable windows, windows with a hash map. */

export const whatIsASlidingWindow: Page = {
  id: 'what-is-a-sliding-window',
  title: 'What a sliding window is, and why it exists',
  summary: 'Look at a stretch of neighbours, then move the stretch by one. Nearly everything inside stays the same, so nearly all the work can be kept.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `You sit in a train and look out of the window. Every second a little of the view **comes in** on one side and a little **goes out** on the other. Almost everything you see was already there a second ago.`,
    },
    {
      t: 'why',
      problem: 'A weather office has the rain of every day for 10 years. It wants the wettest **30 days in a row**.',
      first: 'Take each block of 30 days and add up its 30 numbers.',
      hurts: 'Ten years hold about 3,600 blocks, so about 1,08,000 additions. But from one block to the next, **29 of the 30 days are the same**, and they are added again and again.',
      idea: 'Keep the total. When the block moves by one day, **add the day that comes in and take away the day that goes out**. Two steps, however long the block is.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Window', md: 'A stretch of neighbouring cells that you are looking at now.' },
        { term: 'Left and right end', md: 'The first and last cell of the window, usually called l and r.' },
        { term: 'Slide', md: 'Move both ends one step to the right.' },
        { term: 'Fixed or variable', md: 'A fixed window always has the same length. A variable one grows and shrinks to keep a rule.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I add twice?', md: 'Days 1 to 30 and days 2 to 31 share 29 days. Those are added for both.' },
        { ask: 'What really changes from one block to the next?', md: 'One day comes in and one goes out. Only two numbers.' },
        { ask: 'Can I undo a day?', md: 'Yes. Subtracting takes it out of a sum.' },
        { ask: 'So what is the method?', md: 'Keep the total, add the new day, subtract the old one. The moving block is a **sliding window**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Rain 5 1 6 2 4, blocks of three days',
      items: [
        { title: 'Days 0 to 2', md: '5 + 1 + 6 = **12**. The first block has to be added in full.' },
        { title: 'Days 1 to 3', md: 'Day 3 comes in and day 0 goes out: 12 + 2 − 5 = **9**.' },
        { title: 'Days 2 to 4', md: 'Day 4 comes in and day 1 goes out: 9 + 4 − 1 = **12**.' },
        { title: 'Check', md: '6 + 2 + 4 = 12. Right, and we never added the middle days again.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-overlap',
      caption: 'One row per block. Look down a column: the same day sits in several rows.',
      ask: [{ at: 'leave', nth: 2, q: 'sw-q-overlap-total' }],
    },
    {
      t: 'md',
      md: `## What a window needs

- **Neighbours.** The question must be about cells side by side: days in a row, letters in a row. For "any three days", a window is no use.
- **A summary you can repair.** After one cell comes in and one goes out, the total must be easy to correct. Sums and counts are. A maximum is harder, and has its own lesson.`,
    },
    {
      t: 'idea',
      md: '**Neighbouring windows share almost everything, so keep the answer and repair it.** Do not work it out again.',
      points: ['Add what comes in', 'Take away what goes out', 'Every cell comes in once and goes out once'],
    },
    {
      t: 'world',
      items: [
        { place: 'Internet calls', md: 'The quality shown on screen is measured over the last few seconds, not since the call began.' },
        { place: 'Limiting requests', md: '"At most 100 requests in any 60 seconds" is a window over the times of the requests.' },
        { place: 'Share prices', md: 'A 50-day moving average adds today\'s price and drops the one from 50 days ago.' },
        { place: 'Health bands', md: 'Heart rate is smoothed over a short window, so one bad reading does not matter much.' },
      ],
    },
    {
      t: 'md',
      md: `## The road through this chapter

1. Windows of a **fixed** length.
2. Windows that **grow and shrink**: longest and shortest stretch.
3. Windows that remember **which** values they hold.
4. **Counting** windows, and the hard one: the **maximum** in a window.`,
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Bus passengers',
          ask: 'Boarding counts 4 7 2 9 3. What are the totals of every 2 stops in a row?',
          work: ['4 + 7 = 11.', '11 + 2 − 4 = 9.', '9 + 9 − 7 = 11.', '11 + 3 − 2 = 12.'],
          answer: '11, 9, 11, 12',
        },
        {
          title: 'How much is saved?',
          ask: '1,000 numbers, blocks of 100. Additions from scratch, and with a window?',
          work: ['There are 901 blocks. From scratch: 901 × 100 = 90,100.', 'Window: 100 for the first block, then 2 for each of the other 900.', '100 + 1,800 = 1,900.'],
          answer: '90,100 against 1,900',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-overlap-share', 'sw-q-overlap-fit', 'sw-q-overlap-moves', 'sw-q-overlap-order'] },
  ],
}

export const fixedWindow: Page = {
  id: 'fixed-window',
  title: 'Fixed window',
  summary: 'A window of k cells slides one step at a time. Each step adds the cell entering and removes the cell leaving, so every window costs O(1).',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: `A shop wants its best week from a year of daily sales. Adding every 7-day stretch from scratch repeats six of the seven numbers each time. Instead, keep one running total and **slide** it: add the new day, drop the oldest. That moving frame is a **sliding window**.`,
    },
    {
      t: 'why',
      problem: 'A shop has 365 daily sales and wants its best **7 days in a row**.',
      first: 'For each of the 359 starting days, add seven numbers.',
      hurts: 'That is 359 × 7 = 2,513 additions. With n values and blocks of k it is about **n × k**. For 1,00,000 values and k = 50,000 that is 2.5 billion.',
      idea: 'Two neighbouring weeks share six days. So the new total is the **old total + the new day − the oldest day**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'k', md: 'The length of the window, given in the question.' },
        { term: 'Entering cell', md: 'a[r], the new cell on the right.' },
        { term: 'Leaving cell', md: 'a[r − k], the cell that has just dropped out on the left.' },
        { term: 'Best so far', md: 'The largest total seen up to now. It is compared after every slide.' },
      ],
    },
    { t: 'viz', algo: 'sw-average', caption: 'Six days of a share price. Each average repairs the last total with two small steps.' },
    {
      t: 'think',
      items: [
        { ask: 'What do two neighbouring weeks have in common?', md: 'Six of their seven days.' },
        { ask: 'What must I remember from the last week?', md: 'Only its total, not its days. They are still in the array.' },
        { ask: 'How do I know which day leaves?', md: 'The window has a fixed length k. When day r comes in, day r − k is the one too many.' },
        { ask: 'What about the first window?', md: 'It has no window before it, so build it in full.' },
        { ask: 'So what is the method?', md: 'Build the first total, then add one and drop one at each step. This is the **fixed window**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Best 2 days in a row in 3 8 1 9 4',
      items: [
        { title: 'Build the first window', md: '3 + 8 = **11**. Best so far: 11.' },
        { title: 'Slide', md: '11 + 1 − 3 = **9**. Best stays 11.' },
        { title: 'Slide', md: '9 + 9 − 8 = **10**. Best stays 11.' },
        { title: 'Slide', md: '10 + 4 − 1 = **13**. New best: the days with 9 and 4.' },
        { title: 'Which cell leaves?', md: 'When cell 4 enters and k = 2, cell 4 − 2 = 2 leaves. That is a[r − k].' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-brute-vs-slide',
      caption: 'The same window sums, counted two ways. Watch the two work counters in the variables drift apart.',
    },
    {
      t: 'md',
      md: `A fixed window of size k has three moves:

1. **Build** the first window a[0..k − 1] once: k operations.
2. **Slide**: when r moves to the next index, add a[r] and remove a[r − k].
3. **Use** the window's value (a sum, a count) after each slide.

There are n − k + 1 windows and each slide is O(1), so the whole scan is O(n) whatever k is.`,
    },
    {
      t: 'idea',
      md: 'Neighbouring windows share all but two cells, so **update the window, never rebuild it**.',
      points: ['add a[r], remove a[r − k]', 'n − k + 1 windows', 'O(n) time, O(1) memory'],
    },
    {
      t: 'steps',
      title: 'One more: letters instead of numbers. Most vowels in 3 letters of "banana"',
      items: [
        { title: 'First window, ban', md: 'One vowel: a. Count **1**.' },
        { title: 'Slide to ana', md: 'a comes in (+1), b goes out (0). Count **2**.' },
        { title: 'Slide to nan', md: 'n comes in (0), a goes out (−1). Count **1**.' },
        { title: 'Slide to ana', md: 'a comes in, n goes out. Count **2**. The best is 2. A yes-or-no property is a number too: 1 or 0.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-fixed-sum',
      caption: 'The best block of k: slide, update the sum, keep the best. Pause and predict the next sum.',
      ask: [{ at: 'slide', nth: 2, q: 'sw-q-fixed-next' }],
    },
    {
      t: 'code',
      title: 'Best sum of k consecutive values',
      code: {
        cpp: `long long bestBlock(const vector<int>& a, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;
    for (int r = k; r < (int)a.size(); r++) {
        s += a[r] - a[r - k];
        best = max(best, s);
    }
    return best;
}`,
        java: `static long bestBlock(int[] a, int k) {
    long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long best = s;
    for (int r = k; r < a.length; r++) {
        s += a[r] - a[r - k];
        best = Math.max(best, s);
    }
    return best;
}`,
        python: `def best_block(a, k):
    s = sum(a[:k])
    best = s
    for r in range(k, len(a)):
        s += a[r] - a[r - k]
        best = max(best, s)
    return best`,
        js: `function bestBlock(a, k) {
  let s = 0;
  for (let i = 0; i < k; i++) s += a[i];
  let best = s;
  for (let r = k; r < a.length; r++) {
    s += a[r] - a[r - k];
    best = Math.max(best, s);
  }
  return best;
}`,
        c: `long long best_block(const int *a, int n, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];
        if (s > best) best = s;
    }
    return best;
}`,
      },
    },
    {
      t: 'viz',
      algo: 'sw-vowels',
      caption: 'Any value you can update in O(1) works: here, the number of vowels in the window.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Start best from the first window, not from 0',
      md: 'If every value is negative, the best block is negative too. Starting best at 0 prints 0, a sum no window has. Build the first window, then let best start there.',
    },
    {
      t: 'viz',
      algo: 'sw-circular',
      caption: 'On a ring, index r is really r mod n. The window wraps past the end like any other.',
    },
    {
      t: 'world',
      items: [
        { place: 'Moving average', md: 'Charts of prices or cases per day are smoothed with a fixed window of 7 days.' },
        { place: 'Audio meters', md: 'The loudness bar shows the energy of the last fraction of a second.' },
        { place: 'Finding a pattern in text', md: 'Rabin–Karp slides a window over the text and repairs its hash the same way.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Two best halves',
          ask: 'What is the best sum of 3 in a row in 2 1 5 1 3 2?',
          work: ['2 + 1 + 5 = 8.', '+ 1 − 2 = 7. Then + 3 − 1 = 9. Then + 2 − 5 = 6.'],
          answer: '9, from 5 1 3',
        },
        {
          title: 'Cards from both ends',
          ask: 'Take 3 cards from the ends of 5 1 2 9 4, some left and some right. What is the most you can get?',
          work: ['The 2 cards that stay are a window in the middle.', 'The total is 21. The smallest window of 2: 6, 3, 11, 13.', '21 − 3 = 18.'],
          answer: '18: take 5, 9 and 4',
        },
        {
          title: 'How many windows?',
          ask: 'n = 10 and k = 4. How many windows are there, and how many slides?',
          work: ['The first window starts at 0, the last at 10 − 4 = 6.', 'That is 7 windows.', 'Between them are 6 slides.'],
          answer: '7 windows, 6 slides',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-fixed-count', 'sw-q-fixed-cost', 'sw-q-fixed-update', 'sw-q-fixed-neg', 'sw-q-vowel-trace', 'sw-q-ring'] },
    {
      t: 'deeper',
      title: 'Averages, rings and windows of other things',
      blocks: [
        {
          t: 'md',
          md: `**Averages.** The best average of k values is the best sum divided by k, so never divide inside the loop. "Windows with average ≥ t" become "windows with sum ≥ k · t", which stays in whole numbers.

**Rings.** For a circular array, run r from k to n + k − 1 and read a[r mod n]. Grouping all the 1s on a ring is a window as wide as the number of ones: the swaps needed equal the zeros inside it.

**Other values.** A window can hold a count of letters, a product of non-zero values, or a bitmask, as long as one cell can be added and one removed in O(1). A maximum cannot be removed that way; that needs the deque from the last lesson.`,
        },
      ],
    },
  ],
}

export const variableWindow: Page = {
  id: 'variable-window',
  title: 'Variable window: grow and shrink',
  summary: 'The right end always grows; the left end moves only when the window breaks the rule. Each index enters and leaves once: O(n).',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Reach ₹700 of spending in as few consecutive days of a price list as possible. Take days one by one until you reach ₹700, then drop days from the front while you still can. The window has no fixed size: it **grows** on the right and **shrinks** on the left.`,
    },
    {
      t: 'why',
      problem: 'You have a list of what you spent each day. What is the **shortest** run of days in which you spent at least ₹700?',
      first: 'Start at every day, and add the following days until you reach 700.',
      hurts: 'For each start you add nearly the same days as for the start before. With 1,00,000 days that can reach **5 billion** additions.',
      idea: 'Do not start again. When a run is long enough, **drop days from its front** and see if it still is. What remains is the beginning of the next run.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Valid window', md: 'One that keeps the rule, such as "sum at least 700" or "at most two zeros".' },
        { term: 'Grow', md: 'Move the right end one step and take in a cell.' },
        { term: 'Shrink', md: 'Move the left end one step and let a cell go.' },
      ],
    },
    { t: 'viz', algo: 'sw-episodes', caption: 'Seven episodes and one evening. Watch the front move only when it must.' },
    {
      t: 'think',
      items: [
        { ask: 'Now the length is free. What stays the same?', md: 'Two runs that start on neighbouring days still share nearly everything.' },
        { ask: 'When is a run worth making longer?', md: 'While it has not reached 700. Taking in a day can only help.' },
        { ask: 'And when it has reached 700?', md: 'A longer one is of no use. Try to make it **shorter** from the front.' },
        { ask: 'Must the front ever go back?', md: 'No. If a run from day 5 was too short up to today, all later starts are shorter still. So both ends only move forward.' },
        { ask: 'So what is the method?', md: 'Grow on the right, shrink on the left while the rule allows it. This is the **variable window**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Shortest run with sum at least 8 in 3 1 4 2 5 1',
      items: [
        { title: 'Grow', md: '3, then 3 1, then 3 1 4 (sum 8). Enough. Length **3**.' },
        { title: 'Shrink', md: 'Drop the 3. The sum is 5, no longer enough.' },
        { title: 'Grow', md: 'Add 2 (sum 7), then add 5 (sum 12). Enough: 1 4 2 5, length 4.' },
        { title: 'Shrink', md: 'Drop 1 (sum 11), length 3. Drop 4 (sum 7), too little.' },
        { title: 'Grow', md: 'Add 1. The sum is 8: 2 5 1, length 3. The shortest is **3**.' },
      ],
    },
    {
      t: 'md',
      md: `It moves like a caterpillar: the head goes forward, then the tail catches up. **Neither ever goes back**, and that is why it is quick.`,
    },
    {
      t: 'viz',
      algo: 'sw-min-len',
      caption: 'Grow until the sum reaches S, then shrink while it still does, recording each length. Pause and count the shrinks.',
      ask: [{ at: 'shrink', nth: 2, q: 'sw-q-minlen-shrinks' }],
    },
    {
      t: 'md',
      md: `Every variable window follows one template:

1. **Grow**: move r one step and add a[r].
2. **Shrink**: while the window breaks the rule (or, for shortest answers, still meets the goal), remove a[l] and move l.
3. **Record** the window when it is valid.

Neither pointer ever moves back, so there are at most 2n moves in total.`,
    },
    {
      t: 'idea',
      md: 'A window works when the rule is **monotone**: if a window is valid, every smaller window inside it is valid too.',
      points: ['r always moves right', 'l moves right only to repair', 'O(n): each index in once, out once'],
    },
    {
      t: 'steps',
      title: 'One more: longest run with at most one 0 in 1 1 0 1 0 1',
      items: [
        { title: 'Grow', md: '1, 1 1, 1 1 0, 1 1 0 1. One zero inside. Length **4**.' },
        { title: 'A second 0 comes in', md: 'Two zeros. Too many. Drop from the front until one zero is gone: 1, 1 and 0 leave.' },
        { title: 'What is left', md: '1 0, length 2. Take in the last 1: 1 0 1, length 3.' },
        { title: 'Answer', md: '**4**. The rule was not a sum this time but a count of zeros. The movement is the same.' },
      ],
    },
    {
      t: 'md',
      md: `## The longest run, instead of the shortest

A game streak may contain at most two losses. What is the longest streak?

The roles are now reversed. The window is **valid by default** and breaks when a third loss comes in. So keep growing, and when it breaks, drop cells from the front until one loss has gone.`,
    },
    {
      t: 'viz',
      algo: 'sw-flips',
      caption: 'k flips means at most k zeros in the window. A (k + 1)-th zero forces l past the first zero.',
    },
    {
      t: 'code',
      title: 'Longest run of 1s with at most k flips',
      code: {
        cpp: `int longestOnes(const vector<int>& a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        zeros += a[r] == 0;
        while (zeros > k) zeros -= a[l++] == 0;
        best = max(best, r - l + 1);
    }
    return best;
}`,
        java: `static int longestOnes(int[] a, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < a.length; r++) {
        if (a[r] == 0) zeros++;
        while (zeros > k) if (a[l++] == 0) zeros--;
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
        python: `def longest_ones(a, k):
    l = zeros = best = 0
    for r, x in enumerate(a):
        zeros += x == 0
        while zeros > k:
            zeros -= a[l] == 0
            l += 1
        best = max(best, r - l + 1)
    return best`,
        js: `function longestOnes(a, k) {
  let l = 0, zeros = 0, best = 0;
  for (let r = 0; r < a.length; r++) {
    if (a[r] === 0) zeros++;
    while (zeros > k) if (a[l++] === 0) zeros--;
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
        c: `int longest_ones(const int *a, int n, int k) {
    int l = 0, zeros = 0, best = 0;
    for (int r = 0; r < n; r++) {
        zeros += a[r] == 0;
        while (zeros > k) zeros -= a[l++] == 0;
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Negative numbers break the shrink rule',
      md: 'With a negative value, dropping a cell can make the sum bigger, so "the sum is too big, shrink" stops being safe. For sums with negatives, use prefix sums with a hash map instead.',
    },
    {
      t: 'world',
      items: [
        { place: 'Sending data', md: 'TCP keeps a window of packets on their way. It grows while all goes well and shrinks after a loss.' },
        { place: 'Fraud checks', md: '"More than ₹1 lakh within any short period" is a window over the payment times.' },
        { place: 'Streaks', md: 'The longest run of study days, with at most two missed days allowed.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Budget',
          ask: 'Costs 5 3 2 6 1 1 and a budget of 9. What is the longest run you can pay for?',
          work: ['5 3 costs 8, length 2. With 2 it is 10: drop 5.', '3 2 costs 5. With 6 it is 11: drop 3.', '2 6 costs 8, with 1 it is 9: length 3. With the next 1 it is 10: drop 2.', '6 1 1 costs 8: length 3.'],
          answer: '3 items',
        },
        {
          title: 'When does it fail?',
          ask: 'Find the shortest run with sum at least 4 in 3 −2 5. May you use this window?',
          work: ['3 − 2 + 5 = 6 is reached at the end. Drop 3: sum 3, stop. Length 3.', 'But 5 alone has sum 5: length 1.', 'With negative numbers, a shorter run can have a larger sum.'],
          answer: 'No. With negative numbers use prefix sums',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-var-moves', 'sw-q-var-longest-where', 'sw-q-var-shortest-where', 'sw-q-var-neg', 'sw-q-flips-trace', 'sw-q-var-fill'] },
    {
      t: 'deeper',
      title: 'Longest versus shortest, and why O(n) despite the inner loop',
      blocks: [
        {
          t: 'md',
          md: `**Longest windows** shrink while the window is invalid and record after the shrink. **Shortest windows** shrink while the window is still valid and record inside the loop, before each removal.

**The inner while loop.** It can run many times for one r, but every run moves l forward and l never moves back, so over the whole scan it runs at most n times. Amortised, each step is O(1).

**When there is no monotone rule** (sums with negatives, "sum exactly k"), a window cannot decide which end to move. Prefix sums with a hash map solve those in O(n); "shortest with sum ≥ S" with negatives needs a monotonic deque over prefix sums.`,
        },
      ],
    },
  ],
}

export const windowMap: Page = {
  id: 'window-map',
  title: 'Window with a hash map',
  summary: 'When the rule is about which values are inside the window, keep a count per value. The map’s size tells you how many distinct values the window holds.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Find the longest stretch of a playlist where no song repeats. A sum cannot tell you that; you need to know **which** songs are in the window. A hash map from song to count, updated as songs enter and leave, answers it in O(1) per step.`,
    },
    {
      t: 'why',
      problem: 'A radio station must find the longest stretch of its playlist in which **no song is repeated**.',
      first: 'For every starting song, go forward until some song comes a second time.',
      hurts: 'Every start needs its own check for repeats, and neighbouring starts repeat nearly all of it. For 1,00,000 songs that is billions of steps.',
      idea: 'Slide one window, and keep a **small notebook of what is inside**: each song and how many times. When a song comes in, the notebook says at once whether it is a repeat.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Count map', md: 'The notebook: value → how often it is in the window now.' },
        { term: 'Distinct', md: 'Different from each other. 4 4 7 holds two distinct values.' },
        { term: 'Substring', md: 'A stretch of neighbouring letters of a word.' },
      ],
    },
    { t: 'viz', algo: 'sw-baskets', caption: 'Eight trees and two baskets. The notebook decides when the walk must give up its first trees.' },
    {
      t: 'think',
      items: [
        { ask: 'Can a total tell me about repeats?', md: 'No. The rule is about **which** songs are inside, not about a sum.' },
        { ask: 'What do I need to know about the inside?', md: 'For each song, how often it is there. More is not needed.' },
        { ask: 'What happens when a song enters or leaves?', md: 'One count goes up or down by one. A map does that in one step.' },
        { ask: 'Which song can break the rule?', md: 'Only the one that has just come in. So shrink until **its** count is 1 again.' },
        { ask: 'So what is the method?', md: 'A growing and shrinking window, with a map that says what is inside. This is the **window with a hash map**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Longest stretch without repeats in p w w k e',
      items: [
        { title: 'Take in p, then w', md: 'The notebook says p 1, w 1. Length **2**.' },
        { title: 'Take in w', md: 'The notebook says w **2**. The rule is broken.' },
        { title: 'Shrink', md: 'Drop p: w is still 2. Drop the first w: w is 1. Now the window is just "w".' },
        { title: 'Take in k, then e', md: 'All counts are 1. The window is w k e, length **3**. That is the answer.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-no-repeat',
      caption: 'The map counts letters inside the window. A count of 2 means shrink until it drops back to 1.',
      ask: [{ at: 'shrink', nth: 4, q: 'sw-q-norep-l' }],
    },
    {
      t: 'md',
      md: `The map holds a count for each value in the window:

- **Grow**: cnt[a[r]] += 1.
- **Shrink**: cnt[a[l]] −= 1; when a count reaches 0, delete the key.
- The rule reads the map: "no count above 1", "at most k keys", "window length − largest count ≤ k".

Deleting keys at zero keeps size(map) equal to the number of distinct values in the window.`,
    },
    {
      t: 'idea',
      md: 'The map is the window’s **contents**: every value that enters adds one, every value that leaves takes one away.',
      points: ['delete keys that reach 0', 'size = distinct values', 'O(n) map updates in total'],
    },
    {
      t: 'steps',
      title: 'One more: jump instead of step, in a b c b d',
      items: [
        { title: 'Remember the last place of each letter', md: 'a 0, b 1, c 2.' },
        { title: 'b comes again at 3', md: 'Its last place is 1. So the window must begin after it, at **2**. Jump there at once.' },
        { title: 'Take in d', md: 'The window is c b d, length 3. The first window a b c had length 3 too.' },
        { title: 'A trap', md: 'The left end may only move **forward**. If a letter\'s last place lies before the window, ignore it.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sw-k-distinct',
      caption: 'At most k distinct values: the rule is size(map) ≤ k. A key leaves only when its count reaches 0.',
    },
    {
      t: 'code',
      title: 'Longest stretch with no repeated letter',
      code: {
        cpp: `int longestNoRepeat(const string& s) {
    unordered_map<char, int> cnt;
    int l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r]]++;
        while (cnt[s[r]] > 1) cnt[s[l++]]--;
        best = max(best, r - l + 1);
    }
    return best;
}`,
        java: `static int longestNoRepeat(String s) {
    Map<Character, Integer> cnt = new HashMap<>();
    int l = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        cnt.merge(s.charAt(r), 1, Integer::sum);
        while (cnt.get(s.charAt(r)) > 1) cnt.merge(s.charAt(l++), -1, Integer::sum);
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
        python: `def longest_no_repeat(s):
    cnt, l, best = {}, 0, 0
    for r, ch in enumerate(s):
        cnt[ch] = cnt.get(ch, 0) + 1
        while cnt[ch] > 1:
            cnt[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`,
        js: `function longestNoRepeat(s) {
  const cnt = new Map();
  let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    cnt.set(s[r], (cnt.get(s[r]) ?? 0) + 1);
    while (cnt.get(s[r]) > 1) { cnt.set(s[l], cnt.get(s[l]) - 1); l++; }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
        c: `int longest_no_repeat(const char *s, int n) {
    int cnt[256] = {0}, l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[(unsigned char)s[r]]++;
        while (cnt[(unsigned char)s[r]] > 1) cnt[(unsigned char)s[l++]]--;
        if (r - l + 1 > best) best = r - l + 1;
    }
    return best;
}`,
      },
    },
    {
      t: 'md',
      md: `## Repairing a window instead of forbidding it

You may change at most k letters. What is the longest stretch that can be made of **one** letter?

In any window, keep the letter that is most common and change all the others. So the number of changes is **length − largest count**. If that is at most k, the window can be repaired.`,
    },
    {
      t: 'viz',
      algo: 'sw-replace',
      caption: 'Keep the most common letter and replace the rest: the window is valid while length − maxCount ≤ k.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Forgetting to delete zero counts',
      md: 'If a count drops to 0 but the key stays, size(map) still counts a value that left the window. The "at most k distinct" check then shrinks far too much.',
    },
    {
      t: 'world',
      items: [
        { place: 'Unique visitors', md: 'How many different people came in the last hour? A count per person, repaired as visits come and go.' },
        { place: 'Compressing files', md: 'ZIP looks for repeated text inside a window of the last 32 KB.' },
        { place: 'Playlists', md: 'A shuffle without close repeats keeps a window of the last songs played and avoids them.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Longest without repeats',
          ask: 'What is the longest piece without a repeated letter in "abba"?',
          work: ['a, ab: length 2.', 'b comes again: drop a and the first b. The window is "b".', 'Take in a: "ba", length 2.'],
          answer: '2',
        },
        {
          title: 'With one kind only',
          ask: 'Longest stretch with at most 1 kind in x x y y y x?',
          work: ['x x: length 2.', 'y comes: both x leave.', 'y y y: length 3. Then x comes, and all y leave.'],
          answer: '3',
        },
        {
          title: 'Repair with changes',
          ask: 'You may change 1 letter in "aabac". What is the longest stretch of equal letters you can make?',
          work: ['A window works if its length minus the most frequent count is at most 1.', '"aaba" has 3 a and length 4: 4 − 3 = 1. Good.', '"aabac" has length 5: 5 − 3 = 2. Too many.'],
          answer: '4',
        },
      ],
    },
    { t: 'check', ids: ['sw-q-map-size', 'sw-q-map-delete', 'sw-q-norep-trace', 'sw-q-kd-trace', 'sw-q-replace-rule', 'sw-q-map-array'] },
    {
      t: 'deeper',
      title: 'Jumping l, and the count that never needs to shrink',
      blocks: [
        {
          t: 'md',
          md: `**Jumping instead of stepping.** For "no repeats", store each letter's last index. When s[r] was last seen at index j ≥ l, set l = j + 1 at once. Same O(n), fewer steps.

**Character replacement without rescans.** Keep maxCount as the largest count ever seen and never lower it. The window can only get longer when a bigger maxCount appears, so a stale maxCount never produces a wrong longer answer. It turns O(26 · n) into O(n).

**Arrays beat maps for small alphabets.** With only lowercase letters, int cnt[26] is faster than any hash map and has no worst case.`,
        },
      ],
    },
  ],
}
