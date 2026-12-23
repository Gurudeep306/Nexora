## Intuition
Each trailing zero is a factor 10 = 2 · 5. n! has far more factors of 2 than of 5, so count the 5s. Multiples of 5 give one each, multiples of 25 one more, of 125 one more, and so on.

## Approach
`z = 0`; while n > 0: `n /= 5`, `z += n`. Print z.

Example: 25! → ⌊25/5⌋ + ⌊25/25⌋ = 5 + 1 = 6.

## Why it works
The number of factors of 5 in n! is Σ ⌊n / 5ᵏ⌋ (Legendre's formula): ⌊n/5⌋ counts the multiples of 5, ⌊n/25⌋ adds the second 5 of multiples of 25, and so on. Repeatedly dividing n by 5 produces exactly these terms.

## Complexity
O(log₅ n), about 26 steps for 10¹⁸.

## Pitfalls
- Computing n! is impossible here (and overflows long before n = 21).
- Counting only ⌊n/5⌋ misses the extra 5s of 25, 125, ….
