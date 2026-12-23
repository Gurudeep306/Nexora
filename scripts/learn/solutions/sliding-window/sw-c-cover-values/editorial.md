## Intuition
A minimum window again, with the target "each of 1, 2, …, k at least once". Values above k never help, so they are simply carried along. Count how many of the k target values the window holds.

## Approach
cnt[v] for v ≤ k, have = number of v in 1..k with cnt[v] > 0. For each r: if a[r] ≤ k, add it (have += 1 when its count goes 0 → 1). While have = k: record r − l + 1; remove a[l] (have −= 1 when a target count goes 1 → 0); l += 1. Print the best or −1.

For 2 7 1 3 2 1 4 3 with k = 3: the window 1 3 2 has length 3.

## Why it works
A window that contains a valid window is valid, so for each r the shrink loop finds and records the shortest valid window ending at r. Each index enters and leaves once.

## Complexity
O(n) time, O(k) memory.

## Pitfalls
- Values can be up to 10⁶, far above k: skip them instead of indexing a count array of size k.
- If some value in 1..k never appears, print −1.
