## Intuition
Process the numbers left to right; for each x, count the earlier y with x XOR y < K, then insert x. A binary trie with a count per node answers "how many stored y have x XOR y < K" in one walk down the bits of K.

## Approach
At bit b (from the top), let xb and kb be the bits of x and K, and follow the path on which x XOR y equals K's bits so far:
- If kb = 1: every y in the child for xb makes this XOR bit 0 < 1, so all of them are smaller than K: add that child's count. Then continue into the child for 1 − xb (XOR bit 1, still equal to K).
- If kb = 0: the XOR bit must be 0 to stay equal, so continue into the child for xb.
- Stop when the child is missing. Reaching the bottom means x XOR y = K, which is not smaller, so add nothing.

For `3 10 5 25 2 8` and K = 10, the pairs with XOR below 10 are (3, 10), (3, 5), (3, 2), (10, 2), (10, 8) and (5, 2): the answer is 6. Every pair with 25 has bit 4 set, so it is at least 16.

## Why it works
x XOR y < K exactly when, at the first bit where x XOR y and K differ, K has 1 and the XOR has 0. The walk follows the y whose XOR so far equals K's prefix, and at each 1-bit of K collects the whole branch that differs there with a 0. Every smaller y is counted once, at its first differing bit.

## Complexity
O(n · 30) time, at most 30n + 1 nodes. The answer can reach n(n − 1)/2 ≈ 5·10⁹: use 64-bit integers.

## Pitfalls
- Query before inserting x, so i < j and x is not paired with itself.
- Pairs with XOR exactly K are not counted.
