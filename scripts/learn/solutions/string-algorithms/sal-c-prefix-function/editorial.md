## Intuition
Checking every prefix length for every position is $O(n^3)$ (or $O(n^2)$ with care). The key fact: if the longest border of `s[0..i−1]` has length $j$, a border of `s[0..i]` is a border of `s[0..i−1]` extended by one letter. So we only need to try the borders of the previous prefix, longest first, and the next shorter border of a border of length $j$ is $\pi[j-1]$, which we already know.

## Approach
`π[0] = 0`. For `i = 1 … n−1`:
1. `j = π[i − 1]`.
2. While `j > 0` and `s[i] ≠ s[j]`: `j = π[j − 1]`.
3. If `s[i] = s[j]`: `j++`.
4. `π[i] = j`.

Example `aabaaab`: π = 0 1 0 1 2 2 3. At $i = 5$ the previous border `aa` cannot grow (`s[5] = a`, `s[2] = b`), so we fall to `π[1] = 1`, compare `s[5]` with `s[1] = a`, and grow to 2.

## Why it works
Removing the last letter of a border of `s[0..i]` gives a border of `s[0..i−1]`. The borders of `s[0..i−1]`, from longest to shortest, are $\pi[i-1]$, $\pi[\pi[i-1]-1]$, …, 0, because a border of a border is a border and the longest border of a border of length $j$ is $\pi[j-1]$. The loop tries them in that order and stops at the first that extends, which gives the longest.

## Complexity
Each step raises `j` by at most 1 and each fall lowers it by at least 1, and `j ≥ 0`. So the falls total at most $n$: $O(n)$ time and memory.

## Pitfalls
- Start the loop at $i = 1$; $\pi[0] = 0$ by definition (a proper prefix of one letter is empty).
- Output is large: build it in one buffer.
