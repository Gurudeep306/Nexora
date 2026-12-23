## Intuition
Think of BFS by levels without a queue. With j jumps you can reach every position up to some `end`. Scanning the positions inside that level, the farthest any of them can jump, `far`, is where j + 1 jumps can reach. When the scan reaches `end`, take a jump: the new level ends at far.

## Approach
`jumps = 0`, `end = 0`, `far = 0`. For i = 0..n−2: `far = max(far, i + a[i])`; if `i == end`: if `far ≤ i`, stuck → −1; else jumps++, `end = far`; if `end ≥ n − 1`, stop. If n = 1 the answer is 0.

Example: `2 3 1 1 4` → level 1 ends at 2, level 2 reaches 4 → 2 jumps.

## Why it works
Positions reachable in exactly j jumps form a contiguous block (you can always jump shorter), and the block for j + 1 ends at the farthest jump from the block for j. So the levels are the BFS layers.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- A 0 inside the range is fine as long as some earlier position jumps past it; only `far ≤ i` at a level's end means stuck.
- The greedy "always jump as far as possible from where you stand" is wrong: `2 3 1 1 4` from 0 would jump to 2, then 3, then 4 (3 jumps).
