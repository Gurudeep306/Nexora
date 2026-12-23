import type { Page } from '../../../types'

/* Binary search, lessons 5–8: search on the answer, real numbers and unknown sizes, matrices, two sorted arrays. */

export const answer: Page = {
  id: 'answer',
  title: 'Binary search on the answer',
  summary: 'When "can it be done with value v?" is no up to some point and yes after it (or the reverse), binary search the value itself. A greedy check turns hard optimisation problems into O(n log range).',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `"What is the **smallest** truck capacity that ships all packages in 3 days?" Finding the best value directly is hard. Checking one value is easy: load packages in order and count the days. That is enough for binary search.`,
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
    { t: 'check', ids: ['bs-q-ans-range', 'bs-q-ans-monotone', 'bs-q-ans-cost', 'bs-q-ans-koko', 'bs-q-ans-which', 'bs-q-ans-fill'] },
  ],
}

export const real: Page = {
  id: 'real',
  title: 'Real numbers and unknown sizes',
  summary: 'On real numbers, stop by width or by a fixed number of halvings. When the array has no known end, double an index until it passes the target, then binary search the bracket.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `What is ∛20? Search [0, 20]: if mid³ < 20, the root is right of mid, else left. With real numbers there is no "mid + 1", so lo = mid and hi = mid, and the loop stops by **width**, not by lo > hi.`,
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
    { t: 'check', ids: ['bs-q-real-steps', 'bs-q-real-eq', 'bs-q-gallop-cost', 'bs-q-gallop-bracket', 'bs-q-real-bound'] },
  ],
}

export const matrix: Page = {
  id: 'matrix',
  title: 'Matrix search',
  summary: 'A matrix that reads sorted row after row is one sorted list. A matrix sorted along rows and columns gives up a row or a column per step from a corner. And the k-th smallest is found by searching values and counting.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Two kinds of sorted matrix come up in interviews, and they need different tricks. Ask first: does each row **continue** the previous row, or are rows and columns only sorted **separately**?`,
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
    { t: 'check', ids: ['bs-q-mat-index', 'bs-q-mat-kind', 'bs-q-mat-corner', 'bs-q-mat-moves', 'bs-q-mat-kth'] },
  ],
}

export const twoArrays: Page = {
  id: 'two-arrays',
  title: 'Median of two sorted arrays',
  summary: 'Binary search can search a cut instead of a value. Cut both arrays so the left parts hold half of all values and every left value is at most every right value; the median sits at the cut.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Two sorted arrays of sizes m and n. Find the median of all m + n values. Merging costs O(m + n). This lesson does it in **O(log min(m, n))**, a classic hard interview question.`,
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
    { t: 'check', ids: ['bs-q-med-odd', 'bs-q-med-even', 'bs-q-med-short', 'bs-q-med-cond', 'bs-q-med-inf'] },
  ],
}
