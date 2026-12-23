## Intuition
An order is built one task at a time. What matters for the rest is only **which** tasks are already placed, not their order. With n ≤ 16 there are only 2^16 such sets, so count the ways to reach each set.

## Approach
For each task x store `need[x]`, the bitmask of tasks that must come before it. Let `dp[mask]` be the number of ways to place exactly the tasks in `mask` first. Start with `dp[0] = 1`. For each mask in increasing order and each task x not in it whose `need[x]` is inside `mask`, add `dp[mask]` to `dp[mask | x]`. The answer is `dp[all]`.

## Why it works
Every valid order passes through a unique chain of sets, adding one task at a time, and a task can be added exactly when all its requirements are already placed. So valid orders match paths from the empty set to the full set, and the DP counts those paths. A mask is always processed after every smaller mask, and adding a bit makes a larger number, so `dp[mask]` is final before it is used. With a cycle no path reaches the full set, and the answer is 0.

## Complexity
$O(2^n \cdot n)$ time, $O(2^n)$ memory: about a million steps for n = 16.

## Pitfalls
- Trying to list all orders: with no rules there are 16! ≈ 2·10^13.
- Overflowing 32 bits: 16! needs 64.
- Using 0-based bits but 1-based task numbers inconsistently.
