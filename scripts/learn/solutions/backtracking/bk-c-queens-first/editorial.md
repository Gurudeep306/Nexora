## Intuition
Place queens row by row, trying columns left to right, and stop at the first full board. Because smaller columns are tried first at every row, the first board found is the smallest in dictionary order.

## Approach
Keep three boolean arrays: `col[c]`, `d1[r + c]`, `d2[r − c + n − 1]`. `go(r)`: if r == n return true. For c = 0 … n − 1, if all three are free: set them, record c, and if `go(r + 1)` returns true, return true; otherwise clear them. Return false. Print the columns + 1, or −1.

## Why it works
Depth-first search with children in increasing column order visits complete boards in dictionary order of their column lists, so the first complete board is the smallest. The checks refuse exactly the attacked squares.

## Complexity
For n ≤ 20 the first board is reached after at most a few hundred thousand placements (n = 20 is the slowest here). $O(n)$ space.

## Pitfalls
- The "\" diagonal index r − c can be negative: shift it by n − 1.
- Return as soon as a board is found; continuing explores the whole tree.
