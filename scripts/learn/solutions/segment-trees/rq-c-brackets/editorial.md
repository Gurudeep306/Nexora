## Intuition
Inside one piece, match brackets greedily: every ")" closes the nearest unmatched "(" before it. What is left over is some unmatched ")" followed by some unmatched "(". When two pieces are joined, the left piece's unmatched "(" can close the right piece's unmatched ")", min(open, close) more pairs. So a node stores (pairs, open, close) and merges in O(1).

## Approach
1. Leaf "(": (0, 1, 0). Leaf ")": (0, 0, 1).
2. merge(L, R): m = min(L.open, R.close); pairs = L.pairs + R.pairs + m; open = L.open + R.open − m; close = L.close + R.close − m.
3. Build a segment tree (no updates). For each query, merge the covering nodes in order and print 2 · pairs.

In the sample `())(())(())(`, the query 1 12 has 5 pairs: answer 10.

## Why it works
Greedy matching is optimal for the longest correct subsequence: any unmatched "(" left of an unmatched ")" could be paired, so a maximum matching leaves only ")…)(…(" unmatched. Joining two pieces can only create pairs between the left's open and the right's close, and min(open, close) of them is the most possible. The merge is associative with identity (0, 0, 0).

## Complexity
O(n) build and O(log n) per query.

## Pitfalls
- Keep the order when merging: a ")" on the left can never close a "(" on the right.
- The answer is the length, 2 × pairs.
- |s| reaches 10⁶: read it as one string and use an iterative tree in slow languages.
