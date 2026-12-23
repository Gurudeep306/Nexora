## Intuition
If n = p · q with both factors above √n, their product would exceed n. So a composite n always has a divisor at most √n, and checking up to √n ≈ 10⁶ is enough.

## Approach
n < 2 is not prime. 2 is prime; other even numbers are not. Then try odd d = 3, 5, … while d·d ≤ n; any divisor means NO.

## Why it works
The argument above: the smaller factor of any factorisation is at most √n, so if none is found, n is prime.

## Complexity
O(√n) = 5·10⁵ odd divisors at most.

## Pitfalls
- 1 is not prime.
- `d*d` overflows 32 bits near 10¹²: use 64-bit, or compare `d <= n / d`.
