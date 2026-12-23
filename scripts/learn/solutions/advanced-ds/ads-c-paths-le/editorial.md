## Intuition
Count paths through the centroid c of the tree, then repeat inside each piece left after removing c. Through c, a pair works when its two distances from c add up to at most k. Counting pairs with a sum at most k in a sorted list is a two-pointer job, but pairs from the same branch don't really pass through c, so subtract them.

## Approach
1. Find the centroid of the current piece iteratively (BFS, sizes backwards, walk towards a part bigger than half).
2. Collect the distances from c of every node of the piece, with 0 for c itself. For each branch, also keep that branch's own list.
3. pairs(list): sort it, put i at the start and j at the end; if list[i] + list[j] ≤ k then every index between pairs with i, so add j − i and move i; else move j.
4. Add pairs(all distances) and subtract pairs(each branch's distances).
5. Remove c and repeat on every remaining neighbour's piece.

Sample 1: the 4 roads give 4 pairs 1 apart, and (1, 3), (1, 5), (3, 5) and (2, 4) are 2 apart, so the answer is 8.

## Why it works
A same-branch pair (u, v) is in both lists with the same distances, so subtracting it cancels the false count; its real path is counted later, inside the branch's own piece. Every other pair in the full list has ends in different branches (or one end at c), so its path goes through c and its length is the sum of the two distances.

## Complexity
O(n log² n): O(log n) levels, each sorting O(n) distances.

## Pitfalls
- Recursion on a long line overflows the stack: iterate.
- Forget the 0 for c itself and the pairs (c, v) go missing.
- The count can reach n²/2: use 64-bit integers.
