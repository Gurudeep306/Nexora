## Intuition
Kingdoms are strongly connected components. Tarjan gives each one a number, but in its own order; the statement wants them numbered by their first planet. So relabel while walking the planets 1 to n.

## Approach
Run Tarjan's algorithm (iterative) to get comp[v]. Keep label[c] = 0 for every component c. Walk v = 1 … n: if label[comp[v]] is 0, give it the next number. Print k and then label[comp[v]] for each v.

## Why it works
Two planets share a kingdom exactly when they share a component. The walk meets each component first at its smallest planet, so the numbers are handed out in the required order.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Printing Tarjan's own numbers: they follow the order groups close, not planet order.
- Labels start at 1, not 0.
