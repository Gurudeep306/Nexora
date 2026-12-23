## Intuition
Each position is a decision with two options. Choosing 0 before 1 at every level makes the search visit the strings in dictionary order automatically.

## Approach
Keep one buffer `path`. `go(len)`: if `len == n`, print the buffer. Otherwise set `path[len] = '0'`, recurse, then set it to `'1'` and recurse. Writing over the same slot is the un-choose step.

## Why it works
The search tree has one level per position and two children per node, left = 0 and right = 1. A depth-first walk that visits the left child first lists the leaves left to right, and the leaf order is exactly dictionary order, because two strings first differ at the deepest common ancestor, where 0 goes left.

## Complexity
$O(2^n \cdot n)$ time to print $2^n$ strings of length $n$; $O(n)$ extra space.

## Pitfalls
- Build the whole output in one buffer: 4096 separate prints are slow in some languages.
