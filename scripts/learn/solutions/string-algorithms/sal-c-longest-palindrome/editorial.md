## Intuition
Checking every piece is $O(n^3)$; expanding around each of the $2n-1$ centres is $O(n^2)$, which is too slow on `abab…ab` with $n = 10^6$. Manacher's algorithm makes the expansion linear by reusing mirrors: inside a palindrome, the left half reflects the right half, so a centre on the right starts with the radius of its mirror.

## Approach
1. Insert `#` between letters and at both ends (`abc` → `#a#b#c#`). Now every palindrome has a middle character, and the radius $d[i]$ at a position of this string equals the length of the matching palindrome in $s$.
2. Keep the rightmost palindrome found so far, $[l, r]$. For each $i$: start from $k = \min(d[l + r - i], r - i)$ if $i \le r$, else 0; expand while the next letters agree; then update $[l, r]$ if we passed $r$.
3. The best centre $i$ with radius $k$ gives the piece of $s$ starting at $(i - k)/2$ with length $k$. Scanning $i$ in increasing order and keeping only strictly longer ones gives the leftmost longest.

## Why it works
Inside $[l, r]$, the part of the palindrome around $i$ that stays within $[l, r]$ is the mirror image of the part around $j = l + r - i$. So at least $\min(d[j], r - i)$ letters on each side match without looking. If $d[j] < r - i$ the palindrome at $i$ has exactly radius $d[j]$; otherwise it is at least $r - i$ and we compare beyond $r$.

## Complexity
Every successful comparison pushes $r$ to the right, and $r$ never exceeds $2n$; each centre has at most one failed comparison. So $O(n)$ time and memory.

## Pitfalls
- Ties: the problem wants the leftmost of the longest, so replace the best only when strictly longer.
- Without the `#` trick you need two passes (odd and even lengths).
