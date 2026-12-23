## Intuition
Walk both sorted arrays like a merge. The smaller value cannot appear in the other array at or after its pointer, so it can be skipped. Equal values are a match.

## Approach
i = j = 0. While both are in range: if A[i] < B[j], i += 1; if A[i] > B[j], j += 1; if equal, record the value once, then move i and j past every copy of it.

For A = 1 2 4 5 8 and B = 2 3 5 7 8: matches 2, 5, 8, so print 3 then 2 5 8.

## Why it works
If A[i] < B[j], every remaining value in B is ≥ B[j] > A[i], so A[i] has no partner left. On a match, skipping all copies on both sides makes each value recorded once, and the output comes out increasing because both arrays are read in order.

## Complexity
O(n + m) time, O(1) extra memory besides the output.

## Pitfalls
- Without skipping repeats, 1 1 and 1 1 would print 1 twice.
- When k = 0, print only the 0 line.
