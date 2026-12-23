## Intuition
Each division by 10 removes one digit, so count divisions until the number is 0. The sign is not a digit, and 0 itself has one digit.

## Approach
Take the absolute value. If it is 0, the answer is 1. Otherwise count how many times you can divide by 10 before reaching 0.

## Why it works
A positive number with $d$ digits satisfies $10^{d-1} \le n < 10^d$; dividing by 10 lowers $d$ by exactly one, and the one-digit numbers become 0 after one more division.

## Complexity
$O(d)$, at most 19 steps.

## Pitfalls
- The loop gives 0 for n = 0; the answer must be 1.
- $-10^{18}$: taking the absolute value is safe in 64 bits (the limit is about $9.2\cdot10^{18}$).
