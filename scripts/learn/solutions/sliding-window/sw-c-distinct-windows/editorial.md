## Intuition
The number of different values is not a sum, but it can still be updated in O(1): keep a count per value inside the window. A value entering adds one to its count; a value leaving takes one away, and when a count reaches 0 that value is gone from the window.

## Approach
Count the first k values in a hash map; its size is the first answer. For each r = k … n − 1: cnt[a[r]] += 1; cnt[a[r − k]] −= 1, deleting the key at 0; print the map's size.

For 1 2 1 3 4 2 3 with k = 4: windows 1 2 1 3 → 3, 2 1 3 4 → 4, 1 3 4 2 → 4, 3 4 2 3 → 3.

## Why it works
Invariant: the map holds exactly the values of the current window with their counts, and no key with count 0. So its size is the number of distinct values. Each slide changes two counts and keeps the invariant.

## Complexity
O(n) expected time with a hash map, O(k) memory.

## Pitfalls
- Without deleting zero counts, the map size counts values that already left.
- Values reach 10⁹: a plain array cannot be indexed by them. Use a hash map, or compress values by sorting first.
