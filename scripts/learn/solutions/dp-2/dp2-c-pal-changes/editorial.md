## Intuition
Two layers. First, how many changes does one piece `s[i..j]` need to become a palindrome? Pair its letters from the outside in and count the pairs that differ. Second, with the cost of every piece known, cut the string into exactly k pieces: the last piece starts somewhere, and the rest is the same problem with k − 1 pieces.

## Approach
1. `cost[i][j] = cost[i + 1][j − 1] + (s[i] ≠ s[j])`, filled by length (0 for length ≤ 1).
2. `best[p][j]`: first j letters in exactly p pieces. `best[0][0] = 0`, others infinite.
   `best[p][j] = min over i in [p − 1, j) of best[p − 1][i] + cost[i][j − 1]`.
3. Print `best[k][n]`.

"aabbc", k = 3: aa | bb | c needs 0.

## Why it works
A palindrome needs each mirrored pair equal, and each differing pair can be fixed by one change and no fewer: so `cost` is exact. The cutting part is partition DP: the last piece s[i..j − 1] plus an optimal cutting of the prefix into p − 1 pieces covers every cutting.

## Complexity
$O(n^2)$ for the costs and $O(k \cdot n^2)$ for the cutting: about $10^6$ steps.

## Pitfalls
- "Exactly k pieces": each piece must be non-empty, so start i at p − 1.
- Changing a letter fixes one pair; don't count both letters of a pair.
