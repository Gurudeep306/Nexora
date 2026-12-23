## Intuition
In any triangulation, the side from corner i to corner j (of the sub-polygon i, i + 1, …, j) belongs to exactly one triangle, whose third corner is some k between them. That triangle splits the sub-polygon into the polygons i…k and k…j, which are triangulated independently.

## Approach
`D[i][j] = 0` when j − i < 2 (no area). Otherwise
`D[i][j] = min over k in (i, j) of D[i][k] + D[k][j] + a[i] · a[k] · a[j]`.
Fill by gap j − i; print `D[0][n − 1]`.

1 3 1 4 1: 13.

## Why it works
The side i–j is an edge of the sub-polygon, so it lies in exactly one triangle i, k, j. The remaining diagonals sit entirely on one side of that triangle, so the two smaller polygons are solved separately and each should be optimal.

## Complexity
$O(n^3)$ time, $O(n^2)$ memory.

## Pitfalls
- The polygon i…j uses the corners in between only; the outer side i–j is fixed.
- Costs reach about $10^8$; 64-bit numbers keep it safe.
