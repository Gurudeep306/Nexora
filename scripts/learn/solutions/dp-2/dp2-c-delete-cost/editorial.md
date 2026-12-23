## Intuition
After the deletions, both strings become the same string w, which is a common subsequence. We pay for everything that is **not** in w, in both strings. So the cost is (weight of a) + (weight of b) − 2 · (weight of w), and we want the common subsequence with the largest total weight.

## Approach
Weighted LCS: `W[i][j] = W[i − 1][j − 1] + weight(a[i])` on a match, else `max(W[i − 1][j], W[i][j − 1])`. Print `weight(a) + weight(b) − 2 · W[n][m]`, where weight(x) = x − 'a' + 1.

sea and eat weigh 25 and 26. The heaviest common subsequence "ea" weighs 6, so the cost is 51 − 12 = 39: delete s (19) and t (20).

## Why it works
Every way of deleting to equal strings leaves a common subsequence w and costs exactly the formula above, and every common subsequence can be left that way. So minimising the cost is maximising weight(w), which the table does with the same match / drop argument as plain LCS (a match adds its weight instead of 1).

## Complexity
$O(n \cdot m)$ time, $O(m)$ memory.

## Pitfalls
- The longest common subsequence is not always the heaviest: "zz" can beat "abc".
- Count the kept string twice (once in each string).
