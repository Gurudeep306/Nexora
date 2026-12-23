## Intuition
Removing [a, b) touches each interval on its own: an interval either misses the range and stays, or loses its middle and keeps at most two pieces, the part before a and the part after b.

## Approach
For each [s, e): if e ≤ a or s ≥ b, it misses [a, b), so keep it whole. Otherwise keep [s, a) if s < a, and [b, e) if e > b. The pieces come out in order because the input was sorted and apart.

For [0, 2), [3, 4), [5, 7) and the range [1, 6): [0, 2) keeps [0, 1); [3, 4) vanishes; [5, 7) keeps [6, 7).

## Why it works
A half-open interval [s, e) with the range removed is the set of points in [s, e) that are < a or ≥ b. Points < a form [s, min(e, a)), non-empty exactly when s < a; points ≥ b form [max(s, b), e), non-empty exactly when e > b. When the interval misses the range these two pieces are just the interval itself, which is why the first test keeps it whole.

## Complexity
O(n) time, one pass; at most n + 1 pieces come out.

## Pitfalls
- Half-open: an interval ending exactly at a, like [0, 1) with a = 1, misses the range and stays whole.
- One interval can split into two pieces, so the count can grow by one.
- Print 0 when nothing is left.
