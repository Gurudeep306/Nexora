## Intuition
The state is (cell, blasts left). That could be 100 · 100 · 10⁴ states, far too many. But two visits to the same cell are easy to compare: BFS reaches cells in order of steps, so a later visit has at least as many steps. It is only worth anything if it arrives with **more** blasts left than every earlier visit. So keep, per cell, the most blasts left seen so far, and drop any arrival that doesn't beat it.

## Approach
`best[cell]` = most blasts left on arrival so far (-1 at first). Start BFS with (0, 0, k) and `best = k` there. From each state, try the four neighbours; the new count is `left − 1` for a rock, `left` otherwise. Keep it only if it is ≥ 0 and greater than `best[neighbour]`. The first time the bottom-right cell is popped, print its steps; if the queue empties, print -1.

## Why it works
If a state (cell, b) is reached after s steps and another (cell, b′) with b′ ≤ b after s′ ≥ s steps, anything the second can do the first can do at least as well: the same moves with at least as many blasts, finishing no later. So dropping dominated states loses no answer, and BFS still finds the fewest steps. Each cell is accepted at most k + 1 times, once for each strictly better count.

## Complexity
$O(r \cdot c \cdot \min(k, r + c))$ in the worst case; in practice close to $O(r \cdot c)$. If k ≥ r + c − 2, the answer is simply r + c − 2.

## Pitfalls
- A visited array over cells only: an early visit that wasted blasts would block a better later one.
- A full (cell, blasts) visited table: up to 10⁸ entries.
- Spending a blast when entering a free cell.
