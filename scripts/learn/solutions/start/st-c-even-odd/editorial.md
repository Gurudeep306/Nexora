## Intuition
Parity depends only on the last digit, and `n % 2` reads it directly in 64-bit integers.

## Approach
Even when `n % 2 == 0`, otherwise odd. In JavaScript, the number may be beyond $2^{53}$, so look at the last character of the text instead.

## Why it works
$n = 10q + r$, and $10q$ is even, so $n$ is even exactly when its last digit $r$ is.

## Complexity
$O(1)$ (reading the number is $O(d)$).

## Pitfalls
- For negative odd n, `n % 2` is `-1` in C, C++, Java and JavaScript. Test `== 0` (even) rather than `== 1` (odd).
- `Number("9007199254740993") % 2` is 0 in JavaScript because the value was rounded to an even number.
