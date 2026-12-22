## Intuition
Two steps. First find what must be installed: t and everything t depends on, directly or not. That is everything that can reach t, so walk the arrows **backwards** from t. Then order just those packages with Kahn's algorithm and a min-heap.

## Approach
Build the reversed graph and run a DFS or BFS from t to mark the needed packages. Every package that a needed package depends on is itself needed, so a needed package's in-degree counts only needed packages: the normal in-degree works unchanged. Push the needed packages with in-degree 0 into a min-heap and run Kahn's algorithm, following only arrows between needed packages (an arrow out of a needed package to an unneeded one is skipped).

## Why it works
A package is needed exactly when it reaches t, which is what the backward search finds. The set is closed under "depends on", so restricting the graph to it loses no rule between needed packages. The min-heap then picks the smallest free package at each step, which gives the smallest order in dictionary order, as in "Smallest course order".

## Complexity
$O((n + m) \log n)$ time, $O(n + m)$ memory.

## Pitfalls
- Searching forwards from t: that finds packages that depend on t, the opposite set.
- Lowering the in-degree of unneeded packages and pushing them into the heap.
- Printing packages that t does not need: install only the needed set.
