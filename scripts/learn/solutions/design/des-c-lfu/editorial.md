## Intuition
Group keys by use count. Each group is a small LRU list: keys with the same count, least recently used at the front. Evicting means: go to the group with the smallest count, take its front key. Keep `minf`, the smallest count present, so we never search for it.

## Approach
- `val[k]`, `freq[k]`, and `buckets[f]` = keys with count f in order of last use.
- Touch k (a get or an update): remove k from `buckets[f]`, add it to the back of `buckets[f + 1]`. If `buckets[f]` became empty and `f == minf`, then `minf = f + 1`.
- `put` of a new key: if full, pop the front of `buckets[minf]`. Insert the key with count 1 and set `minf = 1`.

## Why it works
A touched key moves from count f to f + 1, so the smallest count can only grow by one, and only when the old bucket empties. A new key always has count 1, the smallest possible. So `minf` is always right, and the front of its bucket is the least recently used key among the least frequent ones.

## Complexity
$O(1)$ per operation (hash maps plus linked lists), $O(\text{cap})$ memory.

## Pitfalls
- Evict **before** inserting the new key, and then set `minf = 1`.
- An update of an existing key is a use: its count goes up.
- Ties are broken by recency inside a bucket, so each bucket must keep order.
