## Intuition
Grow from every centre, as for the longest palindrome. Each successful step outward is one more palindrome with that centre, so count the steps.

## Approach
For each of the 2n − 1 centres (`(c, c)` and `(c, c+1)`): while the ends match, add 1 to the count and expand.

Example `aaa`: centre 0 finds `a`; the gap after it finds `aa`; centre 1 finds `a` and `aaa`; the next gap finds `aa`; centre 2 finds `a`. Total 6.

## Why it works
Every palindromic substring has exactly one centre, and it is found exactly once, at the step where the expansion from that centre reaches its length.

## Complexity
Time $O(n^2)$ worst case, space $O(1)$. The count can reach about $n^2/2$ (4.5 million for n = 3000), which still fits a 32-bit int.

## Pitfalls
- Counting distinct palindromes is a different, harder problem; here equal substrings at different places all count.
