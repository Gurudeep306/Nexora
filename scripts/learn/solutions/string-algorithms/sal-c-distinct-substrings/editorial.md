## Intuition
Every piece of $s$ is a prefix of some suffix. Walk the suffixes in sorted order. Suffix number $r$ has $n - sa[r]$ prefixes, and the first $lcp[r]$ of them were already prefixes of the previous suffix (that is exactly what the LCP says). The rest are new: a string not shared with the previous suffix cannot be a prefix of any earlier one, because the sorted order groups equal prefixes together.

## Approach
Answer $= \sum_r (n - sa[r] - lcp[r]) = \frac{n(n+1)}{2} - \sum_r lcp[r]$.

Example `abaa`: sorted suffixes `a, aa, abaa, baa` with LCPs `0, 1, 1, 0`. Total $10 - 2 = 8$.

## Why it works
For a fixed string $x$, the suffixes that start with $x$ form one contiguous block in sorted order. Counting $x$ only at the first suffix of its block counts it exactly once. A prefix of suffix $r$ of length $L$ is the first of its block exactly when $L > lcp[r]$.

## Complexity
$O(n \log n)$ for the suffix array, $O(n)$ for Kasai and the sum.

## Pitfalls
- The total reaches about $5 \cdot 10^9$: use 64-bit integers.
- Do not count the empty string.
