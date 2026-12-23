## Intuition
Two facts. If total fuel is less than total use, no start works. And if you start at s and first run dry on the way to stop i + 1, then no stop between s and i works either: each of them reaches i with no more fuel than you had. So jump the start to i + 1.

## Approach
If `Σg < Σc`, print −1. Otherwise `start = 0`, `tank = 0`; for each i: `tank += g[i] − c[i]`; if `tank < 0`: `start = i + 1`, `tank = 0`. Print start.

Example: g = 1 2 3 4 5, c = 3 4 5 1 2 → tank goes negative at 0, 1, 2 → start 3.

## Why it works
Every stop before the final start was ruled out by the second fact, so start is the smallest candidate. From start to the end the tank never drops below 0, and the fuel left over covers the stretch from 0 to start because the total is not negative.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Trying every start and simulating is O(n²): 4·10¹⁰ at n = 2·10⁵.
- The total check must come first: without it the pass returns a start even when none works.
