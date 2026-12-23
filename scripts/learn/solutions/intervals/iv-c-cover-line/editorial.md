## Intuition
Cover [0, L] from left to right. The part up to reach is already covered; the next clip must start at or before reach, or a gap opens. Among those clips, take the one that reaches farthest right.

## Approach
Sort clips by start. reach = 0, used = 0, i = 0. While reach < L: look at every clip with start ≤ reach (moving i forward) and take the largest end, best. If best = reach, nothing extends the cover: print −1. Otherwise set reach = best and count one clip. Print used.

For L = 10 and clips [0, 2], [4, 6], [8, 10], [1, 9], [1, 5], [5, 9]: from 0, the only clip is [0, 2]; reach 2. From 2: [1, 9] reaches 9. From 9: [8, 10] reaches 10. Three clips.

## Why it works
Any valid choice must, at each step, use a clip starting at or before the current reach to cover the point just after it. Picking the one with the farthest end covers at least as much as any other choice, so after k steps the greedy reach is at least as far as any k clips can reach. Clips skipped by i start at or before an earlier reach, so they cannot reach farther later.

## Complexity
O(n log n) for the sort; the inner loop moves i forward only, so the walk is O(n).

## Pitfalls
- If no clip starts at 0, the answer is −1.
- Clips that touch at a point leave no gap: start ≤ reach, not start < reach.
- Stop as soon as reach ≥ L; extra clips are not needed.
