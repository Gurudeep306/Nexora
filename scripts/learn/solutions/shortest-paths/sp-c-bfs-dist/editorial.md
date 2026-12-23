## Intuition
Every flight counts the same: one. When every edge has the same length, "shortest" just means "fewest edges", and BFS finds that by visiting airports in waves: first everything one flight away, then two, then three.

## Approach
Store the flights as an adjacency list (one-way, so only `u → v`). Set `d[1] = 0` and every other `d` to -1. Put airport 1 in a queue. Take airports out in order; for each flight `u → v` where `d[v]` is still -1, set `d[v] = d[u] + 1` and add `v` to the queue. Print `d[1..n]`.

## Why it works
The queue always holds airports of distance k followed by airports of distance k + 1, never anything else. So the first time BFS reaches an airport, it does so from an airport of the smallest possible distance, and that first value is final. An airport that is never reached keeps -1.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Adding the flight both ways: flights are one-way here.
- Marking an airport when it is taken out of the queue instead of when it is put in. It still gives correct distances, but the queue can grow to size m.
