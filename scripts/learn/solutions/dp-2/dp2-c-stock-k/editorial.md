## Intuition
Now the number of trades used is part of the state. `best[t][d]` = most profit by day d with at most t trades. On day d either nothing happens, or a trade ends today: it was bought on some earlier day b, after at most t − 1 trades had finished by day b.

## Approach
`best[0][d] = best[t][0] = 0`. For t = 1 … k:
`best[t][d] = max(best[t][d − 1], p[d] + max over b < d of (best[t − 1][b] − p[b]))`.
The inner maximum is kept as a running value `bestBuy` while d moves right, so each row is one pass. If k ≥ n / 2, the limit never binds: sum every rise instead.

3 3 5 0 0 3 1 4 with k = 2: 6.

## Why it works
In any plan with at most t trades, either day d is not a selling day (then the same plan works by day d − 1), or its last trade sells on day d after buying on day b; before b at most t − 1 trades were finished. Both cases are in the formula, and `bestBuy` is exactly the inner maximum over b < d.

## Complexity
$O(k \cdot n)$ time, $O(n)$ memory.

## Pitfalls
- Without the running maximum each row costs $O(n^2)$.
- k = 0 means no trades: the answer is 0.
