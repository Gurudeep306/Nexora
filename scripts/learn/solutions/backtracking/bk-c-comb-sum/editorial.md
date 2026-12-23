## Intuition
Pick candidates in non-decreasing order, so each multiset is built once. Reuse is allowed, so after choosing candidate i the next pick may again be i (recurse with i, not i + 1). With the candidates sorted, the loop can stop as soon as one is bigger than what is left.

## Approach
Sort. `go(start, left)`: if `left == 0`, save the list. For i from start: if `c[i] > left`, break; append c[i], recurse with `(i, left − c[i])`, pop. Print the count and the lists, or 0.

## Why it works
Every multiset, written in non-decreasing order, is exactly one path: each step picks an index at least the previous one. The break is safe because all later candidates are even bigger. Smaller candidates are tried first, so lines come out in dictionary order.

## Complexity
Proportional to the number of nodes, each a prefix of some multiset with sum ≤ T. Tiny for T ≤ 40.

## Pitfalls
- Recursing with `i + 1` forbids reuse: that is the "each number once" problem.
- Print only `0` when there is no answer.
