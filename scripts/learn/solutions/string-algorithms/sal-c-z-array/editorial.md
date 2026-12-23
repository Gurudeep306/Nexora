## Intuition
Comparing $s$ with each suffix from scratch costs $O(n^2)$ on `aaaa…`. The Z-function reuses work: keep the **Z-box** $[l, r)$, the match $s[l..r-1] = s[0..r-l-1]$ that reaches furthest right. For $i$ inside it, $s[i..r-1]$ equals $s[i-l..r-l-1]$, so $z[i]$ is at least $\min(r - i, z[i - l])$ without reading a single letter.

## Approach
`z[0] = n`, `l = r = 0`. For `i = 1 … n−1`:
1. If `i < r`: `z[i] = min(r − i, z[i − l])`.
2. While `i + z[i] < n` and `s[z[i]] = s[i + z[i]]`: `z[i]++`.
3. If `i + z[i] > r`: `l = i`, `r = i + z[i]`.

Example `aabxaab`: at $i = 4$ we extend to 3 (`aab`), making the box $[4, 7)$. At $i = 5$ we copy $z[1] = 1$, capped by $r - i = 2$, try to extend, and stop: $z[5] = 1$.

## Why it works
Inside the box the text at $i$ is a copy of the text at $i - l$, letter for letter, up to $r$. So the first $\min(r - i, z[i-l])$ letters surely match the prefix. If $z[i-l] < r - i$ the match also stops exactly there (the copy stops there), and the while loop confirms it with one comparison; otherwise we keep comparing beyond $r$.

## Complexity
Every successful comparison in step 2 moves $r$ right (or happens when $i \ge r$, which also ends with $r$ moved), and $r \le n$. Each $i$ also makes at most one failed comparison. Total $O(n)$.

## Pitfalls
- $z[0]$ is defined as $n$ here; some texts use 0. Read the statement.
- Cap the copied value at $r - i$: the copy is only known to be valid up to $r$.
