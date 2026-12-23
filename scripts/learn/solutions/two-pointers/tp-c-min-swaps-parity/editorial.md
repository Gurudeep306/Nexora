## Intuition
If there are E even values, the final array has evens in positions 0..E − 1. Every odd value inside that front block must leave, and each swap can move at most one odd out of it (bringing one even in). So the answer is the number of odd values among the first E positions, and the two-ends partition achieves it.

## Approach
Run the partition: lo moves right past evens, hi moves left past odds; when both stop (an odd on the left, an even on the right), swap and count. Stop when lo ≥ hi.

For 3 8 5 2 7 6 1 4 (E = 4): the front block 3 8 5 2 holds two odds, so 2 swaps.

## Why it works
Lower bound: each swap changes the contents of the front block by at most one odd. Upper bound: every partition swap moves exactly one odd out of the front and one even into it, and the partition stops when no odd is left of any even. So the partition uses exactly the minimum.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Counting all pairs of misplaced values double-counts: each swap fixes two values but is one swap.
- The answer is at most n / 2, so 32-bit is enough.
