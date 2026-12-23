## Intuition
Use one index for both strings: at step i, take `a[i]` if it exists, then `b[i]` if it exists.

## Approach
For `i` from 0 to `max(len(a), len(b)) − 1`: append `a[i]` when `i < len(a)`, then `b[i]` when `i < len(b)`. Collect into a builder.

## Why it works
While both strings have letters, each step writes one from each, alternating. Once the shorter one runs out, its check fails and only the longer one keeps writing, which is "the rest of the other".

## Complexity
Time $O(n + m)$, space $O(n + m)$ for the output.

## Pitfalls
- Looping only to the shorter length forgets the tail of the longer string.
