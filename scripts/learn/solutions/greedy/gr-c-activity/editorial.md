## Intuition
Whatever talk you hold first, the one that **ends earliest** leaves the hall free soonest, so it can never be a worse first choice. Then repeat on the talks that start after it ends.

## Approach
Sort by end time. Keep `last`, the end of the last talk taken. Take a talk when `start ≥ last` (half-open: touching is fine).

## Why it works
"Greedy stays ahead": if greedy picks g₁, g₂, … and an optimal plan picks o₁, o₂, … in time order, then end(gᵣ) ≤ end(oᵣ) for every r, by induction (oᵣ₊₁ starts after oᵣ ends, hence after gᵣ ends, so it was available to greedy, which took the earliest end). If the optimal plan had more talks, its next talk would also have been available to greedy, a contradiction.

## Complexity
$O(n \log n)$.

## Pitfalls
- Half-open intervals: use `≥`, not `>`.
- Sort by **end**. Sorting by start or by length gives wrong answers (see the lesson's table).
