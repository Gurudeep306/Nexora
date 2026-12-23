## Intuition
Asking "does any number occur exactly f times?" by scanning all numbers is slow. Keep a second count, one level up: `fc[f]` = how many numbers occur exactly f times. Then `has f` is just `fc[f] > 0`.

## Approach
- `cnt[x]`: copies of x. `fc[f]`: numbers with exactly f copies.
- `add x`: `fc[cnt[x]]--`, `cnt[x]++`, `fc[cnt[x]]++`.
- `delete x`: if `cnt[x] > 0`, do the same in reverse.
- `has f`: print `fc[f] > 0`.

## Why it works
Each change to `cnt[x]` moves x from one frequency to the next, and the two updates of `fc` record exactly that move, so `fc` always matches `cnt`. (`fc[0]` is touched too, but it is never asked: f ≥ 1.)

## Complexity
$O(1)$ per operation, $O(q)$ memory.

## Pitfalls
- `delete` of a number with no copies must change nothing.
- f can be up to $10^9$, far more than any count: answer `false` without indexing an array that large.
