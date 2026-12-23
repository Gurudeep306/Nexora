## Intuition
Whether a + b is divisible by k depends only on the remainders: (a + b) mod k = 0 exactly when b mod k = (k − a mod k) mod k. So hash the **remainders** and it is two sum again.

## Approach
Walk the array. For each a with r = a mod k: add `seen[(k − r) mod k]`, then increase `seen[r]`.

For 2 3 7 8 5 10 and k = 5 the remainders are 2 3 2 3 0 0. The two values with remainder 2 pair with the two with remainder 3 (4 pairs), and the two zeros pair with each other (1 pair): 5.

## Why it works
Pair (i, j) is counted once at step j, since only remainders of earlier values are in `seen`. The outer `mod k` maps remainder 0 to partner 0, not k.

## Complexity
O(n) expected time, O(min(n, k)) memory.

## Pitfalls
- `k − r` for r = 0 is k, which is never a remainder: take it mod k.
- k is up to 10⁹, so an array of k counters is too big: use a map.
