## Intuition
Comparing the two suffixes letter by letter costs up to $n$ per query, $10^{10}$ in total. But "do the first $L$ letters agree?" is one hash comparison, and the answer is monotone: if $L$ letters agree, so do $L - 1$. So binary search the length.

## Approach
1. Build prefix hashes with two moduli ($M_1 = 67108859$, $M_2 = 67108837$), as in the lesson.
2. For a query $(i, j)$, binary search $L$ in $[0, n - \max(i, j)]$: the largest $L$ with $\text{hash}(s[i..i+L-1]) = \text{hash}(s[j..j+L-1])$.
3. Print $L$.

Example `abcabd`, query (0, 3): `ab` = `ab` but `abc` ≠ `abd`, so the answer is 2.

## Why it works
If the first $L$ letters agree, every shorter prefix agrees too, so the lengths that pass form a range $[0, \text{answer}]$ and binary search finds its end. Each test is exact up to a hash collision, whose chance with two moduli is about $(L/M)^2$ per comparison, far below the number of comparisons.

## Complexity
$O(n + q \log n)$ time, $O(n)$ memory.

## Pitfalls
- The upper bound is $n - \max(i, j)$: neither piece may run past the end.
- Use `(lo + hi + 1) / 2` so the search moves when `lo = mid`.
- A suffix array with an LCP sparse table answers the same queries in $O(1)$ each after $O(n \log n)$ work; hashing is shorter to write.
