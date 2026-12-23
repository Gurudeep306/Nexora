## Intuition
The best rectangle is as tall as its shortest bar, so ask, for each bar: how far left and right can a rectangle of exactly this height stretch? It stops at the first shorter bar on each side. A stack of rising bars finds both edges in one pass.

## Approach
Keep a stack of (start, height) with heights rising. For each bar i (plus a sentinel 0 at the end): while the top is at least as tall as h[i], pop it; its rectangle spans from its start to i − 1, area `height × (i − start)`; the new bar inherits the popped start. Push (start, h[i]).

Example: `2 1 5 6 2 3`: when 2 arrives at index 4, it pops 6 (area 6) and 5 (area 5 × 2 = 10). Answer 10.

## Why it works
A popped bar of height y has no shorter bar between its start and i − 1 (shorter bars would have popped it), the bar at i is shorter, and the bar before its start is shorter (that is where its start came from). So `y × (i − start)` is the widest rectangle of height exactly y. The largest rectangle has the height of some bar and is that bar's widest one, so it is checked.

## Complexity
Each bar is pushed and popped once: O(n) time, O(n) memory.

## Pitfalls
- Forgetting the final sentinel leaves bars on the stack unmeasured (try `1 2 3 4 5`).
- Areas reach 2·10¹⁴: 64-bit.
