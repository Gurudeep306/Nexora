## Intuition
At position i you can read one digit (if it is not 0) or two digits (if they form 10 to 26), and then the rest of the string is the same problem from i + 1 or i + 2. So ways(i) = [s[i] ≠ 0] · ways(i + 1) + [10 ≤ s[i..i+1] ≤ 26] · ways(i + 2), with ways(n) = 1. Only n + 1 different positions exist, so memoise.

## Approach
Recursive `ways(i)` with a memo array, taking the mod after each addition.

## Why it works
Every decoding starts with a one-letter or a two-letter code, never both, so the two cases add up without double counting. A 0 can only appear as the second digit of 10 or 20, which the rules handle (a leading 0 gives 0 ways).

## Complexity
Time and space $O(n)$; the recursion is up to n = 2000 deep.

## Pitfalls
- “06” is not 6: a two-digit code must be 10…26.
- Without the memo, a string of 2000 ones takes about 1.618²⁰⁰⁰ calls.
