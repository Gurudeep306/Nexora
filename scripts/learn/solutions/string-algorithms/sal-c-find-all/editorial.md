## Intuition
The naive search puts the pattern under every position and compares from its first letter. On `aaaa…ab` against `aaa…ab` every shift matches almost all of the pattern before failing, so the work is about $n \cdot m$. All that work is thrown away at each shift, although we already know what the last letters of the text were: they were equal to the pattern.

KMP keeps that knowledge in the prefix function of the pattern. After $j$ letters match and the next one does not, the pattern may slide so that its longest border (a prefix that is also a suffix of the matched part) lines up with the text. The text pointer never moves back.

## Approach
1. Compute $\pi$ for the pattern.
2. Walk the text with `j` = number of pattern letters matched so far. For each letter `c`:
   - while `j > 0` and `c ≠ P[j]`, set `j = π[j − 1]`;
   - if `c = P[j]`, increase `j`;
   - if `j = m`, report the start `i − m + 1` and set `j = π[m − 1]` so overlapping matches are found.

A shortcut that does the same: compute $\pi$ of `P + '#' + T`. A value equal to $m$ at index $i$ means an occurrence starting at $i - 2m$ in $T$ (the `#` stops borders from growing past the pattern).

Example `T = abababa`, `P = aba`: $\pi(P) = [0, 0, 1]$. The matches end at text positions 2, 4, 6, so they start at 0, 2, 4.

## Why it works
Invariant: after reading `T[i]`, `j` is the length of the longest prefix of `P` that ends at `T[i]`. If `j` matched letters are followed by a mismatch, every shorter candidate alignment is a border of `P[0..j−1]`, and the borders of a string are exactly $\pi[j-1], \pi[\pi[j-1]-1], \ldots$. So falling along that chain tries every alignment that could still succeed, longest first, and skips only alignments that are certain to fail.

## Complexity
`j` grows by at most 1 per text letter and every fall decreases it, so the falls cost at most $n$ in total: $O(n + m)$ time, $O(m)$ memory.

## Pitfalls
- After a full match, continue from $\pi[m-1]$, not from 0, or overlapping matches like `aa` in `aaaa` are lost.
- Print an empty second line when there is no match.
- Reading lines: strip the trailing `\r` if the input came from Windows.
