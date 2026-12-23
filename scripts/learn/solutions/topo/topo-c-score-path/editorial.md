## Intuition
Let `best[v]` be the most points on a path that **ends** at v. Either the path is just v, or it comes from some u with an arrow `u → v`. In topological order every `best[u]` is known when v needs it.

## Approach
Set `best[v] = score[v]` for every node. Run Kahn's algorithm; when u is removed, for each arrow `u → v` set `best[v] = max(best[v], best[u] + score[v])`. The answer is the largest `best`.

## Why it works
A best path ending at v either starts at v (worth `score[v]`) or extends a path ending at a predecessor u, and the best such path is `best[u] + score[v]`. Because u is removed before v, `best[u]` is final when used. Starting each `best[v]` at `score[v]` is what lets a path begin anywhere, and it also skips a bad prefix: a negative `best[u]` simply loses to starting fresh at v.

## Complexity
$O(n + m)$ time and memory. Totals reach 2·10^14 in size: use 64-bit integers.

## Pitfalls
- Starting all `best` at 0: that allows an empty path and gives 0 when every score is negative.
- Requiring paths to start at a source: the path may start anywhere.
- 32-bit overflow.
