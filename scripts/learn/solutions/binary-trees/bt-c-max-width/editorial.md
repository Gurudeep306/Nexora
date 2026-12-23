## Intuition
Give every node its slot number, as in an array heap: root 0, children of slot i at 2i and 2i + 1. A level's width is then just `last slot − first slot + 1`. The only trouble is size: slots double every level, so on a deep tree they overflow any integer.

## Approach
Run the level-by-level BFS, storing `(node, slot)` pairs. At the start of each level:
1. Width = `slot of last − slot of first + 1`; keep the maximum.
2. **Renumber**: subtract the first slot from every slot on this level, so the level starts at 0.
3. Children get `2·slot` and `2·slot + 1` from the renumbered slots.

## Why it works
Subtracting the same number from all slots of one level keeps their differences, so widths do not change. After renumbering, a level's slots are below its width, and the children's slots are below twice that width, which the statement keeps under 2⁶² — so 64-bit arithmetic is exact. (JavaScript numbers are exact only to 2⁵³, so the JS solution uses BigInt.)

## Complexity
O(n) time, O(width) memory.

## Pitfalls
- No renumbering: a 1000-level chain needs slot numbers near 2¹⁰⁰⁰.
- Counting only real nodes: the empty slots between the ends count too.
