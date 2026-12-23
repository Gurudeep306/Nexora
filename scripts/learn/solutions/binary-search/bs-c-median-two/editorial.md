## Intuition
Cut A after i values and B after j values so that the left side holds half of all values: i + j = ⌊(n + m + 1) / 2⌋. The cut is right when every left value is at most every right value, which only needs the two edges checked: A[i − 1] ≤ B[j] and B[j − 1] ≤ A[i]. If A's left edge is too big, take fewer from A; if B's is too big, take more. That is a binary search on i.

## Approach
Make A the shorter list. Search i in [0, len(A)]; j = half − i. Missing edges count as −∞ (left) or +∞ (right). If A[i − 1] > B[j], hi = i − 1; else if B[j − 1] > A[i], lo = i + 1; else the cut is right. Then with an odd total the median is max(A[i − 1], B[j − 1]); with an even total it is that plus min(A[i], B[j]), divided by 2. Work with twice the median to stay in integers, and print it with ".5" when it is odd.

For A = 1 2 and B = 3 4: half = 2, i = 1 gives B's left edge 3 > A's right edge 2, so i = 2, j = 0: left 1 2, right 3 4, median 2.5.

## Why it works
For the right cut, the left side holds the ⌈total / 2⌉ smallest values, so the median sits at the boundary. If A[i − 1] > B[j], any cut with at least i values from A also fails, so the answer is left of i; the other case is symmetric. So the search keeps the right cut in range and always finds it. Searching the shorter list keeps j inside [0, len(B)].

## Complexity
O(log min(n, m)) after reading, O(1) extra memory.

## Pitfalls
- Sums of two values reach 2·10⁹: use 64-bit integers.
- Negative halves print as −1.5, not −2.5 or −1.-5: build the text from |2·median|.
- Merging is O(n + m): correct here, but the interview asks for the logarithmic cut.
