## Intuition
Checking every prefix letter by letter is $O(n^2)$: on `aaaa…a` every prefix is a palindrome and each check reads it all. Manacher already knows, for every centre, the longest palindrome around it. A prefix is a palindrome exactly when the palindrome around its own centre reaches back to the start of the string.

## Approach
1. Build $t$ = `#` between and around the letters, and run Manacher: $d[i]$ is the length (in $s$) of the longest palindrome centred at $t[i]$.
2. The prefix $s[0..L-1]$ is centred at $t[L]$ (its first letter is $t[1]$, its last is $t[2L-1]$).
3. Count the $L$ from 1 to $n$ with $d[L] \ge L$.

Example `abacaba`: the centres of `a`, `aba` and `abacaba` have radii 1, 3 and 7, each long enough; `ab`, `abac`, … are not. The answer is 3.

## Why it works
The palindromes centred at one point are nested: if the longest one there has length $d$, every length $d, d-2, \dots$ around that centre is a palindrome too, and nothing longer. So the prefix of length $L$ (centred at $t[L]$) is a palindrome exactly when $d[L] \ge L$.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- The centre of $s[0..L-1]$ in $t$ is index $L$, not $L - 1$ or $2L$.
- The other way works too: the palindromic prefixes are the borders of $s$ + `#` + reverse($s$), which you can list by walking $\pi$. Without the `#` a border can cross the middle.
