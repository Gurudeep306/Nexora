## Intuition
Sorting works but costs O(n log n) and needs care with repeats. One pass with two variables, `first` and `second`, is enough: each new value either beats first, falls between the two, or is ignored.

## Approach
Start both at "none". For each x: if x > first, `second = first`, `first = x`; else if `x < first` and `x > second`, `second = x`. Equal to first is skipped. Print second, or −1 if it is still none.

Example: `7 7 3 7 5` → first 7, second goes 3 then 5.

## Why it works
Invariant: first is the largest value so far, and second is the largest value so far that is strictly smaller than first. Each case keeps both statements true.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Without the `x < first` test, repeated maximums make second equal to first.
- Starting second at 0 is fine here only because values are positive; "none" is safer.
