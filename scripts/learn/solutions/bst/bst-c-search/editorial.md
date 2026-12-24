## Intuition
At every node the BST rule tells you which half can hold x, so one comparison throws the other half away. The walk touches one node per level and stops at x or when the side it needs is empty.

## Approach
For each query x:
1. Start at the root with a counter c = 0.
2. Compare: add 1 to c. If x equals the key, answer `YES c`. Otherwise go left if x is smaller, right if it is larger.
3. If that child is missing, answer `NO c`.

In the sample, 45 is compared with 50, 30, 40 and 45: `YES 4`. 65 is compared with 50, 70, 60, and 60 has no right child: `NO 3`.

## Why it works
If x is in the tree, it lies on the side of every node that the rule points to, so the walk can never skip it. If the walk falls off the tree, x would have had to be exactly in that empty spot, so it is absent.

## Complexity
O(h) per query, O(n·h + q·h) overall. The count c itself is at most the height.

## Pitfalls
- Count the matching node too.
- Values outside the key range still need a walk to a leaf; the count is not 0.
