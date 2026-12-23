## Intuition
Deleting characters one by one shifts the rest of the string each time, which is slow. Instead, walk once and copy every character you keep.

## Approach
Use a builder, or a write index `w` over a character array: for each character, if it is not `c`, write it at `w` and move `w` on. The answer is the first `w` characters.

## Why it works
Characters are copied in their original order, and exactly the ones that are not `c` are copied.

## Complexity
Time $O(n)$, space $O(n)$ (or $O(1)$ extra in place with the write index).

## Pitfalls
- `s.erase(...)` or `s = s.substring(...) + ...` inside a loop is $O(n)$ per deletion, $O(n^2)$ overall: too slow for 10⁵ copies of `c`.
