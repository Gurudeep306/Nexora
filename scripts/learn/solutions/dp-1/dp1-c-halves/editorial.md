## Intuition
n can be $10^{18}$, so no table of size n fits. But starting from n, the recursion only ever asks for numbers of the form ⌊n / (2^a 3^b)⌋. There are only about $\log_2 n \cdot \log_3 n / 2$ of those: around a thousand. A memo keyed by the number itself (a hash map) stores just those.

## Approach
`f(k)`: if k is in the memo, return it. Otherwise compute `f(k / 2) + f(k / 3)` (integer division), store it, and return it. `f(0) = 1`.

## Why it works
⌊⌊n/a⌋/b⌋ = ⌊n/(ab)⌋, so every value reached is n divided by some product of 2s and 3s. Each different value is computed once; every other request is a lookup. The recursion depth is at most $\log_2 n \approx 60$.

## Complexity
About $O(\log^2 n)$ states, each with O(1) work (a hash lookup).

## Pitfalls
- A bottom-up table up to n is impossible here: this is where top-down wins.
- n needs 64 bits. In JavaScript, use BigInt for n (doubles lose exactness above $2^{53}$).
- The answer for $10^{18}$ is about $2.2 \cdot 10^{14}$: 64 bits are enough.
