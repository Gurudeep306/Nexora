## Intuition
n ≤ 20 is the clue: 2²⁰ ≈ 10⁶ groups, few enough to try them all. Each player is either in or out, so a group is a choice per player: **backtracking**, or a loop over bitmasks.

## Approach
Recurse over players with the running sum: at player i, either skip them or add their score, and at the end count the group if the sum is k. Subtract 1 at the end when k = 0, because the empty group (everyone skipped) has sum 0 but does not count.

Example: `1 2 3 4`, k = 5: {1, 4} and {2, 3}, so 2.

## Why it works
The recursion makes one in/out decision per player, so every one of the 2ⁿ groups is reached exactly once, and each is counted exactly when its sum is k. The only group the statement excludes is the empty one, which has sum 0.

## Complexity
O(2ⁿ) time (each leaf costs O(1) because the sum is carried along), O(n) memory for the recursion. A bitmask loop that re-adds each group costs O(n · 2ⁿ) ≈ 2·10⁷, also fine.

## Pitfalls
- Different players with equal scores make different groups: never remove duplicates.
- Sums reach 2·10⁷ in size; 32-bit is enough here, but carry sums as 64-bit out of habit.
