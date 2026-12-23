## Intuition
An adjacency matrix is an n × n table. Cell (u, v) answers "is there an edge between u and v?" in one look. For an undirected graph the table is symmetric: the edge `u v` sets both (u, v) and (v, u).

## Approach
Make an n × n table of zeros. For each edge, set `M[u][v] = M[v][u] = 1`. Print each row as a string of digits.

## Why it works
A cell is 1 exactly when some edge joined its row and column nodes, and every edge sets both of its mirrored cells. The diagonal stays 0 because there are no self-loops.

## Complexity
$O(n^2 + m)$ time and $O(n^2)$ memory: 90,000 cells for n = 300. That is fine here, and it is exactly why matrices are only used for small or dense graphs. For n = 10^5 the same table would need 10^10 cells.

## Pitfalls
- Setting only `M[u][v]`: the table stops being symmetric and v no longer sees u.
- 1-indexed labels: row u of the output is `M[u-1]` if you store 0-indexed.
- Printing spaces between digits: the format asks for one string per row.
