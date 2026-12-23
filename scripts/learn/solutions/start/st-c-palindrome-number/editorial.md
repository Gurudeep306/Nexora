## Intuition
A palindrome equals its own reverse. Reverse the number (or its digits) and compare.

## Approach
Build the reverse with `r = r * 10 + n % 10` and compare with the original. 12321 reversed is 12321: YES. 120 reversed is 21: NO.

## Why it works
Two numbers without leading zeros are equal exactly when their digit strings are equal, and the reverse of the digit string is what the loop builds.

## Complexity
$O(d)$ time, $O(1)$ space.

## Pitfalls
- The reverse of a 19-digit number can pass $9.2\cdot10^{18}$ and overflow a signed 64-bit integer. Compare digit by digit (as text) or use an unsigned 64-bit integer (`unsigned long long` holds up to $1.8\cdot10^{19}$).
- Numbers ending in 0 (except 0) are never palindromes.
