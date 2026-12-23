## Intuition
"How many e's in s[l..r]" is a range sum over a 0/1 array that marks the e's. Build one prefix-count array per letter and every query is one subtraction.

## Approach
C[c][i] = number of letter c in s[0..i − 1], for all 26 letters. A query (l, r, c) answers C[c][r + 1] − C[c][l].

For "education" and the query (0, 3, e): C[e][4] − C[e][0] = 1 − 0 = 1.

## Why it works
For each letter the array C[c] is the ordinary prefix sum of "is this position c?", and a range count is the difference of two prefix counts.

## Complexity
O(26 · n + q) time and O(26 · n) memory. (Storing only C[c] for the letter that changes, and copying the rest, is the same cost; a per-letter list of positions with binary search uses O(n) memory instead.)

## Pitfalls
- Queries for a letter that never appears must print 0: keep all 26 arrays, not just letters in s.
- Read the letter as a token, not a number.
