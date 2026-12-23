## Intuition
The best rectangle has the height of some bar `i`, and stretches left and right until a lower bar stops it. So for every bar we need its nearest lower bar on each side. A stack of bars with increasing heights gives both at once: when a bar is popped, the bar that pops it is its right wall, and the bar under it is its left wall.

## Approach
Walk the bars, plus a height-0 bar at the end to flush the stack. While the top is at least as high as the current bar, pop it: its rectangle spans from just after the new top to just before the current index. Record `height × width`. Then push the current index.

## Why it works
The stack keeps indices with increasing heights. When bar `j` is popped by `i`, `a[i] ≤ a[j]` and every bar between them was higher (they were popped earlier), so `i` is where `j`'s rectangle must stop on the right. The bar below `j` on the stack is the nearest one to its left that is lower, so that is the left wall. Every bar is popped once, so every candidate rectangle is measured.

## Complexity
$O(n)$ time, $O(n)$ memory.

## Pitfalls
- Forgetting the final 0 bar: bars still on the stack are never measured.
- Width: after popping, use `i − newTop − 1`, or `i` if the stack is empty.
- Area overflow: $10^9 \times 2\cdot10^5$ needs 64 bits.
