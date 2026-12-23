## Intuition
Rename every film by its position in the second ranking. The second ranking becomes 0 1 2 … n − 1, perfectly sorted. A pair of films is ordered differently by the two judges exactly when the renamed first ranking has it out of order: an inversion.

## Approach
Store pos[x] = index of film x in the second ranking. Build b[i] = pos[p[i]] from the first ranking. Count the inversions of b, with a merge sort or a Fenwick tree: scan b from left to right and, for each value, add how many values seen so far are larger.

For first 1 2 3 4 and second 2 1 4 3: b = 1 0 3 2, which has 2 inversions: (1, 2) and (3, 4) are the disputed pairs.

## Why it works
Films x and y are in the same order for both judges if and only if their positions in the second ranking increase along the first ranking. So disagreeing pairs are exactly pairs i < j in the first ranking with b[i] > b[j]. This count is the Kendall tau distance between the two rankings.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- The answer reaches n(n − 1)/2 ≈ 2 · 10¹⁰: use 64-bit.
- Map through positions, not through the film numbers themselves.
