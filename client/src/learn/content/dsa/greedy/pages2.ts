import type { Page } from '../../../types'

/* Greedy, lessons 5–7, the cheatsheet and the chapter test. */

export const huffman: Page = {
  id: 'huffman',
  title: 'Huffman coding and greedy with a heap',
  summary: 'Join the two lightest, again and again: the best prefix code, cheapest rope joins, and more.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'A file has 100 letters: 45 A, 13 B, 12 C, 16 D, 9 E and 5 F. With 3 bits per letter it needs 300 bits. Can frequent letters get shorter codes, and rare ones longer, so the total drops?',
    },
    {
      t: 'why',
      problem: 'A computer stores letters as 0s and 1s. With six letters, every letter gets a 3-bit code, because 2 bits make only four different patterns.',
      first: 'Give every letter a code of the same length. It is simple, and easy to read back.',
      hurts: 'A appears 45 times and F only 5 times, yet both cost 3 bits every time. The most common letter wastes the most space.',
      idea: 'Let common letters have **short** codes and rare letters **long** ones. To decide who goes deep, keep joining the two rarest.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Bit', md: 'One 0 or 1, the smallest piece of stored data.' },
        { term: 'Frequency', md: 'How many times a letter appears.' },
        { term: 'Prefix code', md: 'A set of codes in which no code is the beginning of another.' },
        { term: 'Min-heap', md: 'A structure that hands you the smallest item quickly, in O(log n) steps.' },
      ],
    },
    { t: 'viz', algo: 'gr-bit-bill', caption: 'Watch the two bills grow side by side. Which letters pay for the saving?' },
    {
      t: 'md',
      md: 'Short codes save space, but they cannot be chosen freely. Here is what goes wrong with careless ones.',
    },
    {
      t: 'steps',
      title: 'Why the codes must be chosen with care',
      items: [
        { title: 'Try short codes for everyone', md: 'Say A = 0, B = 1 and C = 01.' },
        { title: 'Read back 01', md: 'Is it C, or A followed by B? Nobody can tell. The file is ruined.' },
        { title: 'Find the reason', md: 'The code of A is the beginning of the code of C.' },
        { title: 'Put letters only at the ends of a tree', md: 'Go left for 0, right for 1, and stop at a letter. No letter sits on the way to another, so every file reads back in one way.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-huffman',
      caption: 'The queue is the min-heap, lightest first. Each round joins the two lightest trees.',
      ask: [{ at: 'merge', nth: 1, q: 'gr-q-huffman-next' }],
    },
    {
      t: 'md',
      md: 'Each letter\'s code is its path from the root: left is 0, right is 1. No code is the start of another (a **prefix code**), so a bit string decodes in only one way. Every join adds one bit to every letter below it, so the total bits are the sum of all the join weights.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Which letters should pay with long codes?', md: 'The rare ones, because their long code is used least often.' },
        { ask: 'Who sits deepest in the tree?', md: 'The two rarest letters. If a common letter were deeper, swapping it with a rare one would save bits.' },
        { ask: 'Can I settle those two now?', md: 'Yes. Join them. From now on they always move together, like one letter with their total count.' },
        { ask: 'So what is the method?', md: 'The question comes back with one letter fewer. Join the two rarest until one tree is left. That is **Huffman coding**.' },
      ],
    },
    {
      t: 'idea',
      md: '**Join the two lightest trees** until one is left. Rare letters end up deepest.',
      points: ['A min-heap makes each round O(log n)', 'Total cost = sum of every join', 'Same rule: cheapest way to join ropes or files'],
    },
    {
      t: 'code',
      title: 'Total cost of Huffman joins (also: joining ropes)',
      code: {
        cpp: `long long joinCost(const vector<long long>& w) {
    priority_queue<long long, vector<long long>, greater<long long>> pq(w.begin(), w.end());
    long long cost = 0;
    while (pq.size() > 1) {
        long long x = pq.top(); pq.pop();
        long long y = pq.top(); pq.pop();
        cost += x + y;                  // every leaf under this join gets one bit deeper
        pq.push(x + y);
    }
    return cost;
}`,
        java: `static long joinCost(long[] w) {
    PriorityQueue<Long> pq = new PriorityQueue<>();
    for (long x : w) pq.add(x);
    long cost = 0;
    while (pq.size() > 1) {
        long x = pq.poll(), y = pq.poll();
        cost += x + y;                  // every leaf under this join gets one bit deeper
        pq.add(x + y);
    }
    return cost;
}`,
        python: `import heapq

def join_cost(w):
    pq = list(w)
    heapq.heapify(pq)
    cost = 0
    while len(pq) > 1:
        x = heapq.heappop(pq)
        y = heapq.heappop(pq)
        cost += x + y                   # every leaf under this join gets one bit deeper
        heapq.heappush(pq, x + y)
    return cost`,
        js: `function joinCost(w) {
  const h = [];                         // a small binary min-heap
  const push = (x) => {
    h.push(x);
    for (let i = h.length - 1; i > 0; ) {
      const p = (i - 1) >> 1;
      if (h[p] <= h[i]) break;
      [h[p], h[i]] = [h[i], h[p]]; i = p;
    }
  };
  const pop = () => {
    const top = h[0], last = h.pop();
    if (h.length) {
      h[0] = last;
      for (let i = 0; ; ) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < h.length && h[l] < h[m]) m = l;
        if (r < h.length && h[r] < h[m]) m = r;
        if (m === i) break;
        [h[m], h[i]] = [h[i], h[m]]; i = m;
      }
    }
    return top;
  };
  for (const x of w) push(x);
  let cost = 0;
  while (h.length > 1) {
    const x = pop(), y = pop();
    cost += x + y;
    push(x + y);
  }
  return cost;
}`,
        c: `static long long h[200005]; static int hn = 0;   /* binary min-heap */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) {
        long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2;
    }
}
static long long pop(void) {
    long long top = h[0]; h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] < h[m]) m = l;
        if (r < hn && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}
long long join_cost(const long long *w, int n) {
    hn = 0;
    for (int i = 0; i < n; i++) push(w[i]);
    long long cost = 0;
    while (hn > 1) {
        long long x = pop(), y = pop();
        cost += x + y;
        push(x + y);
    }
    return cost;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'A heap turns many greedy ideas into code: "always take the cheapest / richest / earliest-ending thing available **now**". Course deadlines, project capital and refuelling stops all work this way (see the practice problems).',
    },
    {
      t: 'examples',
      items: [
        { title: 'Joining ropes', ask: 'Ropes are 2, 3 and 7 metres. A join costs the total length. What is the cheapest way to make one rope?', work: ['Join the two shortest: 2 + 3 = 5.', 'Join 5 and 7: 12.', 'The cost is 5 + 12 = 17. Starting with 3 + 7 would cost 10 + 12 = 22.'], answer: '17' },
        { title: 'A short message', ask: 'Code the word NANA! with as few bits as possible.', work: ['N comes twice, A twice, and ! once.', 'Join the two rarest, ! and A: 3. Join that with N: 5.', 'The total is the sum of the joins: 3 + 5 = 8 bits. Two bits per letter would need 10.'], answer: '8 bits' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'ZIP and PNG files', md: 'Both use the DEFLATE method, which ends with Huffman codes.' },
        { place: 'JPEG photos', md: 'The usual kind of JPEG stores its numbers with Huffman codes.' },
        { place: 'Joining files or ropes', md: 'When a join costs the total size, joining the two smallest first is the cheapest plan.' },
      ],
    },
    { t: 'check', ids: ['gr-q-huffman-total', 'gr-q-prefix-code', 'gr-q-huffman-heap', 'gr-q-rope-order', 'gr-q-huffman-depth'] },
    {
      t: 'deeper',
      title: 'Why Huffman is optimal, and k-ary joins',
      blocks: [
        {
          t: 'md',
          md: 'Cost of a code tree: B(T) = Σ f(c) · depth(c). Two lemmas.\n\n**1. The two rarest letters can be deepest siblings.** In an optimal tree take two sibling leaves a, b at the greatest depth (a full optimal tree always has them). Swap a with the rarest letter x: f(x) ≤ f(a) and depth(x) ≤ depth(a), so the change f(x)·(depth a − depth x) − f(a)·(depth a − depth x) ≤ 0. Do the same for b and the second rarest y.\n\n**2. Merging them reduces the problem.** Replace x and y by one letter z with f(z) = f(x) + f(y). For any tree T′ on the smaller alphabet, splitting z into x and y gives B(T) = B(T′) + f(x) + f(y). The added term is a constant, so an optimal T′ gives an optimal T.\n\nInduction on the number of letters finishes the proof.',
        },
        {
          t: 'md',
          md: '**Joining k at a time** (k-ary codes, merging k files per pass): every join takes k trees, so it only works out when (n − 1) is divisible by (k − 1). Add zero-weight dummy leaves until it is, then always join the k lightest. Forgetting the dummies puts a small join at the top of the tree, where it costs the most.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Huffman with a binary heap', time: 'O(n log n)', space: 'O(n)' },
            { op: 'Huffman from sorted weights (two queues)', time: 'O(n)', space: 'O(n)', note: 'joins come out in rising order, so a second queue replaces the heap' },
          ],
        },
      ],
    },
  ],
}

export const greedySweeps: Page = {
  id: 'greedy-sweeps',
  title: 'Greedy scans: candy, cuts and digits',
  summary: 'One pass per rule, cutting as early as allowed, and keeping the smallest digits in front.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'Children stand in a line with ratings. Each gets at least one sweet, and a child rated higher than a neighbour must get more than that neighbour. What is the fewest sweets in total?',
    },
    {
      t: 'why',
      problem: 'A line of items has rules between **neighbours**. Each child\'s sweets depend on the left child and the right child, and theirs depend on their own neighbours.',
      first: 'Give everyone one sweet. Then look for a broken rule, add a sweet, and look again until nothing is broken.',
      hurts: 'Fixing one child can break the next, so you go up and down the line many times. A long line can need about n passes over n children.',
      idea: 'Take **one rule at a time**, in the direction where the neighbour is already settled. One pass left to right, one pass right to left, and it is finished.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Scan, or sweep', md: 'Walking once along the line and doing a little work at each item.' },
        { term: 'Pass', md: 'One complete scan from one end to the other.' },
        { term: 'Stack', md: 'A pile where you add and remove only at the top. It is used here to take back the latest digit.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-candy-fix',
      caption: 'Watch how one fix creates the next complaint, on the left of it.',
    },
    {
      t: 'md',
      md: 'The fixes were right. The order of the fixes was wrong. Now give each rule its own walk.',
    },
    {
      t: 'steps',
      title: 'Four children rated 2, 4, 3, 1',
      items: [
        { title: 'Everyone gets one', md: '1 1 1 1.' },
        { title: 'Left to right', md: 'A child rated higher than the left neighbour gets one more than that neighbour. Only the second child does: 1 2 1 1.' },
        { title: 'Right to left', md: 'The third child beats the fourth, so gets 2. The second beats the third, so needs at least 3: 1 3 2 1.' },
        { title: 'Check both rules', md: 'Every higher child has more than a lower neighbour. Total 7, after just two passes.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-candy',
      caption: 'The first pass fixes left neighbours, the second fixes right neighbours.',
      ask: [{ at: 'left', nth: 8, q: 'gr-q-candy-total' }],
    },
    {
      t: 'md',
      md: 'Why two walks, and why in opposite directions? Follow the complaints.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What went wrong before?', md: 'We fixed a child before the child it depends on was settled.' },
        { ask: 'Who depends on whom?', md: 'For the rule about the left neighbour, each child depends only on the child to the left.' },
        { ask: 'Which direction fits that rule?', md: 'Walk from the left, and the neighbour is already settled each time. One walk is enough for that rule.' },
        { ask: 'And the other rule?', md: 'It is the mirror image, so walk from the right and keep the larger number. One pass per rule: a **two-pass scan**.' },
      ],
    },
    {
      t: 'idea',
      md: 'Many greedy problems are a **scan**: walk once (or once each way), keep one small fact, and fix things the moment a rule needs it.',
      points: ['Two rules, two passes; take the max', 'Cut a piece as early as the rule allows', 'Early digits matter most: drop a bigger digit before a smaller one'],
    },
    {
      t: 'code',
      title: 'Candy in two passes',
      code: {
        cpp: `long long candy(const vector<int>& r) {
    int n = r.size();
    vector<long long> c(n, 1);
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
    return accumulate(c.begin(), c.end(), 0LL);
}`,
        java: `static long candy(int[] r) {
    int n = r.length;
    long[] c = new long[n];
    Arrays.fill(c, 1);
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
    long s = 0;
    for (long x : c) s += x;
    return s;
}`,
        python: `def candy(r):
    n = len(r)
    c = [1] * n
    for i in range(1, n):
        if r[i] > r[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if r[i] > r[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)`,
        js: `function candy(r) {
  const n = r.length, c = new Array(n).fill(1);
  for (let i = 1; i < n; i++)
    if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--)
    if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c.reduce((s, x) => s + x, 0);
}`,
        c: `long long candy(const int *r, int n, long long *c) {   /* c has room for n */
    for (int i = 0; i < n; i++) c[i] = 1;
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1] && c[i + 1] + 1 > c[i]) c[i] = c[i + 1] + 1;
    long long s = 0;
    for (int i = 0; i < n; i++) s += c[i];
    return s;
}`,
      },
    },
    {
      t: 'md',
      md: '**Cutting a string.** Split a string into as many pieces as possible so that each letter appears in only one piece. Stretch the current piece to the last place any of its letters appears; cut the moment you reach that point.',
    },
    { t: 'viz', algo: 'gr-partition', caption: 'The piece grows to the farthest last-appearance of its letters, then is cut.' },
    {
      t: 'md',
      md: '**Smallest number after removing k digits.** The leftmost digit matters most. Whenever a digit is bigger than the one after it, removing it makes the number smaller. A stack does this in one pass.',
    },
    {
      t: 'steps',
      title: 'Remove 2 digits from 4 2 7 1',
      items: [
        { title: 'Which digit matters most?', md: 'The first one. We want it small.' },
        { title: '4 is followed by 2', md: 'Removing 4 puts 2 in front: 2 7 1.' },
        { title: '2 is followed by 7', md: 'Keep 2. Removing it would make the front bigger.' },
        { title: '7 is followed by 1', md: 'Remove 7: 2 1. Both removals are used, and 21 is the smallest result.' },
      ],
    },
    { t: 'viz', algo: 'gr-remove-digits', caption: 'The stack keeps the digits we hold. A smaller new digit pushes bigger ones out while removals remain.' },
    {
      t: 'examples',
      items: [
        { title: 'Buy low, sell high', ask: 'A price goes 3, 5, 4, 8. You may buy and sell as often as you like. What is the most you can earn?', work: ['Take every rise between two neighbouring days, and skip every fall.', '3 to 5 gives 2. 5 to 4 is a fall. 4 to 8 gives 4.'], answer: '6' },
        { title: 'Watering plants', ask: 'Flowers stand on spots 1 0 0 0 1. No two flowers may be neighbours. How many more fit?', work: ['Walk from the left and plant at the first spot with empty neighbours.', 'The 2nd spot is next to a flower. The 3rd has two empty neighbours: plant.', 'The 4th is now next to a flower on both sides.'], answer: '1' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Rain water between buildings', md: 'The water above each spot depends on the tallest wall on each side: one pass from each side.' },
        { place: 'Cutting a log into sessions', md: 'Keep stretching the current piece while something ties it to what follows, then cut.' },
        { place: 'Rounding down a number', md: 'Keeping the smallest digits in front is what makes the whole number small.' },
      ],
    },
    { t: 'check', ids: ['gr-q-candy-one-pass', 'gr-q-partition-out', 'gr-q-remove-digits', 'gr-q-scan-why-max', 'gr-q-remove-tail'] },
    {
      t: 'deeper',
      title: 'Why each scan is optimal',
      blocks: [
        {
          t: 'md',
          md: '**Candy.** Let L[i] be the length of the strictly rising run ending at i from the left, and R[i] the same from the right. Any valid answer has c[i] ≥ L[i] (walk down the run: each step needs one more) and c[i] ≥ R[i]. The two passes compute exactly max(L[i], R[i]), and that assignment satisfies both rules. So it is the smallest possible, child by child.',
        },
        {
          t: 'md',
          md: '**Partition labels.** A cut after position i is allowed exactly when every letter in s[0..i] has its last appearance ≤ i. The scan cuts at every allowed point, and the pieces between allowed points cannot be split further. Taking every allowed cut gives the most pieces.',
        },
        {
          t: 'md',
          md: '**Remove k digits.** Compare two results of the same length digit by digit: the first difference decides. Removing the first digit that is bigger than its right neighbour makes that position smaller and keeps everything before it, so it gives the smallest result for one removal. Doing it k times is safe, because after one removal the same reasoning applies to the new number. The stack does all k in O(n): each digit is pushed and popped at most once. If the digits left are rising, remove from the end; finally strip leading zeros (an empty result is "0").',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Candy', time: 'O(n)', space: 'O(n)' },
            { op: 'Partition labels', time: 'O(n)', space: 'O(alphabet)' },
            { op: 'Remove k digits', time: 'O(n)', space: 'O(n)' },
          ],
        },
      ],
    },
  ],
}

export const greedyFails: Page = {
  id: 'greedy-fails',
  title: 'When greedy fails',
  summary: 'Coins 1, 3, 4 and whole-item knapsacks: how to catch a wrong greedy before it costs you.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'A country has coins of 1, 3 and 4. You must pay 6. The greedy rule, "largest coin that fits", takes 4, then 1, then 1. Is three coins the best?',
    },
    {
      t: 'why',
      problem: 'Greedy is fast and feels right, so it is tempting to use it everywhere. Some problems punish that, and the program gives **no error**, just a worse answer.',
      first: 'Test the rule on one example. It works, so trust it.',
      hurts: 'With coins 1, 3 and 4, greedy is perfect for 1, 2, 3, 4 and 5. It fails at 6. One lucky example proves nothing.',
      idea: 'Try to **break** your own rule before you trust it. Ask of each choice: can taking this now spoil something better later?',
    },
    {
      t: 'terms',
      items: [
        { term: 'Counterexample', md: 'One input where the rule gives a worse answer than the best. One is enough to kill the rule.' },
        { term: 'Brute force', md: 'Trying every possibility. Slow, but always right, so it is good for checking.' },
        { term: 'Dynamic programming', md: 'Solving every smaller case once and building on the answers. The next chapters teach it.' },
      ],
    },
    { t: 'viz', algo: 'gr-near-road', caption: 'At each place the driver sees only the next road. Compare the two totals at the end.' },
    {
      t: 'md',
      md: 'The driver never saw the long road coming. The same thing happens when you pack a bag.',
    },
    {
      t: 'steps',
      title: 'Break a rule by hand: a bag that holds 4 kg',
      items: [
        { title: 'The items', md: 'A lamp of 3 kg worth ₹90, and two books of 2 kg worth ₹50 each.' },
        { title: 'The greedy rule', md: 'Best value per kilo first. The lamp gives ₹30 per kilo, a book ₹25.' },
        { title: 'Greedy packs', md: 'The lamp goes in. 1 kg is left, and no book fits. Worth ₹90.' },
        { title: 'The better bag', md: 'Two books fill all 4 kg. Worth ₹100. The best-looking item left a hole that nothing could fill.' },
      ],
    },
    {
      t: 'viz',
      algo: 'gr-coins-fail',
      caption: 'First greedy pays. Then a table fills the best count for every amount up to 6.',
      ask: [{ at: 'init', q: 'gr-q-coins-best' }],
    },
    {
      t: 'md',
      md: 'Greedy fails when today\'s best choice can **block** a better future. Taking the 4 leaves 2, which only 1 + 1 can pay. The table that tries every last coin is **dynamic programming** (chapters DP I to III).',
    },
    {
      t: 'think',
      title: 'How to doubt a rule before you trust it',
      items: [
        { ask: 'What exactly is my rule?', md: '"Always take the largest coin that fits."' },
        { ask: 'What does the choice destroy?', md: 'Taking the 4 leaves 2. Is 2 awkward to pay? Yes: only 1 + 1.' },
        { ask: 'Can I build a small trap?', md: 'I want an amount where two middle coins do the job neatly. 3 + 3 = 6 is one.' },
        { ask: 'So what do I do with any greedy idea?', md: 'Hunt for a **counterexample** first. One trap kills the rule. If none turns up, look for a swap proof before trusting it.' },
      ],
    },
    {
      t: 'idea',
      md: 'Before you trust a greedy rule, **try to break it**: small hand examples first, then a brute force compared on many random tests.',
      points: ['No proof yet? Treat greedy as a guess', 'A counterexample usually has 3 to 5 items', 'If greedy breaks, think DP'],
    },
    {
      t: 'md',
      md: 'Knapsacks show the line clearly. If you may **cut** items (rice, petrol), filling by value per kilo is optimal. If items are **whole** (a laptop), the same rule can leave unusable space.',
    },
    {
      t: 'steps',
      title: 'Rice, dal and a 4 kg bag: cutting allowed',
      items: [
        { title: 'The goods', md: '2 kg of dal worth ₹200 in all, and 5 kg of rice worth ₹250 in all.' },
        { title: 'Value per kilo', md: 'Dal ₹100, rice ₹50. Fill with dal first.' },
        { title: 'The rest is rice', md: '2 kg of rice for ₹100. The bag is full and worth ₹300.' },
        { title: 'Why greedy is safe here', md: 'Any kilo of rice swapped for dal only adds value, and no hole is ever left.' },
      ],
    },
    { t: 'viz', algo: 'gr-fractional', caption: 'Cutting allowed: pour in the best value per kilo until the bag is full.' },
    { t: 'viz', algo: 'gr-knap-fail', caption: 'Whole items only: greedy\'s choice is compared with every subset.' },
    {
      t: 'code',
      title: 'A stress test: greedy against brute force',
      code: {
        cpp: `// greedy(coins, x) and best(coins, x) are your two solutions
