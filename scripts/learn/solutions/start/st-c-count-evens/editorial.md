## Intuition
A number is even when dividing by 2 leaves no remainder. Count how many pass that test.

## Approach
`count = 0`; for each value, if `x % 2 == 0`, add 1. `3 8 6 1 4 7 10` → 8, 6, 4, 10 → 4.

## Why it works
Each value is tested once and counted at most once, so `count` ends as the number of even values.

## Complexity
$O(n)$ time, $O(1)$ space.

## Pitfalls
- Test even with `== 0`, which works for negative numbers in every language. Testing odd with `% 2 == 1` fails for negatives in C, C++, Java and JavaScript, where `-3 % 2` is `-1`.
- 0 is even.
