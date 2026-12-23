## Intuition
Each connected group has exactly two valid colourings: the BFS one and its mirror image. Groups do not affect each other at all. So for every group, count how many students land on each side, and send the bigger side to team 1. The total of those maxima is the answer.

## Approach
For each uncoloured student, BFS-colour its group with 1 and 2 while counting `a` (colour 1) and `b` (colour 2). A clash means print -1. Otherwise add `max(a, b)` to the answer.

## Why it works
Inside a group the split is forced up to a swap, so the only freedom is the swap: team 1 gets either a or b students from that group. No rival pair crosses two groups, so each group's choice is independent of the others, and choosing the larger side in every group maximises the sum. This is a tiny example of a pattern that returns in dynamic programming: when parts are independent, optimise each part on its own.

## Complexity
$O(n + m)$.

## Pitfalls
- Reporting the size of colour 1 overall: that ignores the freedom to flip each group.
- Flipping the whole graph at once: that only gives max(total₁, total₂), which can be much smaller (sample: 4, not 3).
- An isolated student is a group with sides (1, 0) and always joins team 1.
