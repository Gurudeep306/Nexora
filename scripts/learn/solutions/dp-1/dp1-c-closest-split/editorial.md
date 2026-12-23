## Intuition
If one group sums to s, the other sums to total − s, and the difference is |total − 2s|. So find every reachable subset sum s, and take the one closest to total / 2.

## Approach
Run subset sum over all totals 0 … total (`can[s] |= can[s − x]`, s downward). Then the answer is the minimum of |total − 2s| over reachable s. It is enough to look at s ≤ total / 2, from the middle down.

1 6 11 5: total 23; 11 and 12 are reachable; difference 1.

## Why it works
Every split corresponds to the subset sum of one group, and every reachable sum gives a split (that subset and the rest). Subset sum finds all reachable sums exactly, so the minimum over them is the best split.

## Complexity
$O(n \cdot \text{total})$ time, up to 200 · 200 000 = $4 \cdot 10^7$ simple steps; $O(\text{total})$ memory.

## Pitfalls
- The empty group is allowed (s = 0 is always reachable).
- Greedy (put each number in the lighter group) is not optimal: 3 3 2 2 2 splits evenly only by DP.
