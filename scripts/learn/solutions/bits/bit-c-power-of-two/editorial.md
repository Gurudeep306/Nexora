## Intuition
A power of two has exactly one 1 bit. Subtracting 1 turns that bit into 0 and every bit below it into 1, so n and n − 1 share no bits.

## Approach
n is a power of two exactly when n &gt; 0 and `(n & (n - 1)) == 0`.

## Why it works
n − 1 flips the lowest 1 bit of n and all the zeros below it. If n has another 1 bit higher up, it is left alone and survives the AND. If not, the AND is 0.

## Complexity
$O(1)$ per number.

## Pitfalls
- 0 & (0 − 1) is 0 too, so the n &gt; 0 check matters.
- In C and C++ write the brackets: `(n & (n - 1)) == 0`.
