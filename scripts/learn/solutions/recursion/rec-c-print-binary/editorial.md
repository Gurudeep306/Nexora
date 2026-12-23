## Intuition
The last binary digit of n is n mod 2, and the digits before it are the binary of n / 2. To print them in the right order, print the binary of n / 2 **first**, then the last bit: the printing happens as the calls return.

## Approach
`bin(n)`: if n ≥ 2, call `bin(n / 2)`; then output n mod 2. The base case n < 2 outputs just that one digit, so 0 prints as `0`.

## Why it works
n = 2 · ⌊n/2⌋ + (n mod 2), so n’s binary is ⌊n/2⌋’s binary followed by one more bit. By induction the calls write every digit, most significant first.

## Complexity
O(log n) per number: about 60 calls for 10¹⁸.

## Pitfalls
- 10¹⁸ needs 64-bit integers (BigInt in JavaScript).
- Printing before the call reverses the digits.
