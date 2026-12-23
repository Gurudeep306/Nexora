## Intuition
Each open bracket starts a new "inner sum". When it closes, the inner sum turns into this bracket's score: 1 if it was empty, otherwise double. That score is added to the sum one level up. A stack of running sums does exactly this.

## Approach
Start with `[0]` (the outermost level). On `(` push 0. On `)` pop `v` and add `max(2·v, 1)` to the new top. The answer is the single value left.

## Why it works
Each stack cell is the total score of the finished groups at one nesting level. Closing a bracket finishes one group at the level below it: its score follows the rules (`()` = 1, `(A)` = 2A), and the rule `AB = A + B` is the adding into the parent cell.

## Complexity
$O(n)$ time, $O(n)$ memory. The score is at most $2^{29}$ for 60 characters.

## Pitfalls
- Doubling an empty inner sum gives 0; `()` must score 1, hence `max(2v, 1)`.
- An $O(1)$-memory trick also exists: each `()` adds $2^{\text{depth}}$.
