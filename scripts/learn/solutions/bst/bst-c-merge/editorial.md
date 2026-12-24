## Intuition
Each tree's inorder is sorted. Two sorted lists merge in one pass, like the merge step of merge sort: repeatedly take the smaller of the two front values. So read both trees in inorder and merge.

## Approach
1. Build both trees by insertion.
2. Produce each tree's inorder (an explicit stack: go left as far as possible, take the node, go right).
3. Merge: compare the two fronts, output the smaller and advance in that list; when one list ends, copy the rest of the other.

To save memory you can run both inorder walks lazily, one step at a time, with two stacks (O(h₁ + h₂) memory); the output order is the same.

Sample: inorders `30 50 70` and `10 30 40 60`, merged `10 30 30 40 50 60 70`.

## Why it works
Inorder of a BST is sorted. The merge always outputs the smallest remaining value of the two lists, so the output is sorted and contains every key of both trees exactly once (a key in both trees appears twice).

## Complexity
O(n·h₁ + m·h₂) to build, then O(n + m) to walk and merge.

## Pitfalls
- Building one tree from all keys and printing its inorder fails when a key is in both trees (keys must stay distinct within one BST).
- A recursive inorder on a 2000-deep chain is fine here; the stack version never overflows.
