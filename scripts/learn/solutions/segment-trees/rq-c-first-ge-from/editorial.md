## Intuition
With the maximum of every node stored, a whole subtree can be skipped when it lies left of l or when its maximum is below x. Search left before right and return the first leaf reached: that is the smallest i ≥ l with a[i] ≥ x.

## Approach
1. A max segment tree with point set.
2. find(v, lo, hi): if hi < l or max[v] < x, return −1. If v is a leaf, return lo. Otherwise try the left child; if it found nothing, try the right child.
3. Print find(1, 1, n).

For `2 5 1 4 9 3 8 6`, the query l = 6, x = 7 skips 1 … 5 (left of l), finds 3 < 7 at 6, and returns 7 (the value 8).

## Why it works
A subtree is entered only if it reaches l and holds some value ≥ x. Because the left child is searched first and leaves are visited in order, the first leaf returned is the leftmost qualifying position. A subtree fully inside l … n whose maximum is ≥ x always contains an answer, so the search goes straight down it without backtracking.

## Complexity
O(log n) per query: O(log n) nodes partly overlap l, and once a fully covered subtree with max ≥ x is entered the search follows one path. Updates are O(log n).

## Pitfalls
- Check "hi < l" as well as the maximum; otherwise a value left of l can be returned.
- Values can be negative: the outside answer is "not found", never compare with 0.
