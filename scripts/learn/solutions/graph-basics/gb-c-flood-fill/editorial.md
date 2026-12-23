## Intuition
A grid is a graph in disguise: every cell is a node, and each cell is joined to its up, down, left and right neighbours. The paint bucket recolours the component of (r, c) inside the subgraph of cells that share its original colour. That is one traversal from (r, c) that only steps onto cells of the old colour.

## Approach
Remember `old = g[r][c]`. If `old == x`, nothing changes: print the grid as is. Otherwise recolour (r, c) to x, push it, and repeatedly pop a cell and recolour-and-push each in-bounds neighbour that still has colour `old`.

## Why it works
A cell is recoloured exactly when it is reached through a chain of same-coloured neighbours from (r, c), which is the definition of the bucket's region. Recolouring a cell the moment it is pushed doubles as the "seen" mark: a recoloured cell no longer equals `old`, so it is never pushed again.

## Complexity
$O(RC)$: each cell is recoloured and pushed at most once, and checks 4 neighbours.

## Pitfalls
- **The `old == x` trap:** if the new colour equals the old one, recolouring does not mark anything as seen, and the fill loops forever. Return early.
- Recursion on a 300 × 300 region is up to 90,000 levels deep: a stack overflow in most languages. Use an explicit stack or queue.
- Comparing against the *current* colour of (r, c) after it was changed, instead of the saved `old`.
