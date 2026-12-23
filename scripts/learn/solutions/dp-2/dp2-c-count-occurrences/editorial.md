## Intuition
Let `ways[j]` be the number of ways to read the first j letters of t inside the part of s seen so far. When a new letter c of s arrives, every position j of t with `t[j] = c` gains the ways that had already read `t[1..j − 1]`: this c can finish them.

## Approach
`ways[0] = 1`, the rest 0. For each letter c of s, for j from |t| **down** to 1: if `t[j] = c`, `ways[j] += ways[j − 1]` (mod M). Print `ways[|t|]`.

babgbag, bag: the answer is 5.

## Why it works
This is the 2D table `W[i][j] = W[i − 1][j] + (s[i] = t[j] ? W[i − 1][j − 1] : 0)`: either the i-th letter of s is not used, or it is used as the j-th letter of t. Going j downward reads `ways[j − 1]` before it is updated in this round, so each letter of s is used at most once per reading.

## Complexity
$O(|s| \cdot |t|)$ time, $O(|t|)$ memory.

## Pitfalls
- Going j upward lets one letter of s fill two positions of t (it would count "aa" inside "a").
- Take the remainder at every addition: the counts grow like binomial coefficients.
