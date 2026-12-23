## Intuition
A choice in increasing order starts with some number x and continues with a choice of k − 1 numbers above x. Trying x in increasing order gives dictionary order.

## Approach
`go(start, cur)`: if `cur` has k numbers, print them. Otherwise for x from start to n: append x, `go(x + 1, cur)`, remove x. Stop the loop early when fewer numbers remain than are still needed (n − x + 1 < k − |cur|).

## Why it works
Each k-subset, written in increasing order, is one path. The early stop only skips branches that cannot reach k numbers.

## Complexity
C(n, k) lines of k numbers: $O(k \cdot C(n, k))$; at most 6435 lines for n = 15. Without the early stop the dead branches cost extra but stay small here.

## Pitfalls
- Start the next level at x + 1, not at start + 1, or numbers repeat.
