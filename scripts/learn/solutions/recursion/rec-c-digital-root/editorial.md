## Intuition
`root(n) = n < 10 ? n : root(digitSum(n))` is a tail call: the answer of the inner call is the answer. The first digit sum is the only big step; after it the number has at most 6 digits (9 · 10⁵ < 10⁶), and a couple more sums finish it.

## Approach
Add the digits of the input string. Then, while the value has two or more digits, replace it by its digit sum. Print it.

## Why it works
Each step is exactly the definition. A tail call needs no frame after it, so the loop is the same computation.

## Complexity
$O(L)$ for the first sum of the L-digit string, then $O(1)$.

## Pitfalls
- The number has 10⁵ digits: read it as a string, never as an integer.
- A shortcut exists (1 + (n − 1) mod 9 for n > 0), but the loop is what this lesson practises.
