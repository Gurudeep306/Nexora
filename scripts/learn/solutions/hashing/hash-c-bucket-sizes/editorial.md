## Intuition
A hash table only needs one number per key: its bucket. Here the bucket is the true remainder k mod m, so the whole task is "compute each key's bucket and count".

## Approach
Keep an array `cnt` of m zeros. For each key, compute `b = ((k % m) + m) % m` and add 1 to `cnt[b]`. Print the array.

For the sample with m = 7: 12 → 5, 7 → 0, 30 → 2, 19 → 5, 5 → 5, 26 → 5, 41 → 6, 14 → 0, so the counts are 2 0 1 0 0 4 1.

## Why it works
`k % m` in C, C++, Java and JavaScript has the sign of k, so it lies in (−m, m). Adding m moves it into (0, 2m), and a second `% m` brings it into [0, m) without changing its remainder class. Python's `%` already returns a value in [0, m) for m > 0.

## Complexity
O(n + m) time, O(m) memory.

## Pitfalls
- Negative keys: `-3 % 7` is `-3` in most languages; indexing `cnt[-3]` crashes or corrupts memory.
- `k % m + m` can overflow a 32-bit int only if m is huge; here it is safe, but in general compute in 64-bit.
