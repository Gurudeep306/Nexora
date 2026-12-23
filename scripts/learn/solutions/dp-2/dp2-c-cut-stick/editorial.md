## Intuition
Sort the cut points and add the two ends: 0 = p<sub>0</sub> < p<sub>1</sub> < … < p<sub>m+1</sub> = L. A piece of the stick is always between two of these points. For the piece from p<sub>i</sub> to p<sub>j</sub>, the **first** cut made inside it costs its full length, then the two halves are separate problems.

## Approach
`C[i][j]` = cheapest way to make every cut strictly between points i and j; 0 when j = i + 1.
`C[i][j] = (p[j] − p[i]) + min over k in (i, j) of C[i][k] + C[k][j]`.
Fill by gap j − i; print `C[0][m + 1]`.

L = 7, cuts 1 3 4 5: 16 (cut at 3 first, then 5, then 1, then 4: 7 + 4 + 3 + 2).

## Why it works
Whatever the order, some cut k is made first in the piece (i, j), and it costs the piece's length. After it, cuts on the left only ever touch the left piece and cuts on the right only the right piece, so the two sides are independent and each should be done optimally.

## Complexity
$O(m^3)$ time, $O(m^2)$ memory, independent of L.

## Pitfalls
- Sort the cut points first.
- A table over stick positions 0…L would be far too big; index by cut points.
