## Intuition
If $s = t^k$, then $s$ has period $|t|$: shifting it by $|t|$ letters leaves it unchanged. The smallest period of $s$ is $p = n - \pi[n-1]$ (the length minus its longest border). The answer is $n / p$ when $p$ divides $n$, and 1 otherwise.

## Approach
Compute $\pi$, set $p = n - \pi[n-1]$. Print $n / p$ if $n \bmod p = 0$, else 1.

Example `abcabcabc`: $\pi[8] = 6$, so $p = 3$, which divides 9: answer 3. For `abcab`: $p = 3$ does not divide 5, so the answer is 1.

## Why it works
A border of length $b$ exists exactly when $n - b$ is a period, so the longest border gives the smallest period $p$. If $p \mid n$, $s$ is the first $p$ letters repeated $n/p$ times, and no shorter block can work: a block length $q$ with $s = u^{n/q}$ is a period, so $q \ge p$.

If $p \nmid n$, suppose $s = u^k$ with $k \ge 2$ and $q = |u|$. Then $q$ is a period and $q \le n/2$, and $p \le q$, so $p + q \le n$. The periodicity lemma (Fine and Wilf: periods $p$ and $q$ with $p + q - \gcd(p, q) \le n$ imply period $\gcd(p, q)$) gives period $\gcd(p, q) \le p$, so $\gcd(p, q) = p$ and $p \mid q \mid n$, a contradiction.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Do not print $n / p$ when $p$ does not divide $n$: `abaab`… has period 3 but is not a power.
- A single letter or a string with no border has answer 1 ($p = n$).
