## Intuition
Inside a strongly connected component you can walk around and come back, so entering one room of it lets you collect every room of it. Shrink each component to one dot worth the sum of its coins. What is left has no cycles, so the best walk is a best path in a DAG.

## Approach
Label components with Tarjan; total[c] is the sum of coins in component c. Tarjan numbers components in the order they close, and an arrow between two components always goes from a higher number to a lower one. So process c = 0, 1, …: best[c] = total[c] + the largest best[d] over arrows from c to another component d (all already final). The answer is the largest best[c].

## Why it works
A walk visits components along a path of the shrunk DAG and can collect everything in each one, never coming back to a component it left. best[c] is the most a walk starting in c can collect, by induction over the reverse topological order.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Totals reach 10⁵ · 10⁹: use 64-bit integers.
- A plain DFS for longest paths loops forever on cycles: shrink first.
