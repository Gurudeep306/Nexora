## Intuition
A class can be fast at one operation and slower at the other: here adds are many and finds are few. So make `add` O(1) (count each number in a hash map) and let `find v` walk the distinct numbers, asking for each `a` whether `v − a` is stored.

## Approach
- `cnt[x]` = copies of x.
- `find v`: for each distinct a, let b = v − a. Found if b is stored and either b ≠ a, or b = a with `cnt[a] ≥ 2`.

## Why it works
Any pair adding to v contains some stored a, and the walk tries every a. If b = a, the pair needs two different copies, which is why the count matters.

## Complexity
`add` $O(1)$, `find` $O(d)$ for d distinct numbers; $O(d)$ memory. The other design (keep a set of all pair sums) makes `find` O(1) but `add` O(d): choose by which call is more common.

## Pitfalls
- `add 2`, then `find 4`: false; one copy cannot pair with itself.
- Sums reach $2 \cdot 10^9$: use 64-bit arithmetic for `v − a`.
