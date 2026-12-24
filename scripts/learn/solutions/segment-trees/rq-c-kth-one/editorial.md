## Intuition
Store in every node how many switches in its range are on. The k-th switch that is on is then found by one walk from the root: if the left child holds at least k ones, the answer is on the left; otherwise skip those ones (k −= left count) and go right.

## Approach
1. Count tree over power-of-two leaves (padding with 0).
2. `1 i`: toggle leaf i (1 − value) and recompute its ancestors.
3. `2 k`: if the root's count is below k, print −1; else walk down as above and print the leaf's position.

In the sample `01101011`, the 3rd switch that is on is at 5. After flipping switch 2 off, the 3rd is at 7.

## Why it works
This is the walk "first prefix sum ≥ k" with 0/1 values: the k-th one is exactly the first position where the number of ones so far reaches k.

## Complexity
O(n) build, O(log n) per operation.

## Pitfalls
- Check the root count first, or the walk ends on a padding leaf.
- Read the switches as one string.
