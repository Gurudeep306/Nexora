## Intuition
The inner iterator cannot look ahead: once you call its `next`, the value is gone. So read one value early and keep it in a cache. `peek` returns the cache; `next` returns the cache and refills it.

## Approach
Keep `cached` and `has` (is there a cached value?). Fill it once at the start.
- `peek`: return `cached` (or `NONE` if `has` is false).
- `next`: remember `cached`, then refill it from the inner iterator (or set `has = false`), and return the remembered value.
- `hasNext`: return `has`.

## Why it works
The cache always holds the next value the outer iterator owes, and the inner iterator is always exactly one value ahead. `peek` never moves anything, so calling it many times gives the same value.

## Complexity
$O(1)$ per call, $O(1)$ extra memory.

## Pitfalls
- `peek` twice in a row must not skip a value.
- When the numbers run out, `next` and `peek` print `NONE`, and `next` must not move further.
