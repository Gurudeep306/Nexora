## Intuition
This is base 26 again, but the digits run from 1 to 26, not 0 to 25. Subtract 1 before each step and the usual "take the remainder, divide" method works.

## Approach
While `n > 0`: `n -= 1`; the last letter is `'A' + n % 26`; then `n /= 26`. The letters come out from the right, so reverse them at the end.

Example 28: n = 27 → letter B, n = 1; n = 0 → letter A, n = 0. Reversed: `AB`.

## Why it works
A name with letters $d_1 … d_k$ (each 1…26) has value $\sum d_i 26^{k-i}$. Subtracting 1 makes the last digit $d_k - 1$ in 0…25, which is exactly `n % 26`; what remains after dividing by 26 is the value of the shorter name.

## Complexity
Time $O(\log_{26} n)$, space $O(1)$.

## Pitfalls
- Without the `n -= 1`, 26 becomes `A@` or `BA` instead of `Z`.
- Build the letters into a buffer and reverse it; do not print them as they come.
