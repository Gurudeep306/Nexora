## Intuition
"Cheapest, then fewest arrows" is just a shortest path where the length of a path is a **pair** (weight, arrows), compared weight first and arrows second. Pairs add up arrow by arrow just like numbers, so the one-pass DAG relaxation works unchanged.

## Approach
Topologically sort the DAG. Set `best[1] = (0, 0)` and everything else to "none". In topological order, for each reachable u and arrow u → v of weight w, the candidate is `(best[u].weight + w, best[u].arrows + 1)`; keep it if it is smaller than `best[v]` in pair order. Print `best[n]` or -1.

## Why it works
Comparing pairs lexicographically is a total order that is preserved by adding the same pair to both sides: if (a, b) < (c, d), then (a + w, b + 1) < (c + w, d + 1). That is all the relaxation argument needs, so processing nodes in topological order gives the exact best pair.

## Complexity
$O(n + m)$.

## Pitfalls
- Minimising weight first and then counting arrows on whatever path you found: another path of the same weight may have fewer arrows.
- Folding the pair into one number like `weight · BIG + arrows` overflows easily with negative weights.
- Unreachable nodes must not relax.
