## Intuition
Fix the middle point i. Then j and k must be at the same distance from i, so group the other points by their distance to i. A group of c points gives c · (c − 1) ordered pairs (j, k).

## Approach
For each i:
1. Count `d[(x − xᵢ)² + (y − yᵢ)²]` over all other points (squared distances are exact integers).
2. Add c · (c − 1) for every count c.

For (0,0), (1,0), (2,0): around (1,0) both others are at distance 1 → 2 · 1 = 2; the end points have no equal distances. Answer 2.

## Why it works
A triple (i, j, k) counts once, for its own i, inside the group of j's distance, and j ≠ k ordered gives c(c − 1) choices.

## Complexity
O(n²) expected time, O(n) memory per point.

## Pitfalls
- Use squared distances; `sqrt` brings floating-point errors and is not needed.
- Coordinates up to 10⁴ give squared distances up to 8·10⁸: fits in 32-bit, but the total count needs 64 bits.
