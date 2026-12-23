## Intuition
Walk from the right. Keep the best possible "2" (the middle value `a[k]`) seen so far: the largest value that has a bigger value to its **left** among the elements already passed. If the current element is smaller than that "2", it is the "1" and we are done.

## Approach
Keep a stack of values (decreasing from bottom to top) and `third = −∞`. For each `x` from the right: if `x < third`, answer YES. Otherwise pop every value smaller than `x`; each popped value is a valid "2" with `x` as its "3", so `third = popped`. Push `x`.

## Why it works
Popped values sit to the right of `x` and are smaller than it, so (`x`, popped) is a valid "3, 2" pair. Keeping the largest such "2" gives the "1" the most room. The popped values are no longer needed as "3"s, because `x` is bigger and further left.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Looking for `i < j < k` with three loops: $O(n^3)$.
- Strict comparisons: `a[i] < a[k] < a[j]`, so equal values do not form a pattern.
