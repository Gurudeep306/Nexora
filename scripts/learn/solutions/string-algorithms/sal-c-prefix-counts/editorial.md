## Intuition
An occurrence of the prefix of length $L$ that ends at position $i$ means: `s[0..L−1]` is a suffix of `s[0..i]`. The suffixes of `s[0..i]` that are also prefixes are exactly its borders, plus the whole of `s[0..i]` when it starts at 0. So each position $i$ contributes one occurrence to every length in its border chain: $\pi[i]$, $\pi[\pi[i]-1]$, … Walking every chain is $O(n^2)$ on `aaaa…`; we need to add along chains in bulk.

## Approach
1. `cnt[L]` = number of positions $i$ with $\pi[i] = L$.
2. For $L$ from $n$ down to 1: `cnt[π[L−1]] += cnt[L]`. Every position counted at length $L$ also has the next border in its chain, $\pi[L-1]$, and $\pi[L-1] < L$, so processing lengths from long to short pushes each count down its whole chain.
3. Add 1 to every length for the prefix's own occurrence at position 0.

Example `abab`: $\pi = 0\,0\,1\,2$. `cnt[1] = 1`, `cnt[2] = 1`. Pushing: $L = 2$ adds `cnt[2]` to `cnt[π[1] = 0]`; $L = 1$ adds to `cnt[0]`. Final: `1+1, 1+1, 0+1, 0+1` = `2 2 1 1`.

## Why it works
The occurrences of prefix $L$ ending at $i$ (other than at the very start) correspond one-to-one with $L$ appearing in the border chain of `s[0..i]`. The chain of `s[0..i]` is $\pi[i]$ and then the chain of the prefix of length $\pi[i]$. Summing in decreasing $L$ adds exactly one for every chain element.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Do not forget the $+1$ for the prefix itself.
- Counts can reach $n$; 32-bit integers are enough here.
