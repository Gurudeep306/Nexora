## Intuition
A wallet belongs to a whole group, so store it at the group's representative: the root of its union-find tree. Merging groups adds their wallets; earning money adds to the root's wallet; asking reads it.

## Approach
`money[r]` is meaningful only for a root r. For `1 a b`, find roots ra and rb; if different, hang the smaller tree under the bigger root and add the hung root's money to the new root. For `3 a x`, add x to `money[find(a)]`. For `2 a`, print `money[find(a)]`.

## Why it works
Every person's money is counted in exactly one root's wallet: their own at the start, and a merge moves the whole hung wallet into the new root and never uses the old one again. So each root holds the sum over its group.

## Complexity
$O((n + q)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Totals reach about 4·10¹⁴: use 64-bit integers.
- Adding the money twice when a and b are already in the same group.
- Adding earnings to `money[a]` instead of the root's wallet.
