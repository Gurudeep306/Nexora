## Intuition
A sliding window needs every value to be positive: with negatives, growing the window can make the sum fall, so the window can skip answers (the lesson's animation counts 2 of the 3 stretches in `3 4 -7 3 1 3 1 -4`). Use prefix sums instead. If P is the running total, a stretch ending here sums to k exactly when an earlier running total equals P − k.

## Approach
Keep a map from running total to how many times it has appeared, starting with `{0: 1}` (the empty start). For each value: `P += x`, add `seen[P − k]` to the answer, then `seen[P] += 1`.

## Why it works
The stretch a[i+1..j] sums to P(j) − P(i). It equals k exactly when P(i) = P(j) − k. When the loop is at j, the map holds P(i) for every i < j (including P = 0 for "start at the beginning"), so `seen[P − k]` is exactly the number of good stretches ending at j.

## Complexity
O(n) expected time, O(n) memory.

## Pitfalls
- Forgetting the starting `{0: 1}` misses every stretch that begins at index 0.
- Adding P to the map **before** looking up counts the empty stretch when k = 0.
- The count can pass 2³¹ (all zeros, k = 0): 64-bit.
