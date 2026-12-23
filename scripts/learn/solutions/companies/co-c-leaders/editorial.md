## Intuition
"Greater than everything to its right" is a question about the right side, so walk from the right. Keep the largest value seen so far: a value is a leader exactly when it beats that maximum.

## Approach
`best` = none. From i = n−1 down to 0: if `a[i] > best`, it is a leader; record it and set `best = a[i]`. Reverse the recorded list to print in original order.

Example: `16 17 4 3 5 2` → from the right 2, 5, 17 → print `17 5 2`.

## Why it works
When we reach i, `best` is the maximum of everything to the right of i. So `a[i] > best` is exactly the leader test.

## Complexity
O(n) time, O(n) memory for the answer. The two-loop check is O(n²).

## Pitfalls
- "Strictly greater": in `3 3 3` only the last 3 is a leader. Using ≥ prints all three.
- Values can be negative: start best at "none", not 0.
