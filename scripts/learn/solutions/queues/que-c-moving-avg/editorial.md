## Intuition
The window of the last k numbers changes by one number at each step: the new one joins, and the oldest leaves once there are more than k. Keep a running total instead of adding the whole window again.

## Approach
Keep the window in a queue (a circular buffer of k cells works) and its sum `tot`. For each number x: enqueue it and add it to `tot`. If the queue now holds k + 1 numbers, dequeue the oldest and subtract it. Print `floor(tot / size)`.

## Why it works
The queue always holds the last `min(i, k)` numbers in arrival order, so the oldest one is at the front, the one that must leave. `tot` changes by exactly what joined and what left, so it always equals the window's sum.

## Complexity
$O(1)$ per number, $O(n)$ in total; $O(k)$ memory.

## Pitfalls
- The sum can reach 2·10¹⁴: use 64-bit integers.
- "Rounded down" means toward −∞. In C, C++, Java (`/`) and JavaScript (`Math.trunc`), integer division rounds toward zero, which is wrong for negative sums. Use `Math.floorDiv`, `Math.floor` or fix the quotient by hand.
