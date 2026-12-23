## Intuition
Each value has one home: its index in sorted order. Draw an arrow from every position to the home of the value standing there. Every position has one arrow out and one arrow in, so the arrows form cycles. A cycle of length L can be fixed with L − 1 swaps (each swap sends one value home), and no fewer.

## Approach
Sort the (value, index) pairs to find each original index's home. Walk the permutation, counting cycles (a value already home is a cycle of length 1). Answer: n − cycles.

For 4 3 1 2: homes are 3, 2, 0, 1; the cycle 0 → 3 → 1 → 2 → 0 has length 4, so 3 swaps.

## Why it works
A swap either splits one cycle into two or merges two cycles into one, so it raises the cycle count by at most 1. The sorted array has n cycles (all of length 1), so at least n − cycles swaps are needed, and sending one value home per swap achieves exactly that. Selection sort does this too on distinct values.

## Complexity
O(n log n) for the sort, O(n) for the cycles.

## Pitfalls
- This needs distinct values; with repeats the home of a value is not unique.
- Mark visited positions, or a cycle is counted more than once.
