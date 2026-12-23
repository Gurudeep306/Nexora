## Intuition
A common substring ends somewhere in a and somewhere in b. Let `S[i][j]` be the length of the longest common block that ends exactly at `a[i]` and `b[j]`. If the two letters differ, no block ends there: 0. If they are equal, the block ending at `a[i − 1]`, `b[j − 1]` grows by one.

## Approach
`S[i][j] = S[i − 1][j − 1] + 1` if `a[i] = b[j]`, else 0. The answer is the largest cell, tracked while filling. Two rows are enough.

ababc and babca: the run along one diagonal grows 1, 2, 3, 4 for "babc".

## Why it works
Every common block has a unique pair of end positions, and its length there is exactly the length of the matching diagonal run ending at that pair. So the largest run over all pairs is the longest common block.

## Complexity
$O(n \cdot m)$ time, $O(m)$ memory.

## Pitfalls
- The answer is the largest cell, **not** the corner.
- A mismatch resets to 0; do not take max with neighbours (that would be the subsequence rule).
