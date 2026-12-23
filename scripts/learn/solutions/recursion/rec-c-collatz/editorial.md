## Intuition
`steps(n, count)` does one move and calls itself as its very last action: `steps(next(n), count + 1)`. Nothing is left to do after that call returns, so the frame is not needed. A tail call like this is exactly a loop that overwrites n and count.

## Approach
`while n != 1: n = n / 2 if even else 3n + 1; count++`. Print count for every number.

## Why it works
The tail-recursive function and the loop update the same two values in the same order; the loop just reuses one frame instead of stacking hundreds.

## Complexity
For n ≤ 10⁶ the longest run is 524 steps (n = 837799), so at most about 5·10⁶ steps for 10⁴ numbers.

## Pitfalls
- 3n + 1 grows past 2³¹ for some starts below 10⁶ (the peak is about 5.7·10¹⁰): use 64-bit integers.
- Java, Python, JavaScript and C do not guarantee tail-call elimination; write the loop yourself.
