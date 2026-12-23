## Intuition
Read T, then repeat "read a case, answer it" T times. The product of two values up to $10^9$ reaches $10^{18}$, so it needs 64 bits, and in JavaScript it needs `BigInt` because $10^{18} > 2^{53}$.

## Approach
Loop T times: read a and b as 64-bit integers, print `a * b`. Collect the lines and print them once at the end.

## Why it works
Each case is independent; every product fits in a signed 64-bit integer because $|a \cdot b| \le 10^{18} < 9.2\cdot10^{18}$.

## Complexity
$O(T)$ time.

## Pitfalls
- `int a, b; a * b` overflows even if you store the result in a `long long`: the multiplication happens in 32 bits first. Make a and b 64-bit.
- `Number(a) * Number(b)` in JavaScript loses the last digits of large products.
