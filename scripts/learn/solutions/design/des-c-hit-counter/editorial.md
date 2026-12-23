## Intuition
Only hits from the last 300 seconds matter, and times only grow. So keep hits in a queue: new hits join at the back, and before answering, drop hits from the front that are too old. Each hit joins once and leaves once.

## Approach
- `hit t`: push t.
- `count t`: while the front is `≤ t − 300`, pop it. Print the queue's size.

## Why it works
The queue is sorted by time because times never decrease. A hit at time `≤ t − 300` is outside the window now and for every later query (later t are larger), so dropping it is safe forever. What remains is exactly the hits in `(t − 300, t]`.

## Complexity
$O(1)$ amortised per operation, $O(\text{hits in a window})$ memory. With very many hits per second, store `(time, count)` pairs instead, or 300 buckets indexed by `t mod 300`.

## Pitfalls
- The window is half-open: a hit at exactly `t − 300` is out; one at `t − 299` is in.
- Several hits can share a time.
