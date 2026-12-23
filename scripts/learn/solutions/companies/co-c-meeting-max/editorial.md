## Intuition
Pick the meeting that ends first. It leaves the room free as early as possible, so whatever the best plan does after its first meeting, we can do too. Repeat with the meetings that start after it ends.

## Approach
Sort by end time. `end = −∞`, `count = 0`. For each meeting in that order: if `start ≥ end`, take it: count++, `end = its end`.

Example: (1,2) (3,4) (0,6) (5,7) (8,9) (5,9) → take (1,2), (3,4), (5,7), (8,9) → 4.

## Why it works
Exchange argument: in any best plan, swap its first meeting for the one that ends earliest. That one ends no later, so the rest of the plan still fits, and the count is unchanged. Repeating the argument on what remains gives the greedy choice at every step.

## Complexity
O(n log n) for the sort, O(n) for the pass.

## Pitfalls
- Sorting by start time or by length fails: a long meeting that starts first can block many short ones.
- "May start exactly when the previous ends" means `start ≥ end`, not `>`.
