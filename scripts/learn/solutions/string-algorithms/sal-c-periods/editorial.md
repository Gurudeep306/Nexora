## Intuition
$p$ is a period of $s$ exactly when $s$ has a border of length $n - p$: the condition `s[i] = s[i + p]` for all valid $i$ says that the prefix of length $n - p$ equals the suffix of length $n - p$. So the periods are $n$ minus each border, plus $n$ itself (the empty border).

## Approach
Walk the border chain $\pi[n-1], \pi[\pi[n-1]-1], \ldots$. Each border $b$ gives the period $n - b$. The chain lists borders from longest to shortest, so the periods come out from smallest to largest. Finish with $n$.

Example `abcabca`: borders 4 (`abca`) and 1 (`a`), so periods 3, 6 and 7.

## Why it works
`s[i] = s[i + p]` for $0 \le i < n - p$ is the letter-by-letter statement that `s[0..n−p−1] = s[p..n−1]`, i.e. a border of length $n - p$ (empty when $p = n$). The border chain lists every border (see the lesson on borders), so this lists every period.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- $n$ is always a period; do not forget it.
- Print in increasing order: that is the chain's order, no sorting needed.
