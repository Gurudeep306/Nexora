## Intuition
Because each question is only known after the previous answer, we cannot sort the questions (no Mo, no offline sweep). We need a structure that answers "how many of a[l..r] are below x" on its own, fast. Prefix counting trees do it: the tree of a[0..r] minus the tree of a[0..l−1] counts the values of a[l..r], and a persistent segment tree keeps every prefix tree.

## Approach
1. Compress values to 0 … m − 1. Version i + 1 is version i plus a[i] (O(log m) new nodes).
2. Decode l, r, X with the previous answer. Let x = the number of distinct values smaller than X (a lower bound in the sorted values). We need the count of compressed positions 0 … x − 1.
3. Walk A = root[l − 1] and B = root[r] down together towards x:
   - if x ≤ mid, every position below x is in the left half: go left;
   - otherwise the whole left half is below x: add `cnt[lc[B]] − cnt[lc[A]]` and go right.
4. At the leaf, add its count if its position is below x.

Sample: the first question is (1, 6, 5), so the values below 5 among 5 1 3 8 2 7 are 1, 3 and 2: answer 3. The next line 1 7 7 decodes with last = 3 to (2, 4, 4): 1 and 3 are below 4, answer 2.

## Why it works
As in every persistent counting tree, the same node in two versions covers the same values, so subtracting counts restricts to a[l..r]. The walk adds exactly the left halves that lie wholly below x, plus the final leaf if it is below x, which covers positions 0 … x − 1 once each.

## Complexity
O(n log n) to build, O(log n) per question (plus O(log n) for the lower bound).

## Pitfalls
- Decode with the previous answer **before** using l and r.
- X may be larger than every value (then x = m and the answer is r − l + 1) or smaller than every value (x = 0, answer 0); the walk handles both.