mt19937 rng(1);
for (int test = 0; test < 10000; test++) {
    vector<int> coins = {1};
    for (int k = 0; k < 2; k++) coins.push_back(rng() % 9 + 2);
    int x = rng() % 30 + 1;
    if (greedy(coins, x) != best(coins, x)) {
        printf("coins %d %d %d, amount %d\\n", coins[0], coins[1], coins[2], x);
        break;                          // smallest failing case found
    }
}`,
        java: `// greedy(coins, x) and best(coins, x) are your two solutions
Random rng = new Random(1);
for (int test = 0; test < 10000; test++) {
    int[] coins = {1, rng.nextInt(9) + 2, rng.nextInt(9) + 2};
    int x = rng.nextInt(30) + 1;
    if (greedy(coins, x) != best(coins, x)) {
        System.out.println(Arrays.toString(coins) + " amount " + x);
        break;                          // smallest failing case found
    }
}`,
        python: `import random
# greedy(coins, x) and best(coins, x) are your two solutions
random.seed(1)
for test in range(10000):
    coins = [1] + [random.randint(2, 10) for _ in range(2)]
    x = random.randint(1, 30)
    if greedy(coins, x) != best(coins, x):
        print(coins, 'amount', x)
        break                           # smallest failing case found`,
        js: `// greedy(coins, x) and best(coins, x) are your two solutions
for (let test = 0; test < 10000; test++) {
  const coins = [1, 2 + Math.floor(Math.random() * 9), 2 + Math.floor(Math.random() * 9)];
  const x = 1 + Math.floor(Math.random() * 30);
  if (greedy(coins, x) !== best(coins, x)) {
    console.log(coins, 'amount', x);
    break;                              // smallest failing case found
  }
}`,
        c: `/* greedy(coins, k, x) and best(coins, k, x) are your two solutions */
srand(1);
for (int test = 0; test < 10000; test++) {
    int coins[3] = {1, rand() % 9 + 2, rand() % 9 + 2};
    int x = rand() % 30 + 1;
    if (greedy(coins, 3, x) != best(coins, 3, x)) {
        printf("coins %d %d %d, amount %d\\n", coins[0], coins[1], coins[2], x);
        break;                          /* smallest failing case found */
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      md: 'If you propose a greedy rule, the interviewer will often reply with a counterexample. Test your rule on 2 or 3 tiny cases **before** you say it out loud.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Coins 1, 5 and 8', ask: 'Pay 10. What does "largest first" do, and what is best?', work: ['Largest first: 8 + 1 + 1, three coins.', 'Two middle coins do it neatly: 5 + 5.'], answer: 'greedy 3, best 2' },
        { title: 'Two jobs, two people', ask: 'Asha needs 1 hour for the report and 2 for the poster. Ravi needs 2 for the report and 9 for the poster. Each does one job. Which split takes the fewest hours in all?', work: ['Greedy gives Asha the 1-hour report. Ravi must take the poster: 1 + 9 = 10.', 'The other way: Asha does the poster and Ravi the report: 2 + 2 = 4.'], answer: '4 hours, not 10' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Loading a truck', md: 'Whole boxes leave gaps, so the best box for its weight may not belong in the best load.' },
        { place: 'Choosing a route', md: 'The shortest next road can lead to a long way round. Route finders compare whole trips.' },
        { place: 'Foreign or invented coins', md: 'Real coin systems are usually built so that greedy works. A puzzle\'s coins may not be.' },
      ],
    },
    { t: 'check', ids: ['gr-q-which-greedy', 'gr-q-fractional-vs-01', 'gr-q-coin-system', 'gr-q-counterexample', 'gr-q-fail-signal'] },
    {
      t: 'deeper',
      title: 'Where greedy is always right: matroids, and canonical coins',
      blocks: [
        {
          t: 'md',
          md: '**Matroids.** Suppose the allowed sets of items are closed under taking subsets, and whenever an allowed set A is bigger than an allowed set B, some item of A can be added to B keeping it allowed (the *exchange property*). Then "sort by weight, add an item whenever the set stays allowed" finds a maximum-weight allowed set, for every choice of weights. Examples: forests of a graph (Kruskal\'s minimum spanning tree), sets of linearly independent vectors, and job sequencing (sets of jobs that can all meet their deadlines). 0/1 knapsack sets are not a matroid, which is why greedy fails there.',
        },
        {
          t: 'md',
          md: '**Canonical coin systems.** A coin system is *canonical* if greedy is optimal for every amount. A theorem of Kozen and Zaks (1994): if greedy is not optimal, a smallest counterexample lies below c₍ₙ₋₁₎ + cₙ, the sum of the two largest coins. So to test a system, compare greedy with the DP table for every amount below that bound. For {1, 3, 4} the bound is 7, and 6 fails.',
        },
        {
          t: 'md',
          md: '**Fractional knapsack is safe.** Suppose an optimal filling holds less of the best-ratio item than greedy and some of a worse one. Swap a small amount ε of the worse item for ε of the better: the weight is the same and the value grows by ε·(r_best − r_worse) ≥ 0. Repeat until the filling matches greedy. With whole items the swap is not allowed (you cannot move part of a laptop), and the proof breaks exactly there.',
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Greedy cheatsheet',
  summary: 'Every greedy pattern of the chapter on one page: the rule, the proof tool and the cost.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '**Choosing and ordering**\n\n| Problem says… | Greedy rule | Proof tool | Cost |\n|---|---|---|---|\n| fewest notes (canonical coins) | largest note that fits | each note cannot be replaced by smaller ones | O(k) |\n| match people to items by size | sort both, smallest item that works | exchange | O(n log n) |\n| order jobs, least total waiting | shortest first | adjacent swap | O(n log n) |\n| order jobs, least worst lateness | earliest deadline first | inversion swap | O(n log n) |\n| unit jobs, deadlines, profits | richest first, latest free slot | exchange (matroid) | O(n log n) with DSU |',
    },
    {
      t: 'md',
      md: '**Intervals and reach**\n\n| Problem says… | Greedy rule | Proof tool | Cost |\n|---|---|---|---|\n| most non-overlapping intervals | earliest end first | stays ahead | O(n log n) |\n| fewest points hitting all intervals | shoot at earliest end | disjoint lower bound | O(n log n) |\n| cover [0, T] with fewest intervals | farthest reach among those that start inside | stays ahead | O(n log n) |\n| reach the end / fewest jumps | carry farthest reach / windows | prefix argument | O(n) |\n| circular route with fuel | restart after a negative tank | skipped starts fail | O(n) |',
    },
    {
      t: 'md',
      md: '**Heaps, scans and comparators**\n\n| Problem says… | Greedy rule | Proof tool | Cost |\n|---|---|---|---|\n| join things, cost = sum of sizes | join the two smallest (heap) | Huffman lemmas | O(n log n) |\n| two neighbour rules | one pass each way, take max | lower bound per element | O(n) |\n| smallest number after deletions | stack, drop bigger before smaller | first difference decides | O(n) |\n| largest number by joining | sort with a + b > b + a | transitive comparator | O(n log n · len) |',
    },
    {
      t: 'code',
      title: 'The template: sort by the right key, then one pass',
      code: {
        cpp: `sort(items.begin(), items.end(), byTheRightKey);
