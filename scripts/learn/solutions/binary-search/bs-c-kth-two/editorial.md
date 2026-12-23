## Intuition
The median cut generalises: to find the k-th smallest of two sorted lists, take i values from A and k − i from B so that both left edges are at most both right edges. Then the k values on the left are the k smallest, and the k-th is the larger left edge.

## Approach
Make A the shorter list (length a; B has length b). For each k, search i in [max(0, k − b), min(k, a)] so that j = k − i is a valid count for B. With missing edges as ±∞: if A[i − 1] > B[j], hi = i − 1; if B[j − 1] > A[i], lo = i + 1; otherwise print max(A[i − 1], B[j − 1]).

For A = 2 3 6 7 9 and B = 1 4 8 10 with k = 5: i = 3, j = 2 gives left 2 3 6 and 1 4, right 7 9 and 8 10; the 5th smallest is max(6, 4) = 6.

## Why it works
A right cut puts exactly the k smallest values on the left, so the k-th smallest is the largest of them. If A's left edge is bigger than B's right edge, A gives too many and every larger i fails too; the other case is symmetric. The search range keeps j between 0 and b, and a right cut always exists in it.

## Complexity
O(log min(n, m)) per query, O(n + m) memory.

## Pitfalls
- Limit i to [max(0, k − b), min(k, a)]; otherwise j falls outside B.
- Merging per query is O(n + m) each: too slow for 2·10⁵ queries.
