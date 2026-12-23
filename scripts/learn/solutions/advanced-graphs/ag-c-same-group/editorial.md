## Intuition
a can reach b and b can reach a exactly when a and b are in the same strongly connected component. Label the components once, then every question is one comparison.

## Approach
Run Tarjan's algorithm (iterative) to get comp[v] for every junction. For each question print YES if comp[a] = comp[b], else NO.

## Why it works
"Reaches each other" is an equivalence relation, and its classes are exactly the strongly connected components. Two junctions are in the same class if and only if they share a label.

## Complexity
$O(n + m + q)$ time, $O(n + m)$ memory.

## Pitfalls
- Running a BFS per question is O(q · (n + m)): far too slow.
- a = b is always YES.
