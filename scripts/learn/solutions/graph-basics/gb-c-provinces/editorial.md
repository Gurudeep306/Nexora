## Intuition
Same question as counting components, only the graph arrives as an adjacency matrix. The traversal is unchanged; the only difference is how you list u's neighbours: scan row u for 1s.

## Approach
For each city s not yet seen, add one province and run DFS from s. To expand city u, loop v = 0 … n − 1 and push every unseen v with `row[u][v] == '1'`.

## Why it works
Each DFS marks exactly one province (component), as in the list version. The diagonal 1s (a city joined to itself) are harmless, because u is already marked when its row is scanned.

## Complexity
$O(n^2)$: every row is scanned once, when its city is expanded. For n = 400 that is 160,000 cell checks. With a matrix you cannot do better than reading it, which is itself $n^2$.

## Pitfalls
- Converting to a list first: fine, but it is the same $O(n^2)$ work plus extra memory.
- Treating the diagonal as an edge that needs a special case: the seen check already handles it.
