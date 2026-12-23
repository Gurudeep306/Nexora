## Intuition
Three pointers, one per array. If the three current values are equal, it is a common value. Otherwise the smallest of them cannot be in all three arrays any more (the others have already passed it), so advance that pointer.

## Approach
i = j = k = 0. While all three are in range:
- A[i] = B[j] = C[k]: record it once, then move each pointer past every copy of it.
- otherwise: advance the pointer (or pointers) holding the smallest value.

For A = 1 5 10 20 40, B = 6 7 20 80, C = 3 4 15 20 30: the only common value is 20.

## Why it works
If x = min(A[i], B[j], C[k]) is not equal to all three, some array's current value is bigger than x, and every later value there is bigger still, so x cannot be common. Dropping it loses nothing. Each step moves at least one pointer, and output values come in increasing order.

## Complexity
O(n + m + p) time, O(1) extra memory besides the output.

## Pitfalls
- Skip all copies after a match, or a repeated common value is printed twice.
- When k = 0, print only the 0 line.
