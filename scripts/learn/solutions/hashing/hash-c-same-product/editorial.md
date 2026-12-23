## Intuition
a · b = c · d with four different elements means two **different pairs** with the same product. Since the values are distinct, two different pairs with an equal product can never share an element (x · y = x · z forces y = z). So we only need to count pairs of pairs per product.

## Approach
1. For every pair i < j, add 1 to `cnt[a[i] · a[j]]` (about n²/2 = 500 000 pairs).
2. A product made by c pairs gives c(c − 1)/2 ways to choose two of them, and each choice gives 8 ordered tuples: (a, b) can be swapped, (c, d) can be swapped, and the two pairs can be swapped: 2 · 2 · 2.

For 2 3 4 6: products 6, 8, 12, 12, 18, 24 → product 12 has 2 pairs → 8 · 1 = 8.

## Why it works
Every valid tuple comes from exactly one product and one unordered choice of two of its pairs, and each such choice yields exactly 8 tuples, all with four different elements by the argument above.

## Complexity
O(n²) expected time and memory.

## Pitfalls
- Forgetting the factor 8 (or using 4).
- Products reach 10⁸, fine in 32 bits, but the final count can reach about 8 · C(500 000, 2): use 64 bits.
