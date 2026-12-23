## Intuition
Split each version at the dots and compare the parts as numbers, left to right. The first part that differs decides. A version that runs out of parts is padded with zeros.

## Approach
Walk both strings with two pointers. Each round, read the next part of each as an integer (0 if that version has ended), skipping the dot after it. If the numbers differ, answer −1 or 1. If both strings are finished, answer 0.

## Why it works
Reading digits with `value × 10 + d` ignores leading zeros (`001` is 1), and treating missing parts as 0 makes `1` equal `1.0.0`, as the statement requires.

## Complexity
Time $O(n + m)$, space $O(1)$.

## Pitfalls
- Comparing the parts as strings says `10 < 9`.
- Parts have up to 9 digits: they fit a 32-bit int, but use 64-bit to be safe.
