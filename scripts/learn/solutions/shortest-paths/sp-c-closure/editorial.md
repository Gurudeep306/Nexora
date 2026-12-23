## Intuition
Floyd–Warshall does not really care about numbers. Its idea is "can a route through k improve i → j?". For reachability the question becomes "if i reaches k and k reaches j, then i reaches j". Swap min for "or" and + for "and", and the same three loops build the whole reachability table.

## Approach
Start with `r[i][i] = 1` and `r[u][v] = 1` for every arrow. For k, for i with `r[i][k] = 1`, for j: if `r[k][j] = 1`, set `r[i][j] = 1`. Print the table.

## Why it works
After step k, `r[i][j]` is 1 exactly when there is a path from i to j whose middle nodes are all among 1 … k. Allowing k adds exactly the paths that go i → … → k → … → j, which is "r[i][k] and r[k][j]".

## Complexity
$O(n^3)$, or $O(n^3 / 64)$ with bitsets. A BFS from every node, $O(n(n + m))$, also works.

## Pitfalls
- Forgetting the diagonal: every node reaches itself.
- Writing the k loop inside the others.
- Printing spaces between digits: rows are plain strings here.
