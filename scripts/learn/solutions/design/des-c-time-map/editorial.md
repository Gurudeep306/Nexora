## Intuition
For each key, the `set` calls arrive in increasing time, so appending them to a list keeps that list sorted by time for free. A `get key t` then asks: "the last entry with time ≤ t", which is a binary search.

## Approach
- `store[key]` = list of `(time, value)`, appended in order.
- `get key t`: binary search for the first time `> t`; the entry just before it is the answer, or `-` if there is none.

## Why it works
Set times strictly increase overall, so each key's list is sorted. The entries with time ≤ t form a prefix of the list, and the answer is the prefix's last entry.

## Complexity
`set` $O(1)$, `get` $O(\log n)$, memory $O(n)$.

## Pitfalls
- Search for the first time **greater** than t (an upper bound) and step back one. A lower bound ("first time ≥ t") misses a set made exactly at t unless you also check for equality.
- A key never set, or only set after t, gives `-`.
