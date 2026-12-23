## Intuition
The next larger key is either below x or above it. If x has a right subtree, the successor is the smallest key there: right once, then left all the way. If not, it is the last ancestor whose key is bigger than x, which is the last node where the walk from the root to x turned left.

## Approach
For each query x:
1. Walk from the root to x. Whenever you go left (x is smaller than the node), remember that node as the candidate.
2. At x: if it has a right child, go there and then left as far as possible; that key is the answer.
3. Otherwise the remembered candidate is the answer, or `NONE` if the walk never turned left.

Sample: 45 has no right child; on the walk 50 → 30 → 40 → 45 the last left turn was at 50, so the answer is 50. 30 has a right child 40, whose leftmost key is 35.

## Why it works
Keys larger than x inside x's subtree are exactly its right subtree, and they are all smaller than every larger ancestor; so if that subtree exists its minimum wins. If it does not, the larger keys closest to x are the ancestors where x lies in their left subtree, and the deepest of them is the smallest.

## Complexity
O(h) per query. Building costs O(n·h).

## Pitfalls
- The successor of the maximum does not exist: print `NONE`.
- Do not stop at the first left turn; keep the last (deepest) one.
