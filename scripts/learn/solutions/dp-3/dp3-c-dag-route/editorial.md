## Intuition
The longest route to a city b is one flight longer than the longest route to the city before it. So keep, for each city, the length of its longest route from city 1 and the city it came from; the route itself is rebuilt at the end by following those "came from" links backwards.

## Approach
1. Topological order (Kahn's algorithm).
2. `best[1] = 1` (cities counted), every other `best = −1` (not reachable yet); `prev[1] = none`.
3. In topological order, skip unreachable cities. For each flight u → b: if `best[u] + 1 > best[b]`, or it is equal and `u < prev[b]`, set `best[b] = best[u] + 1` and `prev[b] = u`.
4. If `best[n] = −1`, print IMPOSSIBLE. Otherwise follow `prev` from n back to 1, reverse, and print.

## Why it works
When u is processed, every flight into u has been tried, so `best[u]` and `prev[u]` are final. The tie rule picks, among the longest routes to b, the one with the smallest city before b. If that city is fixed, the route before it is already the right one for that city by the same rule, which is exactly the statement's "then the city before that one, and so on". So the choice is unique and doesn't depend on which topological order we use.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Cities that can't be reached from city 1 must not start routes: keep them at −1 and skip them.
- Starting every `best` at 1 (any city can start) answers a different question.
- Build the path iteratively; it can hold 10⁵ cities.
