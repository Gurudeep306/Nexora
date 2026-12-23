## Intuition
The whole problem is choosing a type that can hold the answer. $|a + b| \le 2\cdot10^{18}$, which fits in a signed 64-bit integer (up to about $9.2\cdot10^{18}$) but not in a 32-bit int, and not exactly in a JavaScript number (exact only up to $2^{53} \approx 9\cdot10^{15}$).

## Approach
C, C++, Java: read both into 64-bit integers and add. Python: plain ints. JavaScript: `BigInt`.

## Why it works
Every value and every possible sum lies inside the 64-bit range, so the addition is exact.

## Complexity
$O(1)$.

## Pitfalls
- `int` passes `2 3` and fails `2000000000 2000000000` (the animation shows it).
- In JavaScript, `Number("9007199254740993")` is 9007199254740992: the last digit is lost. One test checks exactly this.
