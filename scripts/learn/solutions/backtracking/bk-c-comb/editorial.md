## Intuition
A combination is a subset of exactly k numbers. Pick them in increasing order: after choosing x, the next number starts at x + 1. That alone removes reordered duplicates, and stopping at length k gives exactly the k-sized ones.

## Approach
`go(start)`: if the current list has k numbers, save it. Otherwise for x from `start` up to `n − (k − len) + 1`: append x, recurse with x + 1, pop. The upper bound leaves room for the numbers still needed.

## Why it works
Each k-set written in increasing order is one path, so each appears once, in dictionary order because smaller next numbers are tried first. The bound only removes starts that cannot be completed: if x is larger, fewer than `k − len − 1` numbers remain after it.

## Complexity
$O(\binom{n}{k} \cdot k)$ time with the bound (every node leads to an answer); $O(k)$ space.

## Pitfalls
- Without the bound the program is still correct, just slower on cases like n = 14, k = 13.
