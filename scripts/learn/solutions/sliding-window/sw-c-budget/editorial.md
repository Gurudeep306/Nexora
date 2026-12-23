## Intuition
Each position has a fixed cost |x[i] − y[i]|, never negative. So the question is the longest stretch of the cost array with sum ≤ B: a grow-and-shrink window.

## Approach
l = 0, cost = 0. For each r: cost += |x[r] − y[r]|; while cost > B, remove position l; best = max(best, r − l + 1).

For x = abcd, y = bcdf, B = 3: costs 1 1 1 2. The first three positions cost 3, so the answer is 3.

## Why it works
Costs are non-negative, so the rule "sum ≤ B" is monotone: a stretch inside a valid stretch is valid. For each r the loop finds the smallest l with cost ≤ B, giving the longest valid stretch ending at r.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- B = 0 still allows positions where the letters already match (cost 0).
- Read both strings without trailing spaces or line breaks.
