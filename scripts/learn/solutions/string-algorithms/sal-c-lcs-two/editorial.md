## Intuition
A common piece of $A$ and $B$ is a common prefix of a suffix of $A$ and a suffix of $B$. Glue the strings with a separator, `A { B`, and sort all suffixes. The longest common prefix of an $A$-suffix and a $B$-suffix is always reached by **two neighbours** in sorted order that come from different strings.

## Approach
1. $S = A + \texttt{\{} + B$ (`{` sorts after every letter and occurs once).
2. Suffix array and LCP of $S$.
3. The answer is the largest $lcp[r]$ over neighbours $r - 1, r$ where one starts inside $A$ and the other inside $B$.

Example `xabcy` and `zabcw`: the suffixes `abcy{zabcw` and `abcw` are neighbours with LCP 3.

## Why it works
The LCP of two suffixes is the minimum of the neighbour LCPs between them in sorted order. Take the best pair $(a, b)$; between them, somewhere the origin switches from $A$ to $B$, and that switching neighbour pair has LCP at least the minimum over the range, which is at least LCP$(a, b)$. The separator occurs once, so no common prefix of an $A$-suffix and a $B$-suffix can contain it: the LCPs measure real common pieces.

## Complexity
$O((|A| + |B|) \log (|A| + |B|))$ time, linear memory.

## Pitfalls
- Without a separator, a common prefix could run from the end of $A$ into $B$.
- The suffix that starts at the separator counts as $B$'s side; its LCP with any $A$-suffix is 0, so it does no harm.
