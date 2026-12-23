## Intuition
Fill positions 1, 2, …, n in order. At position i only a few numbers are allowed (multiples or divisors of i), so check the rule as each number is placed: a bad prefix is dropped at once instead of after all n positions.

## Approach
`go(pos)`: if `pos > n`, return 1. Otherwise, for every unused v with `v % pos == 0 or pos % v == 0`: mark v, add `go(pos + 1)`, unmark v. Return the sum.

## Why it works
Each placement keeps the condition true for every filled position, so every completed order is valid; and every valid order has only valid prefixes, so it is reached. The `used` array makes each leaf a distinct permutation.

## Complexity
Far below $n!$: for n = 14 the search visits only a few hundred thousand nodes, because large positions accept very few numbers. $O(n)$ space.

## Pitfalls
- Filling from the **last** position backwards prunes even harder (position n accepts almost only its divisors), a good trick when n grows.
