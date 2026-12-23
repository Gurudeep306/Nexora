## Intuition
Two stacks (back and forward) work, but `back k` would then pop k times. Simpler: keep the whole history in one array with a cursor `cur`. Back and forward only move the cursor; a visit cuts off everything after it.

## Approach
- `hist = [home]`, `cur = 0`.
- `visit url`: drop `hist[cur+1:]`, append `url`, `cur += 1`.
- `back k`: `cur = max(0, cur - k)`; print `hist[cur]`.
- `forward k`: `cur = min(len - 1, cur + k)`; print `hist[cur]`.

To make the cut O(1), keep a separate `last` (the end of valid history) instead of deleting: a visit writes at `cur + 1` and sets `last = cur + 1`.

## Why it works
The pages before `cur` are exactly the back stack and the pages after it (up to `last`) are the forward stack, in order. A visit makes the forward stack empty, which is setting `last = cur`.

## Complexity
$O(1)$ per operation, $O(q)$ memory.

## Pitfalls
- Clamp: `back 5` from the second page stops at the home page.
- After `visit`, old forward pages must not come back: use `last`, not the array's length.
- Print `NONE` if there were no back or forward operations.
