## Intuition
The h-index is at most n, because you need h papers. So a paper with more than n citations is as good as one with exactly n. That caps every value at n, and counting sort with n + 1 counters takes over.

## Approach
Count cnt[min(c, n)] for every paper. Walk h from n down to 0, keeping `atLeast` = the number of papers with at least h citations (add cnt[h] at each step). The first h with atLeast ≥ h is the answer.

For 3 0 6 1 5 (n = 5): at h = 5, 1 paper; h = 4, 2 papers; h = 3, 3 papers ≥ 3. Answer 3.

## Why it works
"At least h papers with at least h citations" gets easier as h falls, so the condition holds for every h up to the answer and fails above it. Walking down finds the largest h where it holds. Capping at n does not change any count for h ≤ n.

## Complexity
O(n) time and memory. Sorting the citations in decreasing order and finding the last i with c[i] ≥ i + 1 also works in O(n log n).

## Pitfalls
- Citations up to 10⁹ cannot index an array: cap them at n.
- h = 0 is a valid answer when every paper has 0 citations.
