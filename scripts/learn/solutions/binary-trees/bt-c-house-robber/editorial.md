## Intuition
Whether you may rob a child depends on one thing about its parent: was the parent robbed? So each subtree reports two numbers — the best total if its root **is** robbed and if it **is not** — and the parent combines them.

## Approach
`go(x)` returns `(take, skip)`:
- `take = val[x] + skip(left) + skip(right)` — robbing x forbids both children.
- `skip = max(take, skip)(left) + max(take, skip)(right)` — x untouched, each child free.
- An empty child gives `(0, 0)`.

Answer `max(take, skip)` at the root. On `3 4 5 1 3 null 1`: robbing 4 and 5 gives 9, the answer.

## Why it works
Any valid choice inside x's subtree either includes x (then neither child is chosen, and each child's subtree is otherwise free: its `skip`) or excludes x (each child's subtree is independent: its best overall). Induction gives exact values.

## Complexity
O(n) time, O(h) stack. Totals reach 10¹⁴: use 64-bit integers.

## Pitfalls
- Greedy "rob every other level": on `2 1 3 null 4` the levels give at most 2 + 4 = 6, but robbing 3 and 4 (not joined by an edge) gives 7. Only the two-state answer is safe.
- Plain recursion with memoisation on grandchildren works, but the pair is simpler.
