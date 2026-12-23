## Intuition
`n % 10` is the last digit and `n / 10` drops it. Repeat until nothing is left, adding each digit.

## Approach
`s = 0`; while $n > 0$: `s += n % 10`, `n /= 10`. Print `s`. For 4721: digits 1, 2, 7, 4, sum 14.

$n$ can be $10^{18}$, which needs a 64-bit integer. In JavaScript that is past $2^{53}$, so read it as text and add the digit characters instead.

## Why it works
Every whole number is $n = 10q + r$ with $0 \le r \le 9$: $r$ is the last digit, $q$ the rest. Each turn adds one digit and removes it; $n$ shrinks every turn, so the loop ends.

## Complexity
$O(d)$ for $d$ digits (at most 19), $O(1)$ space.

## Pitfalls
- n = 0: the loop never runs and the answer 0 is right.
- `Number("999999999999999999")` in JavaScript rounds to 10¹⁸, so do not convert to a number there.
