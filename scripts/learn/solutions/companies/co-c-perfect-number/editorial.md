## Intuition
Divisors come in pairs d and n/d, one of them at most √n. Walk d up to √n and add both members of each pair; that is 10⁶ steps for n = 10¹², not 10¹².

## Approach
For n < 2 answer NO. Start the sum at 1 (every n > 1 has divisor 1, and n itself is excluded). For d from 2 while d·d ≤ n: if d divides n, add d and n/d (only once when they are equal). Compare the sum with n.

Example: 28: pairs (2, 14), (4, 7) → 1 + 2 + 14 + 4 + 7 = 28 → YES.

## Why it works
Each proper divisor other than 1 is either ≤ √n (found as d) or > √n (found as n/d for the matching d), so each is added exactly once.

## Complexity
O(√n).

## Pitfalls
- Adding √n twice for perfect squares.
- n = 1: its only divisor is itself, so the proper sum is 0 → NO.
