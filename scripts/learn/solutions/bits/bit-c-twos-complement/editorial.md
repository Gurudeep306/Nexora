## Intuition
A signed 32-bit int is just 32 bits. Non-negative numbers are stored in plain binary. A negative x is stored as 2³² + x, which is why −1 is all ones and −2³¹ is a single 1 at the top.

## Approach
Reinterpret x as an unsigned 32-bit number (cast, or AND with 2³² − 1) and print bit 31 down to bit 0.

## Why it works
Two’s complement gives the top bit the weight −2³¹ instead of +2³¹. Adding 2³² to a negative x moves it into 0…2³² − 1 without changing any of the 32 bits.

## Complexity
Time $O(32)$ per number, $O(1)$ memory.

## Pitfalls
- In Python, integers have no fixed width: `bin(-5)` is `-0b101`. Mask with `0xFFFFFFFF` first.
- In JavaScript, `x >>> 0` turns x into its unsigned 32-bit value.
