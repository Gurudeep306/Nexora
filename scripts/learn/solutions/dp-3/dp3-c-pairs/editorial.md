## Intuition
A pairing of a set S is a choice of partner for everyone. Look at the lowest-numbered student in S: whatever the pairing, they are paired with **someone** in S. So instead of choosing any pair (about n²/2 choices), choose only this student's partner (at most n − 1 choices), and the rest is a smaller set.

## Approach
`best[S]` = cheapest pairing of exactly the students in S (only sets with an even count).
- `best[∅] = 0`.
- For S in increasing order with an even count, let i be its lowest bit. `best[S] = min over j in S, j ≠ i of best[S − {i, j}] + c[i][j]`.
- Answer: `best[everyone]`.

In the first sample: pairs (0, 3) and (1, 2) cost 4 + 2 = 6.

## Why it works
Every pairing of S pairs i with exactly one j, and the rest is a pairing of S − {i, j}. Trying every j covers every pairing exactly once, and the cheapest pairing of the smaller set is already known because its mask is smaller.

## Complexity
$O(2^n \cdot n)$ time and $O(2^n)$ memory: about 2 · 10⁶ steps for n = 18 (only half the masks have an even count).

## Pitfalls
- Trying all pairs (i, j) instead of fixing the lowest student is correct but n times slower, and counts each pairing many times.
- Skip masks with an odd count; they have no pairing.
