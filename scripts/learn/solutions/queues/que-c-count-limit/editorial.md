## Intuition
This is the same sliding window as "Longest window with a small spread", counted differently. For each right end `hi`, the window `[lo, hi]` is the longest valid one ending there. Every shorter window ending at `hi` sits inside it and is valid too. So `hi` contributes `hi − lo + 1` subarrays.

## Approach
Run the two monotonic deques (decreasing for the max, increasing for the min). For each `hi`, push it into both, shrink `lo` while `max − min > limit`, and add `hi − lo + 1` to a 64-bit total.

## Why it works
A subarray inside a valid subarray has a spread no bigger, so it is valid. For a fixed `hi`, the valid starts are exactly `lo … hi`, and `lo` is the smallest valid start, which the window finds because `lo` never needs to move left (see the longest-window problem).

## Complexity
$O(n)$ time and $O(n)$ memory.

## Pitfalls
- The count can reach n(n+1)/2 ≈ 2·10¹⁰: use 64-bit integers.
- Count `hi − lo + 1` once per `hi`; counting inside the shrinking loop counts windows twice.
