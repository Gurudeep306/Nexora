## Intuition
However the product is bracketed, one multiplication happens **last**. It joins the product of M<sub>i</sub>…M<sub>k</sub> with the product of M<sub>k+1</sub>…M<sub>j</sub>, two smaller chains that do not affect each other. Try every k and keep the cheapest.

## Approach
`C[i][i] = 0`. For lengths 2 … n, for every chain i…j:
`C[i][j] = min over k in [i, j) of C[i][k] + C[k + 1][j] + d[i − 1] · d[k] · d[j]`.
Print `C[1][n]`.

40 20 30 10 30: the best is ((M1 M2) M3) M4 = 26000.

## Why it works
The last multiplication splits the chain at some k; the two sides are then computed independently, and each should be computed as cheaply as possible (otherwise swap in its cheaper bracketing). The left side is a d[i − 1] × d[k] matrix and the right one a d[k] × d[j] matrix, which fixes the cost of the final product.

## Complexity
$O(n^3)$ time, $O(n^2)$ memory.

## Pitfalls
- Fill by length; looping i upward and j upward reads `C[k + 1][j]` before it is ready.
- Use 64-bit numbers: costs reach about $2 \cdot 10^8$ here and much more with bigger sizes.
