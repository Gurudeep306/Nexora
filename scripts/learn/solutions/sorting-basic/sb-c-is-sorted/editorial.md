## Intuition
An array is in non-decreasing order exactly when every value is at most the next one. Order between far-apart values follows from the neighbours by chaining.

## Approach
For i = 1 … n − 1, if a[i − 1] > a[i] print NO and stop. If the loop finishes, print YES.

For 2 4 4 7 9 8 11 the pair (9, 8) fails, so NO.

## Why it works
If every neighbour pair satisfies a[i − 1] ≤ a[i], then for any i < j the chain a[i] ≤ a[i + 1] ≤ … ≤ a[j] holds. If one neighbour pair fails, the array is clearly not sorted.

## Complexity
O(n) time, O(1) extra memory; there is no need to sort.

## Pitfalls
- Use ≤, not <: equal neighbours are allowed.
- A single value is sorted.
