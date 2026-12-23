## Intuition
Make every row a left node and every column a right node; a weed at (r, c) is a pair joining row r and column c. A pass picks a node, and it clears every pair touching it. So you need the fewest nodes touching every pair: a minimum vertex cover, which equals the maximum matching (König).

## Approach
Build the row–column pairs from the weeds and run Kuhn's algorithm with rows on the left. Print the matching size.

## Why it works
Matched weeds share no row and no column, so each needs its own pass: at least k passes. König's theorem says k passes always suffice in a two-sided graph, and its proof builds them: from the free rows, walk alternating paths; take the rows not reached and the columns reached.

## Complexity
$O(R \cdot k)$ time, $O(R + C + k)$ memory.

## Pitfalls
- Picking the row or column with the most weeds first is a tempting greedy that fails.
- A field with no weeds needs 0 passes.
