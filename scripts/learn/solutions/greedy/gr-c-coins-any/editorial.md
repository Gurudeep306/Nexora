## Intuition
"Largest coin first" fails for sets like {1, 3, 4}: for 6 it pays 4 + 1 + 1 (three coins) instead of 3 + 3 (two). The safe way is to solve every smaller amount first. The best way to pay a uses some last coin c, and the rest, a − c, should itself be paid in the fewest coins.

## Approach
`best[0] = 0`, every other entry starts at infinity. For a = 1 … X: `best[a] = min over coins c ≤ a of best[a − c] + 1`. Print `best[X]`, or −1 if it is still infinity.

Example {1, 3, 4}, X = 6: best = 0 1 2 1 1 2 2. Answer 2.

## Why it works
Remove any one coin c from an optimal payment of a: what is left pays a − c, and it must be optimal too, or the whole payment could be improved. So best[a] is the minimum over the last coin, and the table fills in increasing order, each entry using only smaller ones.

## Complexity
$O(X \cdot k)$ time, $O(X)$ space.

## Pitfalls
- Unreachable amounts stay infinite: never add 1 to infinity in a fixed-width type without checking.
- This is the dynamic programming chapter's first recurrence; greedy is only right for special coin sets.
