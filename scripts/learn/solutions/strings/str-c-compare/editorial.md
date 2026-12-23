## Intuition
Dictionary order compares position by position. The first position where the strings differ decides; if one string ends while they still agree, the shorter one comes first.

## Approach
Walk `i` from 0 while `i < len(a)`, `i < len(b)` and `a[i] == b[i]`. Then: if both ended, `=`; if `a` ended, `<`; if `b` ended, `>`; otherwise compare `a[i]` with `b[i]`.

## Why it works
That is the definition of lexicographic order, and it is exactly what `strcmp`, `compareTo` and `<` on strings do.

## Complexity
Time $O(\min(n, m))$, space $O(1)$.

## Pitfalls
- Comparing lengths first is wrong: `z` comes after `aaaa`.
- A prefix is always smaller: `car < card`.
