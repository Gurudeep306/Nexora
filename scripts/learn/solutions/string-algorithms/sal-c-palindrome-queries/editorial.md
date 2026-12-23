## Intuition
`s[l..r]` is a palindrome exactly when the longest palindrome **centred at its middle** is at least $r - l + 1$ long (a palindrome stays a palindrome when you strip both ends, so a longer one around the same centre contains ours). Manacher computes the longest palindrome at every centre once; each question then costs $O(1)$.

## Approach
1. Run Manacher on `t = #s₀#s₁#…#`, where $d[i]$ is the length in $s$ of the longest palindrome centred at $t[i]$.
2. Letter $s_j$ sits at $t[2j+1]$, so the middle of `s[l..r]` is $t[l + r + 1]$.
3. Answer YES when $d[l + r + 1] \ge r - l + 1$.

Example `abacaba`, query $0..6$: the centre is $t[7]$ (the letter `c`) with $d = 7 \ge 7$: YES. Query $0..1$: the centre is $t[2]$ (the `#` between `a` and `b`) with $d = 0 < 2$: NO.

## Why it works
The palindromes centred at one position have lengths $d, d-2, \ldots$ (same parity), and `s[l..r]` has the parity of that centre automatically. So it is a palindrome iff its length is at most $d$.

## Complexity
$O(n + q)$ time, $O(n)$ memory.

## Pitfalls
- Index arithmetic: the centre in the joined string is $l + r + 1$, not $(l + r)/2$.
- Use fast input: up to $4 \cdot 10^5$ numbers.
