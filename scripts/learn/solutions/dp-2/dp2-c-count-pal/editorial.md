## Intuition
A palindrome is its ends plus a smaller palindrome in the middle. So every palindrome grows outwards from a centre, one matching pair of letters at a time, and stops growing at the first mismatch. Count, for every centre, how far it grows.

## Approach
There are 2n − 1 centres: each letter (odd lengths) and each gap between two letters (even lengths). From a centre, set `l` and `r`, and while `s[l] = s[r]`, count one palindrome and move `l` left and `r` right.

"abaab": centres give a, b, aba, a, aa, a, baab, b: 8.

The table version is the same idea: `P[i][j] = (s[i] = s[j]) and P[i + 1][j − 1]`, filled by length, then count the T cells.

## Why it works
Each palindromic substring has exactly one centre, and expanding from that centre reaches it, because all the shorter palindromes around the same centre are inside it. Expansion stops at the first mismatch, after which no longer piece around that centre can be a palindrome.

## Complexity
$O(n^2)$ time in the worst case ("aaaa…"), $O(1)$ memory. The table uses $O(n^2)$ memory.

## Pitfalls
- Don't forget the even centres (between letters): "aa" has none of odd length 2.
- The count can reach n(n + 1)/2 ≈ 4.5 million, which still fits in 32 bits here.
