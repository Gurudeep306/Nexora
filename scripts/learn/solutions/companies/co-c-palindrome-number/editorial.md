## Intuition
A palindrome is equal to its own reverse. Reverse the number with the digit loop and compare.

## Approach
Keep the original n, build `rev` with `rev = rev*10 + m%10`, `m /= 10`, and print YES when `rev == n`.

Example: 12321 reversed is 12321 → YES; 4730 reversed is 374 → NO.

## Why it works
Reading the digits back to front gives rev; the number reads the same both ways exactly when the two are equal. A number ending in 0 (other than 0) cannot be a palindrome, and the reverse correctly drops that zero, so they differ.

## Complexity
O(log n).

## Pitfalls
- Overwriting n during the loop and then comparing rev with the changed n: work on a copy.
