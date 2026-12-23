## Intuition
Both operations work on a piece l..r, so cut the piece out with an implicit treap. Each node keeps the sum of its subtree; a reversal does not change a piece's sum, so the sum stays valid even while the reverse is only a pending flag.

## Approach
1. Implicit treap with, per node: value, subtree size, subtree sum, and a lazy `rev` flag.
2. For each operation split into A (first l − 1), B (the piece) and C.
3. `1 l r`: flip B's flag. `2 l r`: print B's stored sum.
4. Merge A, B, C back.
5. `pull(t)` recomputes size and sum from the children; `push(t)` swaps the children and passes the flag down. Both run inside split and merge.

Sample: 5 1 4 2 3. The sum of 1..2 is 6. After reversing 1..4 the sequence is 2 4 1 5 3: the sum of 1..2 is 6 again and of 2..5 is 13.

## Why it works
After the splits, B's root holds exactly the piece l..r, and its sum covers its whole subtree. A pending reverse changes only the order inside a subtree, never which values it holds, so sums never need a correction when a flag is set or pushed.

## Complexity
Expected O(log n) per operation; O((n + m) log n) in total.

## Pitfalls
- Sums reach 2·10⁴ × 10⁹: 64-bit integers.
- `pull` after every change of children, so sizes and sums stay right.
- Always merge the pieces back, also after a sum query.
