## Intuition
Testing every length $L$ by comparing `s[0..L−1]` with the last $L$ letters is $O(n^2)$. But the borders form a chain: the longest border has length $\pi[n-1]$, and a border of a border is again a border. So the borders are $\pi[n-1]$, $\pi[\pi[n-1]-1]$, … down to 0.

## Approach
Compute $\pi$. Start with $b = \pi[n-1]$ and collect $b$, then $b = \pi[b-1]$, while $b > 0$. The chain gives the borders from longest to shortest; print them in reverse.

Example `abacaba`: $\pi[6] = 3$ (`aba`), $\pi[2] = 1$ (`a`), $\pi[0] = 0$. Borders: 1 3.

## Why it works
If $u$ is a border of $s$ and $v$ is a border of $u$, then $v$ is a prefix of $s$ (prefix of a prefix) and a suffix of $s$ (suffix of a suffix), so $v$ is a border of $s$. Conversely, a shorter border $v$ of $s$ is both a prefix and a suffix of the longer border $u$, so it is a border of $u$. So the borders of $s$ shorter than $u$ are exactly the borders of $u$, and the longest of those is $\pi[|u| - 1]$. Induction down the chain lists them all.

## Complexity
$O(n)$ for $\pi$, and the chain is at most $n$ steps.

## Pitfalls
- The whole string is not a border (it must be proper).
- `aaaaa` has $n - 1$ borders: print them efficiently.
