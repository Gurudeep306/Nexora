## Intuition
Copying the whole array for every new version costs O(n) per change. A segment tree changes only the nodes on one root-to-leaf path when one cell changes. If we create new nodes for that path and keep pointing to the old nodes everywhere else, the old version stays intact and the new one costs O(log n) nodes.

## Approach
1. Build an ordinary sum segment tree over version 0; its root is `roots[0]`.
2. `1 v i x`: walk from `roots[v]` to leaf i. Make a new leaf holding x, and on the way back up make a new node for each level whose one child is the new node and whose other child is the old node's other child. The new root is the next version.
3. `2 v l r`: an ordinary range sum query starting at `roots[v]`.

Sample: version 1 = version 0 with a₃ = 4 ([5, 2, 4, 1]); version 2 = version 1 with a₁ = 6 ([6, 2, 4, 1]); version 3 = version 0 with a₂ = 10 ([5, 10, 7, 1]). The sums 15, 12, 13 and 15 follow.

## Why it works
No node is ever changed after it is created. Each root therefore always sees the same cells it saw when it was made. A new path node's sum is computed from its two children, one new and one shared, so every version's tree is a correct segment tree for its array.

## Complexity
Building is O(n). Each change makes ⌈log₂ n⌉ + 1 nodes and takes O(log n) time; each query is O(log n). Memory O(n + q log n).

## Pitfalls
- A change creates a version even if no one queries it; number versions in the order the changes appear.
- Sums reach 2·10⁴ × 10⁹: use 64-bit integers.
- Never update a node in place, even the leaf: that would change older versions too.
