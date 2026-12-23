## Intuition
A heap gives the max quickly, but a correction changes an old price, and a heap cannot find and change an entry inside it. **Lazy deletion**: never remove the old entry. Push the new `(price, time)` as well, and when a heap's top is asked for, check it against the true price of its time; if they differ, the top is stale, so pop it and look again.

## Approach
- `price[t]`: the current price at time t; `latest`: the largest time seen.
- `update t x`: set `price[t] = x`, update `latest`, push `(x, t)` into a max-heap and a min-heap.
- `current`: `price[latest]`.
- `max`: while the max-heap's top `(x, t)` has `price[t] ≠ x`, pop it. Print the top's x. `min` is the same with the min-heap.

## Why it works
Every current price has a heap entry (it was pushed when set). Stale entries are exactly those whose price no longer matches, and they are thrown away before they can be printed. So the first valid top is the true max (or min).

## Complexity
Each entry is pushed once and popped at most once: $O(\log q)$ amortised per operation, $O(q)$ memory.

## Pitfalls
- Check staleness by comparing with `price[t]`, not by time alone: the same time can be corrected back to an old value, and then the old entry is valid again (harmless).
- `current` is the price at the **latest time**, not the last update received.
