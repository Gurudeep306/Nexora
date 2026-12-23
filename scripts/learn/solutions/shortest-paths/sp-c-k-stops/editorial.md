## Intuition
Bellman-Ford has a hidden meaning: after round r (if each round reads only the previous round's values), `d[v]` is the cheapest price using **at most r flights**. So "at most k stops", which means at most k + 1 flights, is just k + 1 careful rounds.

## Approach
`d[1] = 0`, others ∞. Repeat k + 1 times: copy `d` into `nd`; for each flight u → v of price p with `d[u]` finite, set `nd[v] = min(nd[v], d[u] + p)`; then `d = nd`. Print `d[n]` or -1.

## Why it works
By induction, after round r, `d[v]` is the cheapest route with at most r flights: such a route is either one of at most r − 1 flights (kept by the copy) or a route of at most r − 1 flights to some u plus one flight u → v. Reading only the old array is what keeps a round from chaining two flights.

## Complexity
$O(k \cdot m)$.

## Pitfalls
- Updating `d` in place: one round can then use several flights, and the stop limit breaks.
- Doing k rounds instead of k + 1: k stops means k + 1 flights.
- Dijkstra by price alone: a cheap route with too many stops can block a valid one.
