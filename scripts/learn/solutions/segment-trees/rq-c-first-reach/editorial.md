## Intuition
Values are never negative, so prefix sums only grow and "the first i where the prefix reaches k" is well defined. A sum segment tree already knows the sum of every left half, so walk down from the root: if the left child alone reaches k, the answer is inside it; otherwise take all of it, subtract its sum from k, and go right.

## Approach
1. Build a sum tree over a power-of-two number of leaves (padding with 0), node v with children 2v and 2v + 1.
2. `1 i x`: set leaf i and recompute its ancestors.
3. `2 k`: if the root's sum is below k, print −1. Otherwise v = 1; while v is not a leaf: if sum[2v] ≥ k go to 2v, else k −= sum[2v] and go to 2v + 1. Print the leaf's position.

For `5 3 7 9 6 4 1 2` and k = 20: the left half sums to 24 ≥ 20 (go left), then 0–1 sums to 8 < 20 (k = 12, go right), then leaf 2 holds 7 < 12 (k = 5, go right): position 4 (1-based).

## Why it works
At each step the answer lies in the current node and k is what is still needed from it. If the left child's sum reaches k, the prefix reaches k inside the left child, and since values are non-negative the earliest such point is there. Otherwise every prefix ending inside the left child is too small, so the answer is in the right child with k reduced by the left sum.

## Complexity
O(n) build, O(log n) per update and per walk; binary search over prefix queries would cost O(log² n).

## Pitfalls
- k can be up to 10¹⁸: compare in 64 bits, and answer −1 first if the total is too small.
- The walk relies on values being ≥ 0; with negative values prefix sums are not monotonic.
