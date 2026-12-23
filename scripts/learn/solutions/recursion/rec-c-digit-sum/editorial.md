## Intuition
The digits of n are its last digit, n mod 10, plus the digits of n / 10. So the digit sum of n is (n mod 10) + digitSum(n / 10), and the digit sum of 0 is 0.

## Approach
`ds(n) = n == 0 ? 0 : n % 10 + ds(n / 10)`. Call it for every number.

## Complexity
O(log₁₀ n) per number: at most 19 calls.

## Pitfalls
- Numbers reach 10¹⁸: read them as 64-bit integers (BigInt in JavaScript, or work on the decimal string).
