## Intuition
Do what you would on paper: add 1 to the last digit. A 9 becomes 0 and carries 1 to the left; anything else just increases and the carry stops. Only a number made entirely of 9s grows by a digit.

## Approach
Walk from the last digit leftwards, turning 9s into 0s. At the first digit that is not 9, add 1 and stop. If every digit was 9, put a 1 in front.

Example: `1299` → `1300`; `999` → `1000`.

## Why it works
Adding 1 to a trailing run of k nines and the digit d before it gives k zeros and d + 1 (with d < 9, no further carry). If there is no such d, the value is 10ᵏ − 1 and the answer is 10ᵏ.

## Complexity
O(n) in the worst case (all 9s), O(1) extra besides the output.

## Pitfalls
- Built-in integers cannot hold 10⁵ digits; work on the characters.
- Python can convert, but only after raising its 4,300-digit limit for `int` ↔ `str`; the digit loop avoids that.
- `0` → `1` and `9` → `10`.
