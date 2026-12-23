## Intuition
Taking t copies of an item (0 ≤ t ≤ c) moves the weight from x − t·w to x. So weight x only talks to weights with the **same remainder** modulo w. Along one remainder class, x = r + q·w, the update is `new[q] = max over q − c ≤ q' ≤ q of old[q'] + (q − q')·v`. Rewrite it as `q·v + max(old[q'] − q'·v)`: a maximum of a fixed key over a sliding window of length c + 1. That is a monotonic deque again.

## Approach
`dp[x]` = best worth with total weight at most x (start all 0). For each item (w, v, c), copy `old = dp`, then for each remainder r < w:
- Walk x = r, r + w, r + 2w, … with q = 0, 1, 2, ….
- Key `old[x] − q·v`; pop back entries with key ≤ it; push (q, key).
- Drop front entries with q' < q − c.
- `dp[x] = front key + q·v`.

Answer: `dp[W]`.

## Why it works
For a fixed remainder class, the new value at q is the best old value at one of the c + 1 positions q − c … q plus the worth of the copies needed to get there; subtracting `q'·v` makes each candidate's key independent of q, so the classic sliding-window maximum applies. Every weight belongs to exactly one class, so each item costs $O(W)$.

## Complexity
$O(n \cdot W)$ time and $O(W)$ memory: 10⁶ steps. Splitting copies into powers of two would be $O(n W \log c)$; trying every t is $O(n W c)$ = 10¹⁰.

## Pitfalls
- Read from the copy `old`, not from `dp` while it is being written, or an item is used more than c times.
- The window has c + 1 positions (0 to c copies).
- If w > W, the only class members are single weights: the loop handles it as long as r runs up to `min(w, W + 1)`.
