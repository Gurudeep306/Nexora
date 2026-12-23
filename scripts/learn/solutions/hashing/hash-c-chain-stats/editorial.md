## Intuition
Simulate the chained set directly: each bucket keeps the distinct keys that hash to it. The longest chain is the biggest bucket; empty buckets are those with nothing in them.

## Approach
1. For each key, compute b = k mod m and add k to bucket b's set of keys (duplicates are ignored, as in a hash set).
2. The answer is the largest bucket size and the number of buckets of size 0.

An equivalent, lighter way: sort the keys, remove duplicates, then count k mod m for each distinct key.

## Why it works
Inserting into a hash set places each **distinct** key exactly once, in bucket k mod m. So a bucket's chain length equals the number of distinct keys with that remainder.

## Complexity
O(n log n) with sorting (or O(n) expected with a set), plus O(m) to scan the buckets.

## Pitfalls
- Duplicate keys do not lengthen a chain. In the first sample, the second 8 is ignored.
- m can be larger than n: many buckets are empty, and they must all be counted.
