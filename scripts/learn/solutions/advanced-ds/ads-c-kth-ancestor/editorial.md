## Intuition
Walking up one boss at a time costs up to n steps per question, and with n and q both near 3·10⁴ that is about 10⁹ steps on a long chain. But k is a sum of powers of two: 13 = 8 + 4 + 1. If we knew, for every person, who is 1, 2, 4, 8, … levels above, then any k would take one jump per 1-bit of k.

## Approach
1. Read the parents. Let the head point to itself, so jumps past the top stay at person 1 instead of leaving the tree.
2. `depth[v] = depth[p_v] + 1`. Because p<sub>v</sub> &lt; v, one pass from 2 to n fills it.
3. Build the table: `up[0][v] = p_v`, and `up[b][v] = up[b−1][ up[b−1][v] ]`: 2ᵇ levels are two jumps of 2ᵇ⁻¹. Rows are needed while 2ᵇ ≤ n.
4. For a question (v, k): if k > depth[v], print −1. Otherwise go through the bits of k from the lowest; for each 1-bit b, set `v = up[b][v]`.

Example from the sample: the chain 6 → 5 → 3 → 1. For (6, 2), k = 10₂, so one jump with row 1: `up[1][6] = up[0][5] = 3`.

## Why it works
After handling bits 0 … b of k, v has moved up exactly the value of those bits, because each jump with row b moves exactly 2ᵇ levels (as long as it stays inside the tree, which the depth check guarantees). The jumps can be taken in any order: moving up is just adding levels.

## Complexity
Building the table is O(n log n) time and memory; each question is O(log n). In total O((n + q) log n).

## Pitfalls
- Without the depth check, a jump past the root silently returns the root (or garbage if the root does not point to itself).
- The table needs ⌊log₂ n⌋ + 1 rows; one row too few gives wrong answers only on deep chains.
- Zero levels above v is v itself.
