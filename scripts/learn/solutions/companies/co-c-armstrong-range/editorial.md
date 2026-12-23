## Intuition
b is at most 10⁶, so checking every number in the range with the digit loop is about 10⁶ × 7 steps: fast enough. No cleverness is needed; the work is getting the check right and printing −1 when nothing is found.

## Approach
For x from a to b, compute its digit count k and the sum of its digits to the power k; collect x when they match. Print the list, or −1 if it is empty.

## Why it works
Every candidate in the range is tested with the exact definition, so the list is complete and correct.

## Complexity
O((b − a + 1) · k) with k ≤ 7 digits.

## Pitfalls
- 1 to 9 are all Armstrong numbers (one digit, power 1).
- Forgetting the −1 case.
