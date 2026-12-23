## Intuition
Whatever the cheapest sequence of edits is, look at what happens to the **last** letters. If `a[i] = b[j]`, keep it for free and solve the shorter prefixes. Otherwise the last edit that touched the end was a delete of `a[i]`, an insert of `b[j]`, or a replace of one by the other. Each choice leaves a pair of shorter prefixes.

## Approach
`D[i][0] = i` (delete everything), `D[0][j] = j` (insert everything). Then
- `a[i] = b[j]`: `D[i][j] = D[i − 1][j − 1]`;
- otherwise: `D[i][j] = 1 + min(D[i − 1][j], D[i][j − 1], D[i − 1][j − 1])` (delete, insert, replace).

Two rows suffice. horse → ros: 3.

## Why it works
Line up any edit script with the two strings: the last letter of a is either deleted, kept, or replaced, and the last letter of b is either inserted or produced from a's last letter. These are exactly the four cases, each paying its own cost plus an optimal solution of the smaller pair, so the minimum over them is optimal.

## Complexity
$O(n \cdot m)$ time, $O(m)$ memory.

## Pitfalls
- The first row and column are 0, 1, 2, …, not all 0.
- When the letters match, the diagonal alone is right: it is never worse than 1 + a neighbour.
