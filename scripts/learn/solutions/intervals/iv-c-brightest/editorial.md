## Intuition
Each lamp lights a closed interval [p − r, p + r]. The brightest position is the point covered by the most intervals, and such a point can always be found at some interval's left end. Sweep the left ends in order with a running count.

## Approach
Build L = all p − r and R = all p + r, and sort both. Walk L in order with a pointer j into R. Before counting a left end x, drop every interval whose right end is < x. Then count x. If the count beats the best so far, record the count and x.

For lamps (0, 2), (1, 2), (5, 3): the intervals are [−2, 2], [−1, 3], [2, 8]. At x = 2 all three meet, and 2 is the first point where that happens: print 3 2.

## Why it works
After counting x, the count is the number of intervals with left end ≤ x and right end ≥ x: the lamps lighting x. Moving right from a left end, the count can only drop until the next left end, so the maximum is reached at a left end. Visiting left ends in increasing order and updating only on a strictly larger count keeps the smallest such position.

## Complexity
O(n log n) for the sorts, O(n) for the sweep.

## Pitfalls
- Positions can be negative (p − r) and reach 2·10⁹ (p + r): use 64-bit integers.
- Both ends are lit, so drop an interval only when its right end is strictly less than x.
