## Intuition
Fill the board from the left. When the left part is filled, the edge is either flat (both rows end at the same column) or has one cell sticking out. So use two states:
- `f[i]`: ways to fill the first i columns exactly (a flat edge);
- `p[i]`: ways to fill the first i columns plus one extra cell in column i + 1 (by symmetry, top or bottom count the same).

## Approach
Look at the piece that covers the last cells:
- `f[i] = f[i − 1]` (a vertical domino) `+ f[i − 2]` (two horizontal dominoes) `+ 2·p[i − 2]` (an L-piece closing a sticking-out cell, top or bottom);
- `p[i] = p[i − 1]` (a horizontal domino extends the stick-out) `+ f[i − 1]` (an L-piece makes it).

Subtracting consecutive lines collapses the two into one: `f[i] = 2·f[i − 1] + f[i − 3]`, with f[0] = 1, f[1] = 1, f[2] = 2. For n = 3: 2·2 + 1 = 5.

## Why it works
Every filling of a flat board has exactly one piece covering the top-right corner, and the cases above list every piece that can do so, each leaving a smaller flat or stick-out board. From the two lines, f[i] − f[i − 1] = f[i − 1] − f[i − 3] + 2(p[i − 2] − p[i − 3]) and p[i − 2] − p[i − 3] = f[i − 3], which gives the short form.

## Complexity
$O(n)$ time; $O(n)$ memory here, $O(1)$ with three variables.

## Pitfalls
- Dominoes alone give Fibonacci; the L-pieces are what need the extra stick-out state.
- Count both mirror images of each L-piece case (the factor 2).
