## Intuition
"The first hotel with at least r free rooms" is a walk down a maximum tree: a subtree whose maximum is below r holds no suitable hotel and can be skipped whole. Going left whenever the left child's maximum is big enough finds the leftmost one. Then that hotel loses r rooms: a point update.

## Approach
1. Build a max tree over the free rooms (power-of-two leaves, padding with 0).
2. For each group r: if the root's maximum is below r, print 0. Otherwise walk: v = 1; while not a leaf, go to 2v if max[2v] ≥ r, else 2v + 1.
3. Print the leaf's hotel, subtract r from it and recompute its ancestors.

In the sample, the first group (4 rooms) takes hotel 3 (4 rooms, the first with ≥ 4), the second takes hotel 5, the third (7) finds no maximum ≥ 7 and gets 0.

## Why it works
If the left child's maximum is ≥ r, some hotel in the left half fits, and every hotel there comes before every hotel on the right, so the leftmost fit is on the left. Otherwise nothing on the left fits and the answer is on the right (the root check guarantees one exists).

## Complexity
O(n) build and O(log n) per group.

## Pitfalls
- Check the root first: the walk assumes an answer exists.
- Rooms reach 10⁹, fine in 32 bits; padding leaves must be 0, never a large number.
