## Intuition
Taking turns between k lists is a round-robin, and round-robin is a queue. Put one iterator per non-empty list in a queue. Each step takes the iterator at the front, reads one element, and sends it to the back if it has more.

## Approach
- Queue of `(list, position)` for every non-empty list.
- While the queue is not empty: pop `(i, j)`, output `lists[i][j]`, and push `(i, j + 1)` if that position exists.

## Why it works
After one pass over the queue every live list has given one element, in list order, so the output goes round by round. A list that runs out leaves the queue and is skipped from then on without any checks.

## Complexity
$O(N + k)$ for N elements in total, $O(k)$ queue memory.

## Pitfalls
- Empty lists never enter the queue.
- A loop "for each round, for each list" costs $O(k \cdot \max\text{len})$ when one list is long and the rest are short; the queue avoids it.
