import type { Page } from '../../../types'

/* Two pointers: partitioning, merging, the water problems; then the cheatsheet and the chapter test. */

export const partitioning: Page = {
  id: 'partitioning',
  title: 'Partitioning and the Dutch flag',
  summary: 'Split an array into groups in place: two pointers for two groups, three pointers for three. Every swap puts at least one value in its group for good.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Split a class into two queues, passed and not passed, without a second room. Send a pointer from each end: the left one stops at someone in the wrong queue, the right one too, and they swap places. This **partition** step is the engine inside quick sort.`,
    },
    {
      t: 'why',
      problem: 'A row of 3 8 5 2 7 6 1 4 must be split: even numbers in front, odd numbers behind. Their order inside a group does not matter.',
      first: 'Make two new lists, fill them, and copy both back.',
      hurts: 'It works, but it needs a second array as large as the first, and it moves **every** value twice.',
      idea: 'Look for values that are in the **wrong half**. A wrong one on the left and a wrong one on the right can simply change places, and one swap repairs both.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Partition', md: 'Split an array into groups, by moving values inside it.' },
        { term: 'Zone', md: 'A stretch of cells about which you know something, such as "all even".' },
        { term: 'Unknown zone', md: 'The cells nobody has looked at yet. When it is empty, you are done.' },
      ],
    },
    { t: 'viz', algo: 'tp-triage', caption: 'Eight patients, three groups, one walk. Notice when the nurse does not step forward.' },
    {
      t: 'think',
      items: [
        { ask: 'Must the row be sorted?', md: 'No. Only the **group** must be right. That should be cheaper than sorting.' },
        { ask: 'Which values must move at all?', md: 'Only the ones in the wrong part. An odd one in front and an even one behind.' },
        { ask: 'Do these come in pairs?', md: 'Yes. For each wrong one in front there is a wrong one behind, so one swap repairs two.' },
        { ask: 'What is true after every step?', md: 'Everything left of lo is right, and everything right of hi is right. Only the middle is unknown.' },
        { ask: 'So what is the method?', md: 'Shrink the unknown part from both sides and swap what is wrong. This is **partitioning**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Even in front: 5 4 7 2',
      items: [
        { title: 'lo starts at the left', md: '5 is odd, so it is in the wrong place. Stop there.' },
        { title: 'hi starts at the right', md: '2 is even, so it is in the wrong place too. Stop there.' },
        { title: 'Swap', md: '2 4 7 5. Both are right now.' },
        { title: 'Go on', md: 'lo passes 4 and stops at 7. hi moves to that same 7, so the fingers have met. Done: **2 4** and **7 5**, with one swap.' },
      ],
    },
    {
      t: 'viz',
      algo: 'tp-partition',
      caption: 'lo stops at an odd value on the left, hi at an even value on the right; one swap fixes both.',
    },
    {
      t: 'md',
      md: `## Now three groups

Sort a pile of flags in three colours: red, white and blue. Two fingers split a row into two parts, so for three parts we need one more boundary.

Think of the row as a corridor. Reds gather at the left wall, blues at the right wall, whites grow behind the reds. In between are the flags nobody has looked at.`,
    },
    {
      t: 'md',
      md: `For **three** groups (0s, 1s and 2s) use three pointers. The array is always four zones:

| zone | holds |
|---|---|
| a[0..lo − 1] | 0s |
| a[lo..mid − 1] | 1s |
| a[mid..hi] | not looked at yet |
| a[hi + 1..n − 1] | 2s |

Each step looks at a[mid] and shrinks the unknown zone by one.`,
    },
    {
      t: 'viz',
      algo: 'tp-dutch',
      caption: 'A 0 goes to lo, a 2 goes to hi, a 1 stays. Pause after the first swap with hi and decide what mid does next.',
      ask: [{ at: 'two', nth: 1, q: 'tp-q-dutch-mid' }],
    },
    {
      t: 'idea',
      md: 'Name the zones and keep them true after every step: **the code then writes itself**, and so does the proof that it ends sorted.',
      points: ['0: swap with lo, lo + 1, mid + 1', '1: mid + 1', '2: swap with hi, hi − 1 (mid stays)', 'stop when mid > hi'],
    },
    {
      t: 'steps',
      title: 'One more: sort the colours 2 0 1 with three fingers',
      items: [
        { title: 'Look at 2', md: 'It belongs at the back. Swap with the last: 1 0 **2**. The back group has one. Do not step forward.' },
        { title: 'Look at 1', md: 'This one came from the back and was unknown until now. It belongs in the middle. Step forward.' },
        { title: 'Look at 0', md: 'It belongs in front. Swap with the 1: **0** 1 **2**.' },
        { title: 'Done', md: 'Three looks. If we had stepped forward after the first swap, the 1 would never have been looked at.' },
      ],
    },
    {
      t: 'code',
      title: 'Dutch national flag (sort 0s, 1s and 2s)',
      code: {
        cpp: `void dutchFlag(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[hi--]);         // mid stays: the new a[mid] is unseen
    }
}`,
        java: `static void dutchFlag(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; }
        else if (a[mid] == 1) mid++;
        else { int t = a[hi]; a[hi--] = a[mid]; a[mid] = t; }
    }
}`,
        python: `def dutch_flag(a):
    lo = mid = 0
    hi = len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1; mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1`,
        js: `function dutchFlag(a) {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) { [a[lo], a[mid]] = [a[mid], a[lo]]; lo++; mid++; }
    else if (a[mid] === 1) mid++;
    else { [a[mid], a[hi]] = [a[hi], a[mid]]; hi--; }
  }
}`,
        c: `void dutch_flag(int *a, int n) {
    int lo = 0, mid = 0, hi = n - 1;
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; }
        else if (a[mid] == 1) mid++;
        else { int t = a[hi]; a[hi--] = a[mid]; a[mid] = t; }
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Moving mid after a swap with hi',
      md: 'The value that comes back from a[hi] has never been looked at. If mid moves on, a 0 or a 2 can be left in the middle. After a swap with lo it is safe: that value was already a 1.',
    },
    {
      t: 'world',
      items: [
        { place: 'Quick sort', md: 'Its main step is this partition: smaller values left, larger ones right.' },
        { place: 'Priorities', md: 'Moving urgent, normal and low tasks into three groups in one pass.' },
        { place: 'Solid-state drives', md: 'Fewer moves mean fewer writes, and a swap moves only what is in the wrong place.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Negative in front',
          ask: 'Put negative numbers in front in 4 −2 3 −7. One swap or two?',
          work: ['lo stops at 4, hi stops at −7. Swap: −7 −2 3 4.', 'lo passes −2 and stops at 3, where the fingers meet.'],
          answer: 'One swap: −7 −2 3 4',
        },
        {
          title: 'Around a value',
          ask: 'Put values below 5 left of the others in 7 2 9 4 5.',
          work: ['lo stops at 7, hi stops at 4: swap: 4 2 9 7 5.', 'lo passes 2 and stops at 9. hi moves down to 2, so the fingers have crossed.'],
          answer: '4 2 | 9 7 5',
        },
      ],
    },
    { t: 'check', ids: ['tp-q-part-stable', 'tp-q-part-swaps', 'tp-q-dutch-zones', 'tp-q-dutch-trace', 'tp-q-dutch-ends', 'tp-q-dutch-counting'] },
    {
      t: 'deeper',
      title: 'Partitions in quick sort, and stability',
      blocks: [
        {
          t: 'md',
          md: `**Hoare and Lomuto.** Quick sort partitions around a pivot. Hoare's scheme is the two-ends walk from this lesson; Lomuto's is the reader/writer walk from the same-direction lesson. Hoare does about three times fewer swaps on average (Merge, quick and counting sort chapter).

**Three-way quick sort.** With many equal keys, partition into < pivot, = pivot and > pivot with exactly the Dutch flag loop. Equal keys are then never touched again, which saves quick sort from O(n²) on arrays full of repeats.

**Stability.** Both partitions here can reorder equal-group values. A stable partition needs O(n) extra memory, or O(n log n) time in place.`,
        },
      ],
    },
  ],
}

export const merging: Page = {
  id: 'merging',
  title: 'Merging two sorted lists',
  summary: 'One pointer per list. The smaller of the two fronts is the smallest value left, so it goes next. O(n + m).',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Two sorted merit lists from two exam centres must become one. You never need to look past the first unused name in each list: the better of those two is the best name left overall. That single comparison per name is **merging**, the step that makes merge sort work.`,
    },
    {
      t: 'why',
      problem: 'Two exam centres each send a merit list, sorted by marks. The university needs **one** sorted list.',
      first: 'Put both lists together and sort everything again.',
      hurts: 'Sorting 2,00,000 names costs about 35 lakh comparisons, and it throws away the work both centres have already done.',
      idea: 'The best name left must be at the **front** of one of the two lists, because nothing in a sorted list is ahead of its front. So only two names ever need comparing.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Front', md: 'The first unused item of a list.' },
        { term: 'Tail', md: 'What is left in one list after the other one is used up.' },
        { term: 'Stable', md: 'Items that compare as equal keep the order they had before.' },
      ],
    },
    { t: 'viz', algo: 'tp-board', caption: 'Two timetables become one departure board. Only the two fronts are ever compared.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I throw away when I sort everything again?', md: 'The order that both lists already have.' },
        { ask: 'Where can the smallest value be?', md: 'In a sorted list, only at the front. So there are just **two** candidates.' },
        { ask: 'And the second smallest?', md: 'The same argument, after the smallest has been taken away. One of the fronts has moved by one.' },
        { ask: 'What if one list is empty?', md: 'The rest of the other is in order already. Copy it.' },
        { ask: 'So what is the method?', md: 'Compare the two fronts, take the smaller one, move that finger. This is **merging**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Merge 2 6 8 with 3 5 9 (smallest first)',
      items: [
        { title: 'Fronts 2 and 3', md: '2 is smaller. Write **2**. The next front of the first list is 6.' },
        { title: 'Fronts 6 and 3', md: 'Write **3**.' },
        { title: 'Fronts 6 and 5', md: 'Write **5**.' },
        { title: 'Fronts 6 and 9, then 8 and 9', md: 'Write **6**, then **8**. The first list is empty.' },
        { title: 'Copy the tail', md: 'Only 9 is left. Write **9**. The result is 2 3 5 6 8 9.' },
      ],
    },
    {
      t: 'viz',
      algo: 'tp-merge',
      caption: 'Compare the two fronts, write the smaller, advance that pointer. When one list runs out, copy the other.',
      ask: [{ at: 'take', nth: 4, q: 'tp-q-merge-next' }],
    },
    {
      t: 'md',
      md: `Each comparison writes one value, so merging n and m values costs **at most n + m − 1 comparisons** and O(n + m) time.

Taking from A when the fronts are **equal** keeps the merge stable: equal values stay in their original order, A's before B's.

Merging also answers set questions on sorted data. For the **intersection**, advance the smaller front; when the fronts are equal, record the value and advance both.`,
    },
    {
      t: 'idea',
      md: 'The smallest remaining value is always at one of the two fronts, **so a merge never looks back**.',
      points: ['compare A[i] and B[j]', 'write the smaller, advance it', 'ties: take A first (stable)', 'copy the leftover tail'],
    },
    {
      t: 'steps',
      title: 'One more, inside one array: put 2 7 into 3 5 9 _ _',
      items: [
        { title: 'The free room is at the back', md: 'So fill from the back, with the **largest** value first.' },
        { title: '9 or 7?', md: '9 goes to the last cell: 3 5 9 _ **9**.' },
        { title: '5 or 7?', md: '7 goes before it: 3 5 9 **7 9**.' },
        { title: '5 or 2, then 3 or 2', md: '5, then 3: 3 **3 5 7 9**. Last, the 2: **2 3 5 7 9**. No unread value was ever overwritten.' },
      ],
    },
    {
      t: 'md',
      md: `## Merging without a new array

List A has empty cells at its end, just enough for B. Writing from the front would run over values of A that are still needed.

The empty cells are at the **back**, so start there and write the **largest** first. The free space can never run out before a value has been moved.`,
    },
    {
      t: 'viz',
      algo: 'tp-merge-back',
      caption: 'When A has room at its end, merge from the back: the larger last value fills the last free cell, so nothing unread is overwritten.',
    },
    {
      t: 'code',
      title: 'Merge B into A from the back (A has room for both)',
      code: {
        cpp: `void mergeBack(vector<int>& A, int m, const vector<int>& B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
        else A[w--] = B[j--];
    }                                   // A's leftovers are already in place
}`,
        java: `static void mergeBack(int[] A, int m, int[] B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
        else A[w--] = B[j--];
    }
}`,
        python: `def merge_back(A, m, B, n):
    i, j, w = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and A[i] > B[j]:
            A[w] = A[i]; i -= 1
        else:
            A[w] = B[j]; j -= 1
        w -= 1`,
        js: `function mergeBack(A, m, B, n) {
  let i = m - 1, j = n - 1, w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
    else A[w--] = B[j--];
  }
}`,
        c: `void merge_back(int *A, int m, const int *B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
        else A[w--] = B[j--];
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Forgetting the tail',
      md: 'The main loop stops when either list is empty. The rest of the other list is still unwritten; without the final copy the output is too short. (Merging from the back only needs B\'s tail: A\'s leftovers are already in place.)',
    },
    {
      t: 'world',
      items: [
        { place: 'Sorting huge files', md: 'Sort pieces that fit in memory, then merge the sorted pieces from disk.' },
        { place: 'Your inbox', md: 'Mails from two accounts, each sorted by time, shown as one list.' },
        { place: 'Git', md: 'To compare two versions of a folder, it walks their two sorted lists of names side by side.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Common dates',
          ask: 'Two sorted lists 3 7 12 20 and 5 7 20 25. Which dates are in both?',
          work: ['3 < 5: move the first. 7 > 5: move the second.', '7 = 7: note it, move both.', '12 < 20: move the first. 20 = 20: note it.'],
          answer: '7 and 20',
        },
        {
          title: 'Squares in order',
          ask: 'Squares of the sorted list −4 −1 2 3, again sorted, without sorting.',
          work: ['The largest square is at one of the ends: 16 or 9.', 'Take 16, then 9 (from 3), then 4 (from 2), then 1.', 'Written from the back.'],
          answer: '1 4 9 16',
        },
      ],
    },
    { t: 'check', ids: ['tp-q-merge-cost', 'tp-q-merge-stable', 'tp-q-merge-tail', 'tp-q-merge-back-why', 'tp-q-intersect', 'tp-q-merge-k'] },
    {
      t: 'deeper',
      title: 'Merging many lists, and sorted squares',
      blocks: [
        {
          t: 'md',
          md: `**k sorted lists.** Merging them one after another costs O(k · N) for N values in total. A min-heap holding each list's front gives O(N log k) (Heaps chapter); merging in pairs, like merge sort's levels, gives the same bound.

**Squares of a sorted array.** For −4 −1 0 3 10 the squares are not sorted, but the largest square is always at one of the two ends. Fill the output from the back with two pointers at the ends: O(n), no sort needed.

**Median of two sorted arrays.** A merge finds it in O(n + m); binary search on the cut finds it in O(log(min(n, m))) (Binary search chapter).`,
        },
      ],
    },
  ],
}

export const water: Page = {
  id: 'water',
  title: 'The water problems',
  summary: 'Two classic problems where the shorter side decides: the container with most water, and trapping rain water, each in one pass.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: `Walls of different heights stand in a row. Which two walls hold the most water between them? And after rain, how much water stays trapped between all the bars? Both look like O(n²) searches, and both fall to two pointers because **the shorter side decides**.`,
    },
    {
      t: 'why',
      problem: 'Walls of different heights stand in a row. Which two of them hold the most water between them?',
      first: 'Try every pair of walls: the width between them times the shorter wall.',
      hurts: '100 walls make 4,950 pairs, and 1,00,000 walls make about 5 billion.',
      idea: 'Start with the **widest** pair. Any other pair is narrower, so it can win only by being taller. The water spills over the **shorter** wall, so keeping that wall can never help.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Width', md: 'How many steps apart the two walls stand.' },
        { term: 'Water level', md: 'The height of the shorter wall. Above it, water flows away.' },
        { term: 'leftMax, rightMax', md: 'The tallest wall met so far from the left, and from the right.' },
      ],
    },
    { t: 'viz', algo: 'tp-rain', caption: 'Seven roofs after the rain. For each one, find the highest wall on both sides.' },
    {
      t: 'think',
      items: [
        { ask: 'What decides the level between two walls?', md: 'The **lower** one. A higher partner does not help.' },
        { ask: 'Which pair should I look at first?', md: 'The two outer walls. No pair is wider, so width can only be lost from now on.' },
        { ask: 'Which finger may I move?', md: 'If I keep the lower wall and come closer, the width shrinks and the level cannot rise. So the lower wall has given its best.' },
        { ask: 'So what is the method?', md: 'Move the finger at the **lower** wall and remember the best area. The same reason, "the lower side decides", solves trapped rain.' },
      ],
    },
    {
      t: 'steps',
      title: 'Walls 3 1 5 4: which pair holds the most?',
      items: [
        { title: 'Walls 3 and 4', md: 'Width 3, level min(3, 4) = 3. Area **9**.' },
        { title: 'Which one to move?', md: 'Keep wall 3 and every other partner is closer, with a level of at most 3. So wall 3 is finished.' },
        { title: 'Walls 1 and 4', md: 'Width 2, level 1. Area 2. Now wall 1 is finished.' },
        { title: 'Walls 5 and 4', md: 'Width 1, level 4. Area 4.' },
        { title: 'Best', md: '**9**, after 3 looks instead of 6.' },
      ],
    },
    {
      t: 'viz',
      algo: 'tp-container',
      caption: 'Area = width × the shorter wall. Moving the shorter wall is the only move that could ever help.',
      ask: [{ at: 'area', nth: 2, q: 'tp-q-container-area' }],
    },
    {
      t: 'md',
      md: `**Container.** Start with the widest pair. If h[lo] < h[hi], every container keeping h[lo] with a closer right wall is narrower and no taller, so discard h[lo]. Each step rules out a whole row of pairs: O(n).

**Trapping rain.** Water above bar i is min(tallest left, tallest right) − h[i]. If h[lo] < h[hi], a wall at least h[hi] tall stands on the right, so **leftMax alone decides** the water at lo.`,
    },
    {
      t: 'idea',
      md: 'When an answer depends on the **minimum of two sides**, move the pointer on the smaller side: the larger side can only make things better for it.',
      points: ['container: move the shorter wall', 'rain: settle the side with the smaller max', 'each step settles one index', 'O(n) time, O(1) memory'],
    },
    {
      t: 'steps',
      title: 'One more: trapped water with two fingers, in 2 0 3 1 4',
      items: [
        { title: 'Ends 2 and 4', md: 'The left side is lower. Whatever stands in between, the right side holds at least 4. So the left side decides.' },
        { title: 'Left finger to 0', md: 'The highest on the left is 2. Water: 2 − 0 = **2**.' },
        { title: 'Left finger to 3', md: 'A new highest, 3. No water on top of it.' },
        { title: 'Left finger to 1', md: 'Water: 3 − 1 = **2**. Total **4**, and each cell was looked at once.' },
      ],
    },
    {
      t: 'md',
      md: `## Now it rains on all the walls

This is another question. Stand on **one** bar and look both ways. Water above you is held by the tallest wall on your left and the tallest on your right, and it stands as high as the **lower** of the two.

- Tallest left 2, tallest right 3, your bar 0: the water is 2 deep.
- Your bar is the tallest on one side: no water stays on you.`,
    },
    {
      t: 'viz',
      algo: 'tp-trap',
      caption: 'The side whose bar is lower is settled: its water is its own side\'s maximum minus its height. Pause on the deepest bar.',
      ask: [{ at: 'left', nth: 6, q: 'tp-q-trap-cell' }],
    },
    {
      t: 'code',
      title: 'Trapping rain water',
      code: {
        cpp: `long long trap(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1, leftMax = 0, rightMax = 0;
    long long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) { leftMax = max(leftMax, h[lo]); water += leftMax - h[lo++]; }
        else { rightMax = max(rightMax, h[hi]); water += rightMax - h[hi--]; }
    }
    return water;
}`,
        java: `static long trap(int[] h) {
    int lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0;
    long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) { leftMax = Math.max(leftMax, h[lo]); water += leftMax - h[lo++]; }
        else { rightMax = Math.max(rightMax, h[hi]); water += rightMax - h[hi--]; }
    }
    return water;
}`,
        python: `def trap(h):
    lo, hi = 0, len(h) - 1
    left_max = right_max = water = 0
    while lo < hi:
        if h[lo] < h[hi]:
            left_max = max(left_max, h[lo])
            water += left_max - h[lo]; lo += 1
        else:
            right_max = max(right_max, h[hi])
            water += right_max - h[hi]; hi -= 1
    return water`,
        js: `function trap(h) {
  let lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    if (h[lo] < h[hi]) { leftMax = Math.max(leftMax, h[lo]); water += leftMax - h[lo++]; }
    else { rightMax = Math.max(rightMax, h[hi]); water += rightMax - h[hi--]; }
  }
  return water;
}`,
        c: `long long trap(const int *h, int n) {
    int lo = 0, hi = n - 1, left_max = 0, right_max = 0;
    long long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) { if (h[lo] > left_max) left_max = h[lo]; water += left_max - h[lo++]; }
        else { if (h[hi] > right_max) right_max = h[hi]; water += right_max - h[hi--]; }
    }
    return water;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Container is not rain',
      md: 'The container problem ignores the walls between the two chosen ones; trapping rain counts water above every bar. Using one formula for the other is a common interview slip.',
    },
    {
      t: 'world',
      items: [
        { place: 'Dams and tanks', md: 'How much a tank holds is decided by its lowest edge, never by its highest.' },
        { place: 'Flood maps', md: 'On a height map, engineers ask where rain collects and how deep it gets.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which two walls?',
          ask: 'Walls 1 6 2 5 4. Which pair holds the most?',
          work: ['1 and 4: width 4, level 1, area 4. Move from the 1.', '6 and 4: width 3, level 4, area 12. Move from the 4.', '6 and 5: width 2, level 5, area 10. Then 6 and 2: area 2.'],
          answer: '6 and 4, area 12',
        },
        {
          title: 'Does it hold water?',
          ask: 'Roofs 1 2 3 4. How much rain stays?',
          work: ['The highest on the left of any roof, itself included, is the roof itself.', 'The lower of the two sides is then the roof\'s own height.', 'Depth 0 everywhere.'],
          answer: 'None: it all runs off to the left',
        },
      ],
    },
    { t: 'check', ids: ['tp-q-container-why', 'tp-q-container-trace', 'tp-q-rain-formula', 'tp-q-rain-total', 'tp-q-rain-side', 'tp-q-water-diff'] },
    {
      t: 'deeper',
      title: 'Three ways to trap rain',
      blocks: [
        {
          t: 'md',
          md: `**Prefix maxima.** Build leftMax[i] and rightMax[i] in two passes, then sum min(leftMax[i], rightMax[i]) − h[i]. O(n) time and O(n) memory, and the easiest to prove.

**Monotonic stack.** Keep indices of falling bars; when a taller bar arrives, pop and fill the "pool" between it and the new left wall, layer by layer. O(n), and it counts water horizontally instead of per column (Stacks chapter).

**Two pointers** (this lesson) is the prefix-maxima idea with the arrays removed: whichever side has the smaller max so far already knows its true bound.

**In 2D** (a height map on a grid) the same "smaller side decides" idea becomes a priority queue that always grows from the lowest wall.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: two pointers',
  summary: 'Every two-pointer pattern on one page: where the pointers start, when each moves, and what it costs.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| The problem says | Pointers |
|---|---|
| reverse, palindrome | **both ends**, step inwards |
| filter in place, keep order | **reader + writer**, same way |
| pair with sum, array sorted | **ends**: small → lo+1, big → hi−1 |
| triples or quadruples | **fix one**, pair search on the rest |
| split into 2 or 3 groups | **ends** or **lo, mid, hi** |
| two sorted lists | **one per list**, take the smaller |
| water, min of two sides | **move the smaller side** |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'reverse, palindrome, partition', time: 'O(n)', space: 'O(1)' },
        { op: 'filter in place (dedupe, move zeroes)', time: 'O(n)', space: 'O(1)' },
        { op: 'pair sum on sorted data', time: 'O(n)', space: 'O(1)', note: 'plus O(n log n) to sort' },
        { op: '3-sum / 4-sum', time: 'O(n²) / O(n³)', space: 'O(1) extra' },
        { op: 'merge two sorted lists', time: 'O(n + m)', space: 'O(n + m) output' },
        { op: 'container, trapping rain', time: 'O(n)', space: 'O(1)' },
      ],
    },
    {
      t: 'code',
      title: 'The three skeletons',
      code: {
        cpp: `// opposite ends
for (int lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
// reader and writer
int w = 0; for (int r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
// merge
while (i < n && j < m) out.push_back(A[i] <= B[j] ? A[i++] : B[j++]);`,
        java: `for (int lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
int w = 0; for (int r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
while (i < n && j < m) out[k++] = A[i] <= B[j] ? A[i++] : B[j++];`,
        python: `lo, hi = 0, n - 1
while lo < hi: ...                    # use a[lo], a[hi]; move one or both
w = 0
for r in range(n):
    if keep(a[r]): a[w] = a[r]; w += 1
while i < n and j < m: ...            # take the smaller front`,
        js: `for (let lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
let w = 0; for (let r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
while (i < n && j < m) out.push(A[i] <= B[j] ? A[i++] : B[j++]);`,
        c: `for (int lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
int w = 0; for (int r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
while (i < n && j < m) out[k++] = A[i] <= B[j] ? A[i++] : B[j++];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The five bugs',
      md: '1. Two pointers on unsorted data where the proof needs order. 2. `lo <= hi` that touches the middle twice. 3. Comparing with a[r − 1] instead of the last kept value. 4. Moving mid after a swap with hi. 5. Forgetting to skip duplicates in 3-sum.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: two pointers',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of the chapter, mixed. Aim for 16 or more before moving on to the sliding window.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'tp-t-reverse',
        'tp-t-palindrome',
        'tp-t-pattern',
        'tp-t-dedupe',
        'tp-t-zeroes',
        'tp-t-writer-fill',
        'tp-t-pair',
        'tp-t-pair-proof',
        'tp-t-count',
        'tp-t-3sum',
        'tp-t-3sum-dup',
        'tp-t-ksum',
        'tp-t-dutch',
        'tp-t-dutch-order',
        'tp-t-merge',
        'tp-t-merge-back',
        'tp-t-container',
        'tp-t-rain',
        'tp-t-match',
        'tp-t-which',
      ],
    },
  ],
}
