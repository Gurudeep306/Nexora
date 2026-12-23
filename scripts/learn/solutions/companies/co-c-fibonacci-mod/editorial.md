## Intuition
Each Fibonacci number needs only the two before it. Walk forward keeping just those two, and take the remainder at every step so the numbers stay small.

## Approach
`a = 0, b = 1`. Repeat n times: `a, b = b, (a + b) mod M`. Print a.

## Why it works
Invariant: after k rounds, a = F(k) mod M and b = F(k+1) mod M. Taking the remainder of a sum is the same as summing remainders and taking the remainder, so nothing is lost.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Without the modulo, F(90) already passes 2⁶³.
- Plain recursion F(n−1) + F(n−2) is exponential.
