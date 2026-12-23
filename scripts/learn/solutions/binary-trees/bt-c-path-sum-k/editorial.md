## Intuition
This is "subarray sum equals k" on every root-to-node path. Let `run(x)` be the sum from the root down to x. A downward path from u to x sums to `run(x) − run(parent of u)`. So at x, count the ancestors-or-root-prefixes whose running sum is `run(x) − k`. A hash map of running sums **on the current path** answers that in O(1).

## Approach
Keep `seen[s]` = how many prefixes of the current root-to-x path have sum s, starting with `seen[0] = 1` (the empty prefix).
`walk(x, run)`:
1. `run += val[x]`; `count += seen[run − k]`.
2. `seen[run]++`, recurse into the children, then `seen[run]--` (undo when leaving x).

## Why it works
When x is visited, the map holds exactly the prefix sums of the path from the root to x's parent (plus the empty prefix): every insert is undone when its node's subtree is finished. Each matching prefix ends just above a unique start node u, giving exactly one path u → x with sum k.

## Complexity
O(n) expected time with a hash map, O(h) memory for the map and the stack. The count can reach about n·h, so use 64 bits.

## Pitfalls
- Forgetting the undo: sums from a finished branch would match paths that do not exist.
- Forgetting `seen[0] = 1`: paths starting at the root are missed.
- Sums reach 10¹⁴: 64-bit keys.
