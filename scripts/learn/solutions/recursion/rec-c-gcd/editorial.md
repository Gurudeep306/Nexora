## Intuition
Any common divisor of a and b also divides a mod b = a − q·b, and the other way round, so gcd(a, b) = gcd(b, a mod b). The second number shrinks every call; when it reaches 0, gcd(a, 0) = a.

## Approach
`gcd(a, b) = b == 0 ? a : gcd(b, a % b)`.

## Why it works
Each call keeps the answer the same and makes b smaller, so the base case is reached. The remainder at least halves every two calls, so there are O(log) calls.

## Complexity
O(log min(a, b)) per pair: under 100 calls for 10¹⁸.

## Pitfalls
- Use 64-bit integers (BigInt in JavaScript).
- gcd(0, b) = b works without a special case: the first call swaps them.
