## Intuition
After sorting the suffixes, neighbours share long beginnings. Computing each common prefix from scratch costs up to $n$ per pair, $O(n^2)$ on `aaaa…`. Kasai's trick: walk the suffixes in **text order** $i = 0, 1, 2, \ldots$ If suffix $i$ shares $h$ letters with its sorted neighbour above, then suffix $i + 1$ shares at least $h - 1$ with its own neighbour above. So we never restart from 0.

## Approach
1. Build the suffix array and its inverse `rank`.
2. $h = 0$. For each $i$ in text order with `rank[i] > 0`: let $j$ = `sa[rank[i] − 1]`; extend $h$ while `s[i+h] = s[j+h]`; set `lcp[rank[i]] = h`; then $h \leftarrow \max(h - 1, 0)$.
3. Print `lcp[1..n−1]`.

Example `banana`: sorted `a, ana, anana, banana, na, nana`, so the LCPs are 1, 3, 0, 0, 2.

## Why it works
If suffix $i$ and suffix $j$ (just above it) share $h \ge 1$ letters, then suffixes $i + 1$ and $j + 1$ share $h - 1$ letters and $j + 1$ still sorts before $i + 1$. Every suffix between them in sorted order also starts with those $h - 1$ letters, in particular the neighbour directly above $i + 1$. So $h - 1$ is a valid starting point.

## Complexity
$h$ grows at most $2n$ times in total (it is below $n$ and drops by at most 1 per step), so Kasai is $O(n)$ after the suffix array.

## Pitfalls
- `lcp[0]` has no neighbour; reset $h$ to 0 there.
- Bound the comparisons by the string's end on both sides.
