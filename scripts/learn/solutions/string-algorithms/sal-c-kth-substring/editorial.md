## Intuition
List the different pieces in dictionary order. Walking the suffixes in sorted order, suffix $r$ contributes its prefixes of lengths $lcp[r] + 1, \ldots, n - sa[r]$ (shorter ones were already listed with the previous suffix), and these come in dictionary order right after everything listed before. So the whole sorted list is: block of suffix 0, block of suffix 1, …

## Approach
For $r = 0, 1, \ldots$: the block has `new = n − sa[r] − lcp[r]` strings. If $k \le$ `new`, the answer is the prefix of suffix $sa[r]$ of length $lcp[r] + k$. Otherwise subtract `new` from $k$ and continue.

Example `aab`, $k = 4$: blocks `a, aa, aab` (3), then `ab` (suffix `ab`, LCP 1, one new string). $k = 4$ is the first string of the second block: `ab`.

## Why it works
Within one suffix, longer prefixes come later in dictionary order. Between two suffixes, a new prefix of suffix $r$ (longer than $lcp[r]$) is larger than every string of earlier blocks: it differs from suffix $r - 1$ at position $lcp[r]$ with a larger letter, or extends it. So the blocks are already in order and do not interleave.

## Complexity
$O(n \log n)$ to build, $O(n)$ to walk, plus the length of the answer to print.

## Pitfalls
- $k$ can exceed $2^{31}$: use 64-bit integers.
- The answer can be $10^5$ letters long: print it in one go.
