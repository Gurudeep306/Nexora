## Intuition
The shape of a heap of n entries is fixed, so only the values differ. The root must hold 1, the smallest. The remaining n − 1 values split between the two subtrees: any choice of which L values go left works, as long as each side is itself arranged as a heap. That gives a recursion:

f(n) = C(n − 1, L) · f(L) · f(R), where L and R are the sizes of the root's subtrees.

## Approach
1. Precompute factorials and inverse factorials modulo p = 10⁹ + 7 up to the largest n.
2. Size of the left subtree: let h = ⌊log₂ n⌋ (full rows above the last), last = n − (2ʰ − 1) nodes on the last row, half = 2ʰ⁻¹. Then L = (half − 1) + min(last, half), R = n − 1 − L.
3. f(0) = f(1) = 1; compute f(n) recursively with a memo.

For n = 5: L = 3, R = 1, f(3) = C(2, 1) = 2, so f(5) = C(4, 3)·2·1 = 8.

## Why it works
In a min-heap of distinct values the root is the minimum. Given the set of values that go to the left subtree, the left and right subtrees can be arranged independently, and every combination is a different valid heap. Each set of size L is possible because the heap rule never compares the two subtrees. So the count multiplies.

## Complexity
O(N) to precompute factorials up to N = max n. Each query recurses into at most two distinct sizes per level (one of them a perfect tree), so it costs O(log² n) with the memo, or O(log n) memo entries per level.

## Pitfalls
- The last row fills from the left, so the left subtree gets up to half of it before the right gets any.
- Divide by factorials with modular inverses (Fermat: x⁻¹ = x^(p−2)).
- Recursion depth is only about log n, so it is safe.
