## Intuition
A subset of n items is n yes/no choices, which is exactly an n-bit number: bit i says whether item i + 1 is in. So counting from 1 to 2^n − 1 walks through every non-empty subset, with no recursion.

## Approach
For mask from 1 to 2^n − 1: print every i + 1 with `(mask >> i) & 1`.

## Complexity
$O(n \cdot 2^n)$.
