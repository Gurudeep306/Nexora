## Intuition
Do not walk the permutation tree: count it. Below the first position, each choice of first number leads to $(n-1)!$ orders. So the first number is decided by which block of $(n-1)!$ the k-th order falls in, and the same idea repeats for each next position.

## Approach
Keep the unused numbers in a sorted list and use $k − 1$ (counting from 0). For position i (with m numbers left): `q = k / (m − 1)!`, `k = k mod (m − 1)!`; output the q-th unused number and remove it.

## Why it works
In dictionary order, orders are grouped by their first number, smallest first, and each group has exactly $(m − 1)!$ members. Skipping q whole groups lands on the right first number with the remainder as the rank inside the group. Induction on the positions finishes the proof. This is the factorial number system.

## Complexity
$O(n^2)$ for removing from a list (n ≤ 20); no search at all.

## Pitfalls
- 20! ≈ $2.4 \cdot 10^{18}$ fits in a signed 64-bit integer, but not in a double: JavaScript needs `BigInt`.
- Subtract 1 from k first.
