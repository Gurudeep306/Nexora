## Intuition
Testing every number of every question is up to 10⁵ × 10⁶ steps. Instead, mark all primes up to 10⁶ once with the sieve of Eratosthenes, then keep a running count `pi[x]` = number of primes ≤ x. A question is one subtraction.

## Approach
Sieve: start with all numbers marked prime; for each p with p² ≤ 10⁶ still marked, unmark p², p² + p, …. Build `pi`. Answer each (a, b) with `pi[b] − pi[a − 1]`.

Example: primes in [10, 20] are 11, 13, 17, 19 → pi[20] − pi[9] = 8 − 4 = 4.

## Why it works
Every composite x has a prime factor p ≤ √x, and it is crossed out when p is processed. pi[b] − pi[a−1] counts the primes in (a−1, b], that is [a, b].

## Complexity
O(N log log N) for the sieve with N = 10⁶, then O(1) per question.

## Pitfalls
- 0 and 1 are not prime: unmark them.
- `pi[a − 1]`, not `pi[a]`, or a prime a is lost.
