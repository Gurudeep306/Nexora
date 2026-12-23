## Intuition
Euclid's rule: gcd(a, b) = gcd(b, a mod b), and gcd(a, 0) = a. Once the GCD is known, a · b = gcd · lcm gives the LCM.

## Approach
Loop `while b: a, b = b, a % b`. Then `lcm = a / g * b`, dividing first.

Example: gcd(12, 18) = 6; lcm = 12 / 6 · 18 = 36.

## Why it works
Any common divisor of a and b also divides a mod b = a − ⌊a/b⌋·b, and the other way round, so the pairs (a, b) and (b, a mod b) share all common divisors. The numbers shrink until one is 0.

## Complexity
O(log min(a, b)) steps.

## Pitfalls
- `a * b / g` can overflow even 64 bits in other problems; `a / g * b` stays within the answer's size (here up to 10¹⁸).
