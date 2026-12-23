## Intuition
A hash map is an array of buckets. A hash function turns a key into a bucket number; the key and its value live in that bucket. Two keys can land in the same bucket (a collision), so each bucket holds a short list of (key, value) pairs: this is **chaining**.

## Approach
- `B` buckets (a prime like 100003 spreads keys well); `h(k) = k mod B`.
- `put k v`: scan bucket `h(k)`; if k is there, overwrite v, else append (k, v).
- `get k`: scan bucket `h(k)`; print v or −1.
- `remove k`: scan bucket `h(k)`; delete the pair (swap it with the last pair of the bucket and shrink).

## Why it works
A key is always stored in bucket `h(k)` and nowhere else, so looking only there finds it if it exists. With about as many buckets as keys, each bucket holds O(1) pairs on average.

## Complexity
$O(1)$ expected per operation (if the hash spreads keys evenly), $O(B + q)$ memory. A bad hash, or keys chosen to collide, makes buckets long and operations $O(q)$.

## Pitfalls
- `put` of an existing key must update, not add a second pair.
- Removing from the middle of a bucket: swap with the last pair, then shrink.
- Real hash maps grow (rehash into twice as many buckets) when the load gets high; with a fixed B, pick it from the input size.
