## Intuition
x¹⁰⁰ is (x⁵⁰)², so one recursive call plus one squaring replaces fifty multiplications. Halving the exponent at every call reaches 0 in about log₂ n steps.

## Approach
`pw(x, n)`: if n = 0 return 1. Let h = pw(x, n / 2) (integer division). Return h·h mod p when n is even, and h·h·x mod p when n is odd.

## Why it works
For even n, xⁿ = (x^(n/2))². For odd n, xⁿ = (x^((n−1)/2))² · x, and (n−1)/2 is n / 2 rounded down. The single recursive call is the key: calling `pw(x, n/2)` twice would make the tree grow back to n leaves.

## Complexity
$O(\log n)$ multiplications per query: about 60 for n = 10¹⁸.

## Pitfalls
- Reduce x mod p first, and multiply in 64 bits: two numbers below 10⁹ + 7 give a product near 10¹⁸. In JavaScript use BigInt.
- 0⁰ = 1 by the statement, which the base case gives.
