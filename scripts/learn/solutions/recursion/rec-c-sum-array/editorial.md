## Intuition
The sum of a[i…n−1] is a[i] plus the sum of a[i+1…n−1]: the same question on a shorter suffix. The shortest suffix, the empty one, has sum 0. That is the whole recursion.

## Approach
`sum(i) = i == n ? 0 : a[i] + sum(i + 1)`, and print `sum(0)`.

## Why it works
Trust `sum(i + 1)` to be right; then `a[i] + sum(i + 1)` is right. The base case makes the chain of trust start somewhere.

## Complexity
Time $O(n)$, stack depth $n$ (at most 1000).

## Pitfalls
- The total can reach 10¹², past 32 bits.
- Pass the index, not a copy of the shorter array: copying makes it $O(n^2)$.
