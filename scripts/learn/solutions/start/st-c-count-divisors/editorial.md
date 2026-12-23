## Intuition
Checking every d from 1 to n is $10^{12}$ steps. But divisors come in pairs: if $d$ divides $n$, so does $n / d$, and one of the two is at most $\sqrt{n}$. So only check $d \le \sqrt{n}$, about $10^6$ steps.

## Approach
For $d = 1, 2, \dots$ while $d \cdot d \le n$: if $d$ divides $n$, add 2 (for $d$ and $n/d$), or 1 when $d \cdot d = n$ (the pair is one number). For 12: d = 1, 2, 3 divide it → 2 + 2 + 2 = 6 (1, 2, 3, 4, 6, 12).

## Why it works
If $d > \sqrt{n}$ divides $n$, then $n / d < \sqrt{n}$ also divides $n$ and was found as the small partner. Every divisor is counted exactly once.

## Complexity
$O(\sqrt{n})$, about $10^6$ steps.

## Pitfalls
- Perfect squares (49 = 7 · 7): count the root once.
- Use `d * d <= n` in 64 bits rather than a floating-point square root, which can be off by one for large n.
