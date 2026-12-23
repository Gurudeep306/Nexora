## Intuition
Keep the length of the run of 1s that ends at the current position. A 1 extends it, a 0 resets it to zero. The answer is the largest value it ever reaches.

## Approach
`cur = best = 0`. For each x: `cur = x == 1 ? cur + 1 : 0`; `best = max(best, cur)`.

Example: `1 1 0 1 1 1` → cur 1 2 0 1 2 3 → best 3.

## Why it works
Every run of 1s ends somewhere, and at its last position `cur` equals its full length, so best sees every run.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Updating best only when a 0 arrives misses a run that reaches the end of the array.
