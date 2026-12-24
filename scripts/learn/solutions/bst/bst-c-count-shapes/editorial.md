## Intuition
Choose the root first. If key r is the root, the keys 1 … r − 1 must form its left subtree and r + 1 … n its right subtree, and the two sides can be shaped independently. So the count for n keys is a sum over roots of (shapes of the left part) × (shapes of the right part), and only the sizes matter.

## Approach
Let C[m] be the number of BSTs on m keys. C[0] = 1 (the empty tree).
For m = 1 … n: `C[m] = Σ C[r − 1] · C[m − r]` over r = 1 … m, all modulo 10⁹ + 7.

C[1] = 1, C[2] = 2, C[3] = 5, C[4] = 14: these are the Catalan numbers.

## Why it works
Different roots give different trees, and for a fixed root every pair (left shape, right shape) gives a distinct tree; each BST arises exactly once this way. The keys themselves only fix the order, so the count depends on the size alone.

## Complexity
O(n²) time, O(n) memory. (The closed form C[n] = binom(2n, n) / (n + 1) works too, with modular inverses.)

## Pitfalls
- Reduce modulo after every product: C[r − 1] · C[m − r] can reach 10¹⁸, so use 64-bit integers.
- C[0] = 1, not 0, or every count becomes 0.
