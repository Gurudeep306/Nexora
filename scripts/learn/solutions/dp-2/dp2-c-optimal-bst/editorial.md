## Intuition
The keys i…j form a subtree with some root r. Below r, the keys smaller than r form the left subtree and the larger ones the right subtree. Hanging a whole subtree one level deeper adds one comparison to every search that goes into it, which is exactly the sum of its frequencies.

## Approach
Prefix sums of f. `C[i][j]` for the keys i…j − 1 (empty when i = j, cost 0):
`C[i][j] = min over r in [i, j) of C[i][r] + C[r + 1][j]`, plus `sum(f[i..j − 1])`.
The added sum pays one comparison at this root for every search in the range. Fill by length; print `C[0][n]`.

34 8 50: root 50's left subtree has root 34 (8 below it): 50 + 2·34 + 3·8 = 142.

## Why it works
Write the total cost of a tree as the sum, over all its nodes, of the frequencies in that node's subtree (each search pays once for every node on its path). The root's subtree is the whole range, giving the added sum; the rest splits into the two subtrees, which are independent and should each be optimal.

## Complexity
$O(n^3)$ time, $O(n^2)$ memory. (Knuth's speed-up makes it $O(n^2)$.)

## Pitfalls
- The root of each range must be tried among all its keys; the median by position or the most frequent key is not always best.
- Totals reach about $4 \cdot 10^{10}$: use 64-bit numbers.
