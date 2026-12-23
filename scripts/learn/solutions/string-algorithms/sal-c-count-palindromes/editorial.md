## Intuition
A palindrome centred somewhere with radius $k$ contains smaller palindromes with the same centre: strip one letter from each end and it is still a palindrome. So if the longest palindrome at a centre has length $L$, the palindromes at that centre have lengths $L, L-2, L-4, \ldots$ down to 1 or 2: there are $\lceil L/2 \rceil$ of them. Manacher gives every centre's $L$ in $O(n)$.

## Approach
1. Run Manacher on `#`-joined $s$; $d[i]$ is the length in $s$ of the longest palindrome centred at position $i$ of the joined string.
2. Add $\lceil d[i] / 2 \rceil = \lfloor (d[i] + 1)/2 \rfloor$ over all $i$.

Example `aaa` → `#a#a#a#` with $d = 0\,1\,2\,3\,2\,1\,0$. The sum of $\lceil d/2 \rceil$ is $0+1+1+2+1+1+0 = 6$.

## Why it works
Every palindromic piece has exactly one centre (a letter for odd length, a gap for even length), which is one position of the joined string. At that centre, the palindromes are exactly the lengths $\le d[i]$ with the same parity as $d[i]$, and there are $\lceil d[i]/2 \rceil$ of them.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- The answer reaches $n(n+1)/2 \approx 5 \cdot 10^{11}$: use 64-bit integers.
- The `#` positions give the even palindromes; do not skip them.
