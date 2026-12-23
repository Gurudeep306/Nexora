## Intuition
A chain is a set of pairs that do not touch, laid out left to right. It is interval scheduling with closed ends: pair (c, d) may follow (a, b) only if b < c.

## Approach
Sort by the second number. Take a pair when its first number is strictly greater than the second number of the last pair taken.

## Why it works
Same "stays ahead" argument as interval scheduling: the pair that ends earliest is a safe first link, because any chain's first pair could be replaced by it without blocking the second link (strict inequality is kept since its end is no later).

## Complexity
$O(n \log n)$.

## Pitfalls
- Strict `>`: (1, 2) and (2, 3) cannot be chained.
- Values can be negative; start `last` below −10⁹.
