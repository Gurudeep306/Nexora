## Intuition
Checking every pair is O(n²). Centroid decomposition splits the counting: pick the centroid c of the tree. Every path either passes through c or lies wholly inside one of the pieces left when c is removed. Count the first kind now, then repeat inside each piece. A centroid leaves pieces of at most half the size, so every node is touched in only O(log n) rounds.

## Approach
1. Find the centroid of the current piece without recursion: BFS from any node, compute subtree sizes backwards, then walk from the start towards any part bigger than half.
2. Keep cnt[d], the number of nodes already seen at distance d from c, starting with cnt[0] = 1 for c itself.
3. For each branch of c, BFS to collect the distances of its nodes. First add cnt[k − d] for every distance d ≤ k (pairs with one end here and the other in an earlier branch or at c). Only then put the branch's distances into cnt.
4. Clear only the cnt cells you used, mark c as removed and push each neighbour as a new piece.

Sample 1: the pairs 2 apart are (1, 3), (1, 5), (3, 5) and (2, 4), so the answer is 4.

## Why it works
A path through c is made of two halves that start in different branches (or one half is just c). Adding a branch's distances only after counting it means both ends never come from the same branch, where the path would not really pass through c. Paths that avoid c are counted later inside their own piece, and each path is counted at the first centroid it meets, so exactly once.

## Complexity
O(n log n): each level of the decomposition does O(n) BFS work, and there are O(log n) levels.

## Pitfalls
- A line of 2·10⁴ towns makes recursion too deep in some languages: use BFS and an explicit stack of pieces.
- Clearing all of cnt each round makes it O(n²); clear only the used cells.
- Up to n²/2 pairs: use 64-bit integers.
