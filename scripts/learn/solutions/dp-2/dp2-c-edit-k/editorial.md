## Intuition
If the distance is at most k, the edit path through the table never strays more than k cells from the diagonal: each step off the diagonal is an insert or a delete, and each costs 1. So only cells with `|i − j| ≤ k` can ever hold a value ≤ k. Fill just that band.

## Approach
If `| |a| − |b| | > k`, print −1. Otherwise run the usual edit distance, but for row i visit only `j` from `max(0, i − k)` to `min(m, i + k)`. A neighbour outside the band counts as "more than k". Cap values at k + 1. At the end, print `D[n][m]` if it is ≤ k, else −1.

## Why it works
Any cell (i, j) with |i − j| > k needs more than k inserts or deletes to reach, so its true value exceeds k and treating it as "too big" changes no answer that is ≤ k. Inside the band, the recurrence is the exact one.

## Complexity
$O(n \cdot k)$ time and $O(m)$ memory: about $20000 \cdot 61$ steps instead of $4 \cdot 10^8$.

## Pitfalls
- Cells just outside the band may hold old values from an earlier row: test the band bounds when reading `up` and `left`, don't trust the array.
- Check the length difference first; then the corner is inside the band.
