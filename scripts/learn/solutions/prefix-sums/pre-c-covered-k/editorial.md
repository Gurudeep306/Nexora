## Intuition
The number of segments covering point x is a running sum of +1s at left ends and −1s just after right ends. One pass over all points counts those with coverage ≥ k.

## Approach
D[l] += 1 and D[r + 1] −= 1 for each segment. Walk x = 0 … 10⁶ with a running sum; count the x where it is at least k.

For [1, 5], [3, 8], [6, 9] with k = 2: coverage is 2 on 3..5 and on 6..8: 6 points.

## Why it works
At point x the running sum adds 1 for each segment with l ≤ x and removes 1 for each with r + 1 ≤ x, leaving exactly those with l ≤ x ≤ r.

## Complexity
O(n + T) with T = 10⁶ + 1 points, O(T) memory.

## Pitfalls
- Both ends are included, so the −1 goes at r + 1; the array needs room for index 10⁶ + 1.
- Count points with coverage ≥ k, not = k.
