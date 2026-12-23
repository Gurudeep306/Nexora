## Intuition
Whatever we add in front must mirror the end of $s$. If the longest prefix of $s$ that is already a palindrome has length $k$, the letters after it, `s[k..n−1]`, must be copied reversed to the front, and nothing shorter works. So the task is: **find the longest palindromic prefix**.

A prefix `s[0..k−1]` is a palindrome exactly when it equals the reverse of itself, which is a suffix of `reverse(s)`. So we want the longest prefix of $s$ that is a suffix of `reverse(s)`: that is a border question, answered by $\pi$ of `s + '#' + reverse(s)`.

## Approach
1. `r = reverse(s)`, `k = π(s + '#' + r)` at the last position.
2. Answer: `r[0 .. n−k−1] + s` (the reverse of `s[k..]`, then `s`).

Example `aacecaaa`: the longest palindromic prefix is `aacecaa` ($k = 7$), so we add `r[0..0] = a`: `aaacecaaa`.

## Why it works
A border of `s + '#' + r` cannot cross the `#` (it occurs once), so its length $k \le n$ and it says `s[0..k−1] = r[n−k..n−1]`. Since `r[n−k..n−1]` is the reverse of `s[0..k−1]`, the prefix is a palindrome; the longest border gives the longest palindromic prefix. Any palindrome $x + s$ with $|x| < n - k$ would make `s[0..n−|x|−1]` a palindromic prefix longer than $k$, a contradiction.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Without the separator, a border could run past $s$ into `r` and become longer than $n$.
- If $s$ is already a palindrome, $k = n$ and nothing is added.
