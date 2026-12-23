## Intuition
Run the pair-sum walk and remember the best sum seen. Every pair the walk skips was proven to be on the same side of T as a visited pair, and further from it.

## Approach
lo = 0, hi = n − 1, best = none. At each step compute s = a[lo] + a[hi]; replace best if s is closer to T (or equally close and smaller). Then s < T moves lo right, s > T moves hi left, and s = T stops (distance 0 cannot be beaten).

For 1 3 4 7 10 with T = 15: the walk sees sums 11, 13, 14 and 17; 14 is the closest (distance 1).

## Why it works
When s < T and lo moves, the skipped pairs (lo, j) with j < hi have sums ≤ s < T, so they are no closer than s, which was recorded. The case s > T is symmetric. Hence the best pair is always among the visited ones; the tie rule is applied at every comparison.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Ties: "equally close, print the smaller" must be checked explicitly.
- Sums reach 2·10⁹: 64-bit in C++, Java and C.
