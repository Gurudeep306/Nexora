## Intuition
An interval contains x when it has started (s ≤ x) and has not ended (e ≥ x). Count the started ones and subtract the ones already over. Which start goes with which end no longer matters, so starts and ends can be sorted apart.

## Approach
Sort all starts into S and all ends into E. For a query x: a = the number of starts ≤ x (upper bound in S), b = the number of ends < x (lower bound in E). Print a − b.

For [1, 4], [2, 8], [3, 5], [6, 9], [9, 12], [10, 11] and x = 5: starts ≤ 5 are 1, 2, 3, so a = 3; ends < 5 are just 4, so b = 1. Two intervals contain 5.

## Why it works
Every interval with e < x also has s ≤ e < x, so the intervals counted in b are all among those counted in a. Removing them from a leaves exactly the intervals with s ≤ x ≤ e.

## Complexity
O(n log n) to sort, O(log n) per query: O((n + q) log n).

## Pitfalls
- Starts use "≤ x" (upper bound) and ends use "< x" (lower bound), because both ends are included.
- Checking every interval per query is 4·10¹⁰ steps in the worst case.
