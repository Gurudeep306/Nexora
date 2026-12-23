## Intuition
A string that is both a prefix and a suffix starts at some $i$ with $i + z[i] = n$: the suffix at $i$ matches the prefix all the way to the end. Its length is $L = n - i$. It also occurs strictly inside $s$ if some position $j$ with $1 \le j$ and $j + L \le n - 1$ has $z[j] \ge L$.

## Approach
1. Compute the Z-function.
2. `mid` = the largest $\min(z[j], n - 1 - j)$ over $j \ge 1$: the longest prefix that occurs starting at $j \ge 1$ and ending before the last letter.
3. Scan $i$ from 1 upwards (longest suffix first). The first $i$ with $i + z[i] = n$ and $z[i] \le$ `mid` gives the answer `s[0 .. z[i] − 1]`. If none, print `NONE`.

Example `fixprefixsuffix`: suffix `fix` matches the prefix ($i = 12$), and `fix` also starts at 6 and ends before the end, so `mid` ≥ 3.

## Why it works
If the prefix of length `mid` occurs inside, then every shorter prefix occurs inside too (at the same start). So a prefix-suffix of length $L$ qualifies exactly when $L \le$ `mid`. Scanning $i$ upwards meets the prefix-suffixes from longest to shortest, so the first qualifying one is the longest.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- "Inside" excludes the occurrence at 0 and the one ending at $n-1$, hence the cap $n - 1 - j$ and $j \ge 1$.
- The whole string is not a valid answer.
