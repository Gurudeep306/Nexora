## Intuition
Count how many times each value appears. For d > 0, every copy of x pairs with every copy of x + d. For d = 0, the pairs are inside each group of equal values: c·(c−1)/2 of them.

## Approach
Build `cnt[value]`. If d = 0, sum `c(c−1)/2` over the groups. Otherwise sum `cnt[x] · cnt[x + d]` over the distinct x.

Without a hash map (C): sort, then walk the groups of equal values with a second pointer that finds the group of value x + d; both pointers only move forward.

Example: `1 5 3 4 2`, d = 2 → (1,3), (3,5), (2,4) → 3.

## Why it works
Each unordered pair {x, x + d} with d > 0 is counted once, from its smaller value. For d = 0, each pair of equal values is counted once inside its group.

## Complexity
O(n) expected with hashing, O(n log n) with sorting.

## Pitfalls
- d = 0 counted with the d > 0 formula gives c² and counts each element with itself.
- The count reaches about 2·10¹⁰: use 64-bit.
