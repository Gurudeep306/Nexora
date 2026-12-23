## Intuition
Sort the numbers. Then the loop form of subset generation (record, then add each later element in turn) produces the subsets exactly in the required dictionary order: a subset is printed before any longer subset that extends it, and among subsets with the same start, smaller next elements come first.

## Approach
Sort `a`. `go(start)`: if the current list is non-empty, print it. For i from start to n − 1: append a[i], recurse with i + 1, remove it.

## Why it works
Every subset, written in increasing order, is one path from the root (each element added after the previous one), so each appears exactly once. Dictionary order compares number by number with a prefix first: the node is printed before its children (prefix first), and children are visited in increasing order of the next number.

## Complexity
$2^n − 1$ subsets of length up to n: $O(2^n \cdot n)$ time; $O(n)$ extra space.

## Pitfalls
- Sort first: the input order is arbitrary.
- The empty subset is not printed, so the count is $2^n − 1$.
