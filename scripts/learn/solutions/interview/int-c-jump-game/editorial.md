## Intuition
You do not need to know *how* you reach each stone, only the farthest stone reachable so far. Walk left to right; if you ever stand past that farthest point, you are stuck.

## Approach
`reach = 0`. For each i: if `i > reach`, print NO. Otherwise `reach = max(reach, i + a[i])`. If the loop finishes, print YES.

Example: `3 2 1 0 4`: reach stays 3, and stone 4 is past it → NO.

## Why it works
Invariant: before stone i, `reach` is the farthest stone reachable using stones 0..i−1. Every stone up to `reach` is reachable, because hops can land anywhere up to their length. If i > reach, no earlier stone hops to i or beyond, so the last stone cannot be reached. Otherwise i is reachable and may push `reach` further.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Trying every hop length from every stone (BFS or DP) is O(n · max a), too slow.
- A single stone is already the last stone: YES.
