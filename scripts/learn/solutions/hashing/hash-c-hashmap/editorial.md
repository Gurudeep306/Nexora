## Intuition
A hash map is a hash set whose entries carry a value. Each bucket holds a chain of (key, value) pairs; every operation hashes the key and works only on that chain.

## Approach
Buckets: m = 2¹⁷, bucket of k is `k % m`.

- `put k v`: walk the chain; if k is there, overwrite its value, otherwise append (k, v).
- `get k`: walk the chain; print the value or −1.
- `remove k`: walk the chain; if found, swap with the last pair and pop.

Library maps (`unordered_map`, `HashMap`, `dict`, `Map`) do exactly this internally and are fine to use; writing it once yourself is the interview version.

## Why it works
A key is only ever stored in bucket h(k), and m never changes, so one bucket holds everything needed to answer about k. Overwriting on `put` guarantees one entry per key.

## Complexity
O(1) average per operation (load factor below 2), O(q) total; memory O(m + q).

## Pitfalls
- `put` on an existing key must overwrite, not add a second entry (a later `remove` would leave the old value visible).
- Values can be 0, so "0 means absent" does not work; print −1 only when the key is missing.
