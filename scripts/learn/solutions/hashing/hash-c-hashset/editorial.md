## Intuition
A set must answer "is x here?" without scanning everything. Send each value to a bucket by a hash, and keep a short list (chain) per bucket. Every operation then touches only one short chain.

## Approach
Choose m = 2¹⁷ buckets (about the number of operations, so chains stay around length 1). Bucket of x: `x % m`.

- `add x`: walk the chain of x's bucket; if x is not there, append it.
- `remove x`: walk the chain; if x is there, swap it with the last element and pop (order inside a chain does not matter).
- `contains x`: walk the chain and report.

## Why it works
A value only ever lives in bucket h(x), and h(x) never changes because m is fixed, so looking in that one bucket is enough. Removing by swap-with-last keeps every other value in the same bucket.

## Complexity
With q ≤ 2·10⁵ and m = 2¹⁷, the load factor stays below 2, so each operation walks O(1) values on average: O(q) total. Memory O(m + q).

## Pitfalls
- `add` must check for an existing copy; otherwise a later `remove` leaves a duplicate behind and `contains` answers wrongly.
- With adversarial values (all multiples of m) every chain operation becomes O(n); a random multiplier in the hash, or a larger prime m, avoids it.
