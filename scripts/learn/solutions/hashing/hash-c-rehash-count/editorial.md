## Intuition
You cannot simulate 10¹² inserts, but you do not need to: only the moments when the table doubles matter, and there are at most about 40 of them. For the current capacity c, find the **first size** that breaks the rule size/c ≤ a/b.

## Approach
With capacity c, the rule breaks at the smallest size s with s · b > c · a, which is s = ⌊c·a/b⌋ + 1.

Repeat:
1. s = ⌊c·a/b⌋ + 1.
2. If s > n, the inserts end before the next doubling: stop.
3. Otherwise one doubling happens when the size reaches s: count it, add s to the moves, set c = 2c. (The `while` in the statement can double several times at the same size; the loop handles it, because the next s may still be ≤ the current size.)

Sample 1 (c = 2, a/b = 3/4, n = 9): s = 2 → c = 4; s = 4 → c = 8; s = 7 → c = 16; s = 13 > 9: stop. 3 doublings, capacity 16, moves 2 + 4 + 7 = 13.

## Why it works
Between doublings the capacity is fixed, so the first violation is the smallest integer s with s·b > c·a. Since s grows with c, the loop visits doublings in order and stops at the first one beyond n. If after doubling the new threshold is still ≤ the current size, the next iteration doubles again at that same size, exactly like the `while`.

## Complexity
Each step doubles c, and c never exceeds about 2·n·b/a + 2c₀, so O(log n) steps.

## Pitfalls
- c·a can reach about 2·10¹⁴·100 = 2·10¹⁶: it needs 64-bit integers (and is exact in JavaScript only below 2⁵³ ≈ 9·10¹⁵, so use BigInt there).
- Do not simulate insert by insert: n is up to 10¹².
