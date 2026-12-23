## Intuition
We count **value** pairs, not index pairs, so duplicates only matter through "does this value exist?". For k > 0, every pair has a unique smaller end x, and its partner is x + k.

## Approach
Count every value in a map.
- k > 0: count the distinct x with x + k also present.
- k = 0: the pair is (x, x), which needs two copies: count the values with count ≥ 2.

For 3 1 4 1 5 and k = 2: x = 1 (3 present) and x = 3 (5 present): answer 2.

## Why it works
For k > 0 each value pair (x, x + k) is counted once, from its smaller end. For k = 0, "at different indices" requires two occurrences of the same value.

## Complexity
O(n) expected time, O(d) memory.

## Pitfalls
- Looping over the array instead of the distinct values counts (1, 3) twice when 1 appears twice.
- k = 0 is its own case: x + 0 = x is always "present".
