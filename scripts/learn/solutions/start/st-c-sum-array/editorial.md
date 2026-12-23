## Intuition
One pass with a running total. Two details matter: the total needs 64 bits, and for $2\cdot10^5$ numbers reading input quickly matters in slower languages.

## Approach
Read n, then add each value to a 64-bit `total`. `3 1 4 1 5` → 14.

## Why it works
After reading $k$ values, `total` is their sum; it starts at 0 and each step adds the next value.

## Complexity
$O(n)$ time, $O(1)$ extra space.

## Pitfalls
- The sum reaches $2\cdot10^{14}$: a 32-bit int wraps around.
- Python: read the whole input at once (`sys.stdin.buffer.read()`); calling `input()` per number is slow.
- JavaScript: $2\cdot10^{14} < 2^{53}$, so plain numbers are exact here.
