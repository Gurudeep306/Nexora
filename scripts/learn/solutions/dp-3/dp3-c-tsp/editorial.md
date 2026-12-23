## Intuition
Trying every order of the cities is (n − 1)! tours: about 6 · 10⁹ for n = 14. But two partial tours that have visited the same set of cities and stand in the same city can be finished in exactly the same ways, so only the cheaper one matters. The state is (set visited, where you are), and a set of up to 14 cities fits in one integer.

## Approach
`best[S][j]` = cheapest walk that starts at city 0, visits exactly the cities in the mask S (S always holds city 0) and ends at j.
- `best[{0}][0] = 0`.
- Go through masks in increasing order (only odd ones, since they hold city 0). From every reachable `(S, j)`, step to each city k not in S: `best[S | 1<<k][k] = min(…, best[S][j] + d[j][k])`.
- Answer: `min over j ≠ 0 of best[all][j] + d[j][0]`; for n = 1 it is 0.

For the first sample the best tour is 0 → 1 → 3 → 2 → 0 = 10 + 25 + 30 + 15 = 80.

## Why it works
The rest of a tour depends only on which cities are left and where you stand, so keeping the cheapest way to reach each `(S, j)` loses nothing (optimal substructure over sets). Adding a city sets a bit, so the new mask is larger and is processed later: every state is final before it is extended.

## Complexity
$O(2^n \cdot n^2)$ time and $O(2^n \cdot n)$ memory: about 3 · 10⁶ steps for n = 14.

## Pitfalls
- Distances are not symmetric here: use `d[j][k]` for the step from j to k.
- Remember the trip back to city 0 at the end.
- n = 1 has no other city: the answer is 0, not "infinity".