State s = start;
for (auto& x : items)
    if (canTake(s, x)) s = take(s, x);   // never undone
return answer(s);`,
        java: `items.sort(byTheRightKey);
State s = start;
for (Item x : items)
    if (canTake(s, x)) s = take(s, x);   // never undone
return answer(s);`,
        python: `items.sort(key=the_right_key)
s = start
for x in items:
    if can_take(s, x):
        s = take(s, x)                   # never undone
return answer(s)`,
        js: `items.sort(byTheRightKey);
let s = start;
for (const x of items)
  if (canTake(s, x)) s = take(s, x);     // never undone
return answer(s);`,
        c: `qsort(items, n, sizeof(Item), by_the_right_key);
State s = start;
for (int i = 0; i < n; i++)
    if (can_take(&s, &items[i])) take(&s, &items[i]);   /* never undone */
return answer(&s);`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Is it greedy or DP?',
      md: 'Greedy if a swap argument works or the choice can never block a later one. DP if a choice now can block a better one later (coins 1, 3, 4; whole-item knapsack; longest increasing subsequence). When unsure: brute force on tiny inputs and compare.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Wrong sort key; open versus closed ends; ties broken badly; dividing ratios instead of cross-multiplying; forgetting the "impossible" case (−1); 32-bit overflow in sums of products.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: greedy',
  summary: 'Twenty questions from the whole chapter, mixed kinds.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Answer without looking back. Each explanation names the lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Greedy: chapter test',
      ids: [
        'gr-t-match-rule', 'gr-t-spt-wait', 'gr-t-edf', 'gr-t-activity', 'gr-t-arrows', 'gr-t-erase', 'gr-t-jump', 'gr-t-jump-min',
        'gr-t-gas', 'gr-t-huffman', 'gr-t-huffman-code', 'gr-t-candy', 'gr-t-partition', 'gr-t-digits', 'gr-t-coins', 'gr-t-fractional',
        'gr-t-order', 'gr-t-concat', 'gr-t-jobseq', 'gr-t-fill-arrows',
      ],
    },
  ],
}
