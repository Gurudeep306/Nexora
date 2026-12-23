## Intuition
A number with k binary digits lies between 2^(k−1) and 2^k − 1. So the digit count is one more than the position of the highest 1 bit.

## Approach
Shift n right until it becomes 0, counting the shifts. Built-ins do it in one step: `64 - __builtin_clzll(n)` in C++, `64 - Long.numberOfLeadingZeros(n)` in Java, `n.bit_length()` in Python. For n = 0 the answer is 0.

## Complexity
$O(\log n)$ with the loop, $O(1)$ with a built-in.

## Pitfalls
- `__builtin_clzll(0)` is undefined: handle 0 first.
