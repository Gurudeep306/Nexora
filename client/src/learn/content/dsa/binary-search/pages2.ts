import type { Page } from '../../../types'

/* Binary search: search on the answer, real numbers and unknown sizes, matrices, two sorted arrays. */

export const answer: Page = {
  id: 'answer',
  title: 'Binary search on the answer',
  summary: 'When "can it be done with value v?" is no up to some point and yes after it (or the reverse), binary search the value itself. A greedy check turns hard optimisation problems into O(n log range).',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: `"What is the **smallest** truck capacity that ships all packages in 3 days?" Finding the best value directly is hard. Checking one value is easy: load packages in order and count the days. That is enough for binary search.`,
    },
    {
      t: 'why',
      problem: 'Eight packages must leave in their given order, within 3 days, on one truck per day. How small may the truck be?',
      first: 'Work out the best way to share the packages over the days.',
      hurts: 'There are many ways to cut the row into three parts, and with 50,000 packages the number of ways is enormous.',
      idea: 'Turn the question round. Do not ask for the best size, ask: **"is size 12 enough?"** That is easy: load and count. If 12 is enough, 13 is too. So the answers flip once.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Feasible', md: 'Good enough: this size keeps the 3-day limit.' },
        { term: 'check(v)', md: 'The function that says yes or no for one candidate v.' },
        { term: 'Range of answers', md: 'From a size that is surely too small to one that is surely enough.' },
      ],
    },
    { t: 'viz', algo: 'bs-copier', caption: 'Three jobs and 8 hours. Each guess is checked, never calculated.' },
    {
      t: 'think',
      items: [
        { ask: 'Is it easier to find the best value or to test a given one?', md: 'To test. Loading a truck of size 12 is simple counting.' },
        { ask: 'What do the tests look like in order?', md: 'No, no, no, yes, yes. A larger truck can do all a smaller one can.' },
        { ask: 'What does this remind me of?', md: 'Of the first yes, though now I search through **possible answers**, not through an array.' },
        { ask: 'Between which numbers?', md: 'From a value that is surely too small, or just possible, to one that surely works.' },
        { ask: 'So what is the method?', md: 'Guess the answer, check it, halve. This is **binary search on the answer**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Smallest truck for 4 2 3 5 in 2 days',
      items: [
        { title: 'Which sizes are possible?', md: 'At least 5, the heaviest package. At most 14, all of them together.' },
        { title: 'Try 9', md: 'Day 1: 4 + 2 + 3 = 9. Day 2: 5. **Enough.** So the answer is 9 or less.' },
        { title: 'Try 7', md: 'Day 1: 4 + 2 = 6. Day 2: 3, and 5 does not fit. **Not enough.** So it is 8 or 9.' },
        { title: 'Try 8', md: 'Day 1: 4 + 2 = 6. Day 2: 3 + 5 = 8. **Enough.** The answer is **8**.' },
      ],
    },
    {
      t: 'md',
      md: `Start with a simpler one: ⌊√x⌋. There is no array. The candidates 0, 1, 2, … answer "is r² ≤ x?" with yes, yes, …, no, no. The answer is the **last yes**.`,
    },
    {
      t: 'viz',
      algo: 'bs-sqrt',
      caption: 'Green candidates are known to work, grey ones known too big. Pause and predict the next candidate.',
      ask: [{ at: 'yes', nth: 2, q: 'bs-q-sqrt-next' }],
    },
    {
      t: 'viz',
      algo: 'bs-ship',
      caption: 'Each try loads the packages greedily and counts the days. A bigger truck never needs more days. Pause and count the days.',
      ask: [{ at: 'short', nth: 1, q: 'bs-q-ship-days' }],
    },
    {
      t: 'idea',
      md: 'Search on the answer needs three things: a **range** that surely holds the answer, a **check(v)** that is cheap, and **monotone** answers (once yes, always yes, or the reverse).',
      points: ['minimise: first v where check is yes', 'maximise: last v where check is yes', 'cost: O(check) × log₂(range)'],
    },
    {
      t: 'steps',
      title: 'One more: ribbons of 5 cm and 8 cm, three equal pieces as long as possible',
      items: [
        { title: 'Turn it round', md: '"Can I cut 3 pieces of length v?" The longer the pieces, the fewer there are. So the answers flip once, from yes to no.' },
        { title: 'Try 5', md: '1 + 1 = 2 pieces. **No.** So at most 4.' },
        { title: 'Try 3', md: '1 + 2 = 3 pieces. **Yes.** So 3 or 4.' },
        { title: 'Try 4', md: '1 + 2 = 3 pieces. **Yes.** The answer is **4 cm**.' },
      ],
    },
    {
      t: 'md',
      md: `## The other direction: as large as possible

Place 3 cows in stalls so that the **smallest** distance between two of them is as large as possible.

A small distance is easy to keep, a large one is not. So the answers now run yes, yes, yes, no, no, and we look for the **last yes**.`,
    },
    {
      t: 'viz',
      algo: 'bs-cows',
      caption: 'Maximise the smallest gap: try a gap, place cows greedily from the left, see if k fit. Pause and predict the next gap.',
      ask: [{ at: 'yes', nth: 1, q: 'bs-q-cows-next' }],
    },
    {
      t: 'code',
      title: 'Ship within D days',
      code: {
        cpp: `bool fits(const vector<int>& w, int D, long long cap) {
    int days = 1; long long load = 0;
    for (int x : w) {
        if (load + x > cap) { days++; load = 0; }
        load += x;
    }
    return days <= D;
}
long long shipWithin(const vector<int>& w, int D) {
    long long lo = *max_element(w.begin(), w.end());
    long long hi = accumulate(w.begin(), w.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (fits(w, D, mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}`,
        java: `static boolean fits(int[] w, int D, long cap) {
    int days = 1; long load = 0;
    for (int x : w) {
        if (load + x > cap) { days++; load = 0; }
        load += x;
    }
    return days <= D;
}
static long shipWithin(int[] w, int D) {
    long lo = 0, hi = 0;
    for (int x : w) { lo = Math.max(lo, x); hi += x; }
    while (lo < hi) {
        long mid = lo + (hi - lo) / 2;
        if (fits(w, D, mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}`,
        python: `def ship_within(w, D):
    def fits(cap):
        days, load = 1, 0
        for x in w:
            if load + x > cap:
                days, load = days + 1, 0
            load += x
        return days <= D
    lo, hi = max(w), sum(w)
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid): hi = mid
        else: lo = mid + 1
    return lo`,
        js: `function shipWithin(w, D) {
  const fits = (cap) => {
    let days = 1, load = 0;
    for (const x of w) {
      if (load + x > cap) { days++; load = 0; }
      load += x;
    }
    return days <= D;
  };
  let lo = Math.max(...w), hi = w.reduce((s, x) => s + x, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (fits(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}`,
        c: `int fits(const int *w, int n, int D, long long cap) {
    int days = 1; long long load = 0;
    for (int i = 0; i < n; i++) {
        if (load + w[i] > cap) { days++; load = 0; }
        load += w[i];
    }
    return days <= D;
}
long long ship_within(const int *w, int n, int D) {
    long long lo = 0, hi = 0;
    for (int i = 0; i < n; i++) { if (w[i] > lo) lo = w[i]; hi += w[i]; }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (fits(w, n, D, mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'How to spot it',
      md: 'Phrases like **"minimum largest"**, **"maximum smallest"**, "least time so that", "fewest per day" signal search on the answer. Koko eating bananas, splitting an array into k parts, and painting boards are all this pattern.',
    },
    {
      t: 'world',
      items: [
        { place: 'Server planning', md: 'The fewest servers that keep every answer below one second.' },
        { place: 'Video streaming', md: 'The highest quality that the connection can still carry.' },
        { place: 'Factories', md: 'The slowest belt speed that finishes the day\'s orders on time.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Bananas',
          ask: 'Piles of 3, 6, 7 and 11, and 8 hours. One pile per hour at most. What is the smallest speed?',
          work: ['Speed 3: 1 + 2 + 3 + 4 = 10 hours. Too slow.', 'Speed 4: 1 + 2 + 2 + 3 = 8 hours. Enough.'],
          answer: '4 per hour',
        },
        {
          title: 'Whole root',
          ask: 'What is the largest whole number whose square is at most 30?',
          work: ['5 × 5 = 25: yes.', '6 × 6 = 36: no.', 'All larger ones are "no" too.'],
          answer: '5',
        },
        {
          title: 'Does it flip once?',
          ask: '"Is there a package of weight exactly v?" Packages 4 2 3 5. Can you halve with this check?',
          work: ['v = 1: no. 2 to 5: yes. 6: no.', 'The answers change twice.'],
          answer: 'No. A middle "no" does not tell you the side',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-ans-range', 'bs-q-ans-monotone', 'bs-q-ans-cost', 'bs-q-ans-koko', 'bs-q-ans-which', 'bs-q-ans-fill'] },
  ],
}

export const real: Page = {
  id: 'real',
  title: 'Real numbers and unknown sizes',
  summary: 'On real numbers, stop by width or by a fixed number of halvings. When the array has no known end, double an index until it passes the target, then binary search the bracket.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `What is ∛20? Search [0, 20]: if mid³ < 20, the root is right of mid, else left. With real numbers there is no "mid + 1", so lo = mid and hi = mid, and the loop stops by **width**, not by lo > hi.`,
    },
    {
      t: 'why',
      problem: 'Your calculator shows ∛20 = 2.714…, but multiplying is all a simple processor can do.',
      first: 'Try 2.1, 2.2, 2.3, and so on, and see whose cube comes nearest to 20.',
      hurts: 'Each further digit needs ten times more tries. Nine digits would need **billions**.',
      idea: '"Is mid³ less than 20?" is a question that flips once. So halve the interval. Ten halvings make it about **a thousand times** narrower, which is three more digits.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Interval', md: 'All real numbers from lo to hi. It never runs out of numbers in between.' },
        { term: 'Bisection', md: 'Binary search on an interval.' },
        { term: 'Precision ε', md: 'How far from the true value the answer may be.' },
      ],
    },
    { t: 'viz', algo: 'bs-tap', caption: 'A shower handle. Every try halves the distance between "too cold" and "too hot".' },
    {
      t: 'think',
      items: [
        { ask: 'Can I list all candidates?', md: 'No. Between 2 and 3 there are endlessly many numbers.' },
        { ask: 'Do I need a list to halve?', md: 'No. I need two ends and a middle, and (lo + hi) ÷ 2 always exists.' },
        { ask: 'When am I finished?', md: 'Never exactly. But the distance halves each time, so I choose how near is near enough.' },
        { ask: 'What if I do not know the upper end?', md: 'Double it until it is large enough. Then halve.' },
        { ask: 'So what is the method?', md: '**Bisection** for real numbers, and **galloping** when the size is unknown.' },
      ],
    },
    {
      t: 'steps',
      title: '√7 by halving',
      items: [
        { title: 'Start', md: '2² = 4 and 3² = 9, so it lies between **2 and 3**.' },
        { title: 'Try 2.5', md: '2.5² = 6.25, too small. Now between 2.5 and 3.' },
        { title: 'Try 2.75', md: '7.5625, too large. Now between 2.5 and 2.75.' },
        { title: 'Try 2.625', md: '6.890625, too small. Now between **2.625 and 2.75**. The true value is 2.6457…' },
        { title: 'When to stop?', md: 'Never exactly. Stop when the interval is narrow enough for you.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bs-real',
      caption: 'The interval halves every step: 20, 10, 5, 2.5, … Pause and predict the next mid.',
      ask: [{ at: 'right', nth: 1, q: 'bs-q-real-mid' }],
    },
    {
      t: 'idea',
      md: 'After k halvings, an interval of width W is **W / 2ᵏ** wide. 100 iterations shrink any double range below its precision, so a fixed loop count is the safest stopping rule.',
      points: ['never compare doubles with ==', 'width W to error ε: log₂(W / ε) steps', '60 to 100 iterations is a safe default'],
    },
    {
      t: 'steps',
      title: 'One more: a search without an end. Guess a number, and nobody tells you the largest one',
      items: [
        { title: 'Halving needs two ends', md: 'Here the upper end is missing.' },
        { title: 'So double', md: 'Is it more than 1, 2, 4, 8, 16, 32? Yes. More than 64? **No.**' },
        { title: 'Now there are two ends', md: 'It lies from 33 to 64. Halve as usual, at most 5 more questions.' },
        { title: 'Cost', md: '7 questions to find the range and 5 to finish. It grows with the **size of the answer**, not with the size of the world.' },
      ],
    },
    {
      t: 'code',
      title: 'Bisection with a fixed number of steps',
      code: {
        cpp: `double cubeRoot(double x) {           // x >= 0
    double lo = 0, hi = max(1.0, x);
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        if (mid * mid * mid < x) lo = mid; else hi = mid;
    }
    return lo;
}`,
        java: `static double cubeRoot(double x) {
    double lo = 0, hi = Math.max(1.0, x);
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        if (mid * mid * mid < x) lo = mid; else hi = mid;
    }
    return lo;
}`,
        python: `def cube_root(x):
    lo, hi = 0.0, max(1.0, x)
    for _ in range(100):
        mid = (lo + hi) / 2
        if mid ** 3 < x: lo = mid
        else: hi = mid
    return lo`,
        js: `function cubeRoot(x) {
  let lo = 0, hi = Math.max(1, x);
  for (let it = 0; it < 100; it++) {
    const mid = (lo + hi) / 2;
    if (mid ** 3 < x) lo = mid; else hi = mid;
  }
  return lo;
}`,
        c: `double cube_root(double x) {
    double lo = 0, hi = x > 1 ? x : 1;
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        if (mid * mid * mid < x) lo = mid; else hi = mid;
    }
    return lo;
}`,
      },
    },
    {
      t: 'md',
      md: `**No known end.** A sorted stream, or an API that only answers get(i), has no length. Probe indices 1, 2, 4, 8, … until a value reaches the target. The target now lies between the last two probes, and binary search finishes the job.`,
    },
    {
      t: 'viz',
      algo: 'bs-gallop',
      caption: 'Doubling finds a bracket in about log₂ p probes, where p is the target’s position. Pause and predict the next probe.',
      ask: [{ at: 'double', nth: 3, q: 'bs-q-gallop-next' }],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Where else doubling appears',
      md: 'Timsort merges runs with "galloping" for the same reason. And on the answer side: if you do not know an upper bound, double hi until check(hi) is yes, then search [hi / 2, hi].',
    },
    {
      t: 'world',
      items: [
        { place: 'Solving equations', md: 'Engineers find where a curve crosses zero in this way when no formula exists.' },
        { place: 'Loans', md: 'The interest rate behind a given monthly payment is found by trying and halving.' },
        { place: 'Searching a live log', md: 'Its length is unknown, so jump 1, 2, 4, 8 … entries ahead first.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How many halvings?',
          ask: 'The answer lies in an interval of width 1. How many halvings until it is narrower than 0.001?',
          work: ['2¹⁰ = 1,024.', '1 ÷ 1,024 is a little less than 0.001.'],
          answer: '10',
        },
        {
          title: 'Cube root of 20',
          ask: 'Start with 2 and 3. Make two steps.',
          work: ['2.5³ = 15.625. Too small: 2.5 to 3.', '2.75³ = 20.797. Too large: 2.5 to 2.75.'],
          answer: 'Between 2.5 and 2.75',
        },
        {
          title: 'Doubling',
          ask: 'The value stands at position 100 of an endless sorted list. How many jumps of 1, 2, 4, 8, … until you are past it?',
          work: ['1, 2, 4, 8, 16, 32, 64, 128.', 'That is 8 looks. The place is now between 64 and 128.'],
          answer: '8 looks, then about 6 halvings',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-real-steps', 'bs-q-real-eq', 'bs-q-gallop-cost', 'bs-q-gallop-bracket', 'bs-q-real-bound'] },
  ],
}

export const matrix: Page = {
  id: 'matrix',
  title: 'Matrix search',
  summary: 'A matrix that reads sorted row after row is one sorted list. A matrix sorted along rows and columns gives up a row or a column per step from a corner. And the k-th smallest is found by searching values and counting.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `Two kinds of sorted matrix come up in interviews, and they need different tricks. Ask first: does each row **continue** the previous row, or are rows and columns only sorted **separately**?`,
    },
    {
      t: 'why',
      problem: 'A price table has sizes across and qualities down. Prices rise to the right and downwards. Does any item cost exactly ₹13?',
      first: 'Look at every cell.',
      hurts: 'A table of 1,000 × 1,000 has 10 lakh cells, and that throws away the order in both directions.',
      idea: 'Find a cell where the two directions **disagree**. In the top-right corner, going left makes prices smaller and going down makes them larger. So each look tells you which way to go.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Row-major', md: 'Reading a table row by row, so that it becomes one long list.' },
        { term: 'Staircase walk', md: 'Moving only left or down, as if walking down some stairs.' },
        { term: 'Corner', md: 'The starting cell. Only two of the four corners work.' },
      ],
    },
    { t: 'viz', algo: 'bs-fares', caption: 'Sixteen fares. Each look removes a whole row or a whole column.' },
    {
      t: 'think',
      items: [
        { ask: 'What does the middle cell tell me?', md: 'If it is too small, only the part above and to the left is out: a quarter, not half.' },
        { ask: 'Is there a cell that says more?', md: 'One where the ways out lead in opposite directions: larger one way, smaller the other.' },
        { ask: 'Which cells are like that?', md: 'The top right and the bottom left corner.' },
        { ask: 'What does each look give me there?', md: 'A whole row or a whole column is out.' },
        { ask: 'So what is the method?', md: 'Walk from that corner, left or down. This is the **staircase search**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Find 6 in the table 1 3 8 / 2 5 9 / 4 6 10',
      items: [
        { title: 'Start at the top right', md: 'The corner holds 8. Too large, and everything below it is larger still. Drop the **column**, go left.' },
        { title: '3', md: 'Too small, and everything left of it is smaller still. Drop the **row**, go down.' },
        { title: '5', md: 'Too small. Drop the row, go down.' },
        { title: '6', md: 'Found, after 4 looks out of 9 cells.' },
      ],
    },
    {
      t: 'md',
      md: `**Rows continue each other.** Then the r × c matrix is one sorted list of r·c values. Search index k from 0 to r·c − 1 and read the cell at row k / c, column k % c. O(log(r·c)).`,
    },
    {
      t: 'viz',
      algo: 'bs-matrix-flat',
      caption: 'Binary search over indices 0 to 11, read as row and column. Pause and predict the next value read.',
      ask: [{ at: 'move', nth: 1, q: 'bs-q-flat-next' }],
    },
    {
      t: 'md',
      md: `**Rows and columns sorted separately.** Start at the top-right corner. Bigger than the target: everything below is bigger too, so drop the column. Smaller: everything to the left is smaller, so drop the row. At most r + c moves.`,
    },
    {
      t: 'viz',
      algo: 'bs-staircase',
      caption: 'Each step rules out a whole row or column. Pause and predict the next cell.',
      ask: [{ at: 'left', nth: 1, q: 'bs-q-stair-next' }],
    },
    {
      t: 'idea',
      md: 'The staircase walk is not halving, but it is the best for this matrix: **O(r + c)**. For the k-th smallest, binary search the **value** and count cells ≤ v with the same walk.',
      points: ['rows continue: O(log rc)', 'rows and columns sorted: O(r + c)', 'k-th smallest: O((r + c) log range)'],
    },
    {
      t: 'steps',
      title: 'One more: how many values are at most 6 in 1 3 8 / 2 5 9 / 4 6 10?',
      items: [
        { title: 'Row 1', md: '8 is too large, step left. 3 is fine: **2** values.' },
        { title: 'Row 2', md: 'Stay in this column. 5 is fine: **2** values.' },
        { title: 'Row 3', md: '6 is fine: **2** values.' },
        { title: 'Together', md: '**6** values, and the walk never went back to the right. So 6 is the sixth smallest value of the table.' },
      ],
    },
    {
      t: 'md',
      md: `## Which value is the 7th smallest?

The table is not one sorted list, so there is no 7th cell to read. But one question is easy: **how many cells are at most v?** The staircase counts them quickly.

The count grows with v. So search for the smallest v whose count reaches 7. This is binary search on the answer again.`,
    },
    {
      t: 'viz',
      algo: 'bs-kth-matrix',
      caption: 'Green cells are ≤ the guess. The smallest guess with at least k green cells is the answer. Pause and count them.',
      ask: [{ at: 'few', nth: 1, q: 'bs-q-kth-count' }],
    },
    {
      t: 'code',
      title: 'The staircase walk',
      code: {
        cpp: `bool search2D(const vector<vector<int>>& M, int x) {
    int i = 0, j = (int)M[0].size() - 1;
    while (i < (int)M.size() && j >= 0) {
        if (M[i][j] == x) return true;
        if (M[i][j] > x) j--;      // drop column j
        else i++;                  // drop row i
    }
    return false;
}`,
        java: `static boolean search2D(int[][] M, int x) {
    int i = 0, j = M[0].length - 1;
    while (i < M.length && j >= 0) {
        if (M[i][j] == x) return true;
        if (M[i][j] > x) j--;
        else i++;
    }
    return false;
}`,
        python: `def search_2d(M, x):
    i, j = 0, len(M[0]) - 1
    while i < len(M) and j >= 0:
        if M[i][j] == x:
            return True
        if M[i][j] > x:
            j -= 1
        else:
            i += 1
    return False`,
        js: `function search2D(M, x) {
  let i = 0, j = M[0].length - 1;
  while (i < M.length && j >= 0) {
    if (M[i][j] === x) return true;
    if (M[i][j] > x) j--;
    else i++;
  }
  return false;
}`,
        c: `int search_2d(int r, int c, int M[r][c], int x) {
    int i = 0, j = c - 1;
    while (i < r && j >= 0) {
        if (M[i][j] == x) return 1;
        if (M[i][j] > x) j--;
        else i++;
    }
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Why not start at the top-left?',
      md: 'At the top-left both moves (right and down) make values bigger, so a comparison cannot rule anything out. The top-right and bottom-left corners have one move up and one move down. That is what makes the walk work.',
    },
    {
      t: 'world',
      items: [
        { place: 'Tariff tables', md: 'Postage by weight and distance rises along rows and along columns.' },
        { place: 'Images and maps', md: 'A picture is stored row by row, and a pixel\'s index is row × width + column.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'One long row',
          ask: 'A 3 × 4 table in which each row continues the one before. Which cell is number 7, counting from 0?',
          work: ['Row: 7 ÷ 4 = 1, remainder 3.', 'So row 1 and column 3.'],
          answer: 'Row 1, column 3',
        },
        {
          title: 'Not there',
          ask: 'Search 7 in 1 3 8 / 2 5 9 / 4 6 10.',
          work: ['8 is too large: go left.', '3, 5 and 6 are too small: go down three times.', 'Now you have left the table.'],
          answer: '7 is not there, after 4 looks',
        },
        {
          title: 'The fourth smallest',
          ask: 'The same table. Which value is the fourth smallest? Count, do not sort.',
          work: ['At most 3: the values 1, 3 and 2. That is 3 values.', 'At most 4: one more. That is 4.'],
          answer: '4',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-mat-index', 'bs-q-mat-kind', 'bs-q-mat-corner', 'bs-q-mat-moves', 'bs-q-mat-kth'] },
  ],
}

export const twoArrays: Page = {
  id: 'two-arrays',
  title: 'Median of two sorted arrays',
  summary: 'Binary search can search a cut instead of a value. Cut both arrays so the left parts hold half of all values and every left value is at most every right value; the median sits at the cut.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `Two sorted arrays of sizes m and n. Find the median of all m + n values. Merging costs O(m + n). This lesson does it in **O(log min(m, n))**, a classic hard interview question.`,
    },
    {
      t: 'why',
      problem: 'Two sections of a class are each sorted by marks. What is the median of **both together**?',
      first: 'Merge the two lists and read the middle.',
      hurts: 'That touches every student. For two lists with crores of entries on two machines, it means sending one of them across the network.',
      idea: 'The median only needs the line between the **lower half and the upper half**. If you decide how many of the lower half come from section A, then the number from B follows. So only one number has to be searched.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Median', md: 'The middle value of a sorted list. With an even count, the average of the two middle ones.' },
        { term: 'Cut', md: 'A line through a sorted list, with the smaller part on its left.' },
        { term: 'Left edge, right edge', md: 'The values directly beside the cut.' },
      ],
    },
    { t: 'viz', algo: 'bs-two-shops', caption: 'Four pens from two shops. One guess fixes both numbers.' },
    {
      t: 'think',
      items: [
        { ask: 'Do I need the merged list?', md: 'No. I need the value in its middle.' },
        { ask: 'What does "middle" mean?', md: 'Half of all values lie before it. So I must find the lower half, not its order.' },
        { ask: 'How much of it do I have to find?', md: 'Only **how many** come from A. The rest comes from B, and both lists are sorted.' },
        { ask: 'How do I see that a guess is wrong?', md: 'A value on the left is larger than one on the right. That also tells me the direction.' },
        { ask: 'So what is the method?', md: 'Binary search over the number taken from A. This is **searching for the cut**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Median of A = 2 7 12 and B = 5 8 9 11',
      items: [
        { title: 'How many on the left?', md: 'Seven values, so the lower half takes **4**.' },
        { title: 'Try 1 from A, 3 from B', md: 'Left: 2 and 5 8 9. Right: 7 12 and 11. But 9 is on the left and 7 on the right: wrong. Take **more from A**.' },
        { title: 'Try 2 from A, 2 from B', md: 'Left: 2 7 and 5 8. Right: 12 and 9 11. Every left value is below every right one. **Correct.**' },
        { title: 'Read it off', md: 'The largest on the left is 8. The median is **8**. Check: 2 5 7 **8** 9 11 12.' },
      ],
    },
    {
      t: 'md',
      md: `Take i values from A and j = half − i from B, where half = ⌊(m + n + 1) / 2⌋. The cut is right when **A[i − 1] ≤ B[j]** and **B[j − 1] ≤ A[i]**. If A's left edge is too big, take fewer from A; if B's is too big, take more. That is a binary search on i.`,
    },
    {
      t: 'viz',
      algo: 'bs-median-two',
      caption: 'Shaded cells form the left half. The search moves the cut in A; B follows. Pause and predict the next i.',
      ask: [{ at: 'fewer', nth: 1, q: 'bs-q-med-next' }],
    },
    {
      t: 'idea',
      md: 'Once the cut is right, the left half holds exactly the smallest ⌈(m + n) / 2⌉ values. **Odd total**: the median is the largest left edge. **Even**: average it with the smallest right edge.',
      points: ['search the shorter array: fewer steps, j never negative', 'missing edges count as −∞ and +∞', 'O(log min(m, n)) time, O(1) memory'],
    },
    {
      t: 'steps',
      title: 'One more: an even total, A = 1 4 and B = 3 6',
      items: [
        { title: 'How many on the left?', md: 'Four values, so **2** in the lower half.' },
        { title: 'Try 1 from A, 1 from B', md: 'Left: 1 and 3. Right: 4 and 6. Every left value is below every right one. **Correct.**' },
        { title: 'Two middle values', md: 'The largest on the left is 3, the smallest on the right is 4.' },
        { title: 'Median', md: '(3 + 4) ÷ 2 = **3.5**.' },
      ],
    },
    {
      t: 'code',
      title: 'Median of two sorted arrays',
      code: {
        cpp: `double findMedian(vector<int> A, vector<int> B) {
    if (A.size() > B.size()) swap(A, B);
    int m = A.size(), n = B.size(), half = (m + n + 1) / 2, lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        long long aL = i ? A[i-1] : LLONG_MIN, aR = i < m ? A[i] : LLONG_MAX;
        long long bL = j ? B[j-1] : LLONG_MIN, bR = j < n ? B[j] : LLONG_MAX;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else if ((m + n) % 2) return max(aL, bL);
        else return (max(aL, bL) + min(aR, bR)) / 2.0;
    }
    return 0;
}`,
        java: `static double findMedian(int[] A, int[] B) {
    if (A.length > B.length) { int[] t = A; A = B; B = t; }
    int m = A.length, n = B.length, half = (m + n + 1) / 2, lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        long aL = i > 0 ? A[i-1] : Long.MIN_VALUE, aR = i < m ? A[i] : Long.MAX_VALUE;
        long bL = j > 0 ? B[j-1] : Long.MIN_VALUE, bR = j < n ? B[j] : Long.MAX_VALUE;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else if ((m + n) % 2 == 1) return Math.max(aL, bL);
        else return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
    }
    return 0;
}`,
        python: `def find_median(A, B):
    if len(A) > len(B):
        A, B = B, A
    m, n = len(A), len(B)
    half, lo, hi = (m + n + 1) // 2, 0, m
    INF = float('inf')
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        aL = A[i-1] if i else -INF
        aR = A[i] if i < m else INF
        bL = B[j-1] if j else -INF
        bR = B[j] if j < n else INF
        if aL > bR: hi = i - 1
        elif bL > aR: lo = i + 1
        elif (m + n) % 2: return max(aL, bL)
        else: return (max(aL, bL) + min(aR, bR)) / 2`,
        js: `function findMedian(A, B) {
  if (A.length > B.length) [A, B] = [B, A];
  const m = A.length, n = B.length, half = (m + n + 1) >> 1;
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1, j = half - i;
    const aL = i ? A[i-1] : -Infinity, aR = i < m ? A[i] : Infinity;
    const bL = j ? B[j-1] : -Infinity, bR = j < n ? B[j] : Infinity;
    if (aL > bR) hi = i - 1;
    else if (bL > aR) lo = i + 1;
    else if ((m + n) % 2) return Math.max(aL, bL);
    else return (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
  }
}`,
        c: `double find_median(const int *A, int m, const int *B, int n) {
    if (m > n) return find_median(B, n, A, m);
    int half = (m + n + 1) / 2, lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        long long aL = i ? A[i-1] : LLONG_MIN, aR = i < m ? A[i] : LLONG_MAX;
        long long bL = j ? B[j-1] : LLONG_MIN, bR = j < n ? B[j] : LLONG_MAX;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else {
            long long L = aL > bL ? aL : bL, R = aR < bR ? aR : bR;
            return (m + n) % 2 ? (double)L : (L + R) / 2.0;
        }
    }
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Say the easy answer first',
      md: 'Start with "merge until the middle, O(m + n)". Then offer the cut. Interviewers reward the clear invariant: left part has half the values, and its largest value is at most the right part’s smallest.',
    },
    {
      t: 'deeper',
      title: 'The k-th smallest of two arrays',
      blocks: [
        {
          t: 'md',
          md: `The same cut answers any k: set half = k instead of ⌊(m + n + 1) / 2⌋, and limit i to [max(0, k − n), min(k, m)]. The answer is max(A[i − 1], B[j − 1]). Median is the special case k = ⌈(m + n) / 2⌉.`,
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Data on several machines', md: 'A median over split data can be found by asking only for a few values, not for all of them.' },
        { place: 'Merging in parallel', md: 'Sorting programs use such cuts to share one big merge fairly between processors.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'No mixing',
          ask: 'A = 1 2 and B = 5 6 7. What is the median?',
          work: ['Five values, so 3 in the lower half.', '2 from A and 1 from B: 1 2 5.', 'The right side is 6 7. Correct.'],
          answer: '5',
        },
        {
          title: 'Repair a cut',
          ask: 'A = 3 8 and B = 2 9 10. The guess is 1 from A and 2 from B. Right or wrong?',
          work: ['Left: 3 and 2 9. Right: 8 and 10.', '9 is on the left and 8 on the right. Wrong: take more from A.', '2 from A, 1 from B: left 3 8 2, right 9 10. Correct.'],
          answer: 'Wrong. After the repair the median is 8',
        },
        {
          title: 'Which list?',
          ask: 'A has 1,000 values, B has 10 lakh. How many guesses are needed?',
          work: ['Search the number taken from the **shorter** list.', 'There are about 1,000 possibilities, so about 10 halvings.'],
          answer: 'About 10',
        },
      ],
    },
    { t: 'check', ids: ['bs-q-med-odd', 'bs-q-med-even', 'bs-q-med-short', 'bs-q-med-cond', 'bs-q-med-inf'] },
  ],
}
