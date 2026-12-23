## Intuition
Rerunning Floyd–Warshall after every new road costs n³ each time. But a new road a–b of length c can only help a pair (i, j) by being used **once**, in one of two directions: i → a → b → j or i → b → a → j. Using it twice would just make a loop. So one pass over all pairs, O(n²), updates the whole table.

## Approach
For each new road: if c is not shorter than `d[a][b]`, nothing changes. Otherwise, for every i and j:

`d[i][j] = min(d[i][j], d[i][a] + c + d[b][j], d[i][b] + c + d[a][j])`.

Then print the sum of the table divided by 2 (each unordered pair is counted twice).

## Why it works
A new shortest route either avoids the road (old value) or uses it exactly once; the parts before and after it are old shortest routes, already in the table. Updating in place is safe: any value we read is a real route length that is at most the old one, so we never get anything too small, and the true new value is among the candidates.

## Complexity
$O(n^2)$ per road, $O(k \cdot n^2)$ in all.

## Pitfalls
- Recomputing Floyd–Warshall per road: $O(k n^3)$.
- Trying only one direction of the new road.
- Summing ordered pairs: divide by 2.
