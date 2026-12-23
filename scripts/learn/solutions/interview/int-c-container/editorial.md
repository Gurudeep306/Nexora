## Intuition
Start with the widest pair: the two end walls. To do better with a narrower pair, the shorter wall must be replaced, because the water is capped by the shorter wall and the width only shrinks. So always give up the shorter end.

## Approach
`i = 0`, `j = n − 1`. Record `min(h[i], h[j]) × (j − i)`, then move the shorter side inward (either on a tie). Stop when they meet.

Example: `1 8 6 2 5 4 8 3 7`: walls 8 (index 1) and 7 (index 8) hold 7 × 7 = 49.

## Why it works
Suppose h[i] ≤ h[j]. Any pair (i, k) with i < k < j is narrower than (i, j) and still capped by h[i], so it holds no more than the pair just recorded. Wall i therefore has no better partner left, and dropping it loses nothing. Each step drops one wall safely, so the best pair is recorded before either of its walls is dropped.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- 10⁹ × 2·10⁵ overflows 32 bits: 64-bit product.
- Moving the taller wall can skip the answer.
