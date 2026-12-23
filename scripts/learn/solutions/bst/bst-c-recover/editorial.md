## Intuition
A BST's inorder is sorted. Swapping two values breaks that sorted list in a recognisable way: the larger value now appears too early and the smaller one too late. So look for the places where the list goes down.

## Approach
1. List the values in inorder.
2. Scan for drops, positions where a value is larger than the next one.
3. The first swapped value is the left side of the first drop; the second is the right side of the last drop.
4. Print them, smaller first.

If the two swapped nodes are neighbours in inorder there is only one drop, and its two sides are the answer. Sample: inorder `20 30 60 50 40 70 80` drops at 60 > 50 and at 50 > 40, so the swapped values are 60 and 40.

## Why it works
In the sorted list, swapping positions i < j puts a too-large value at i (it is bigger than the value after it) and a too-small value at j (smaller than the one before it). Every other neighbouring pair stays increasing, except the pair (i, i + 1) and (j − 1, j), which coincide when j = i + 1. So the first drop starts at i and the last drop ends at j.

## Complexity
O(n) time, O(n) memory for the list (O(h) with the stack alone, keeping only the previous value; Morris traversal even gets O(1)).

## Pitfalls
- Adjacent swaps give one drop, not two.
- Take the right side of the **last** drop, not of the first.
