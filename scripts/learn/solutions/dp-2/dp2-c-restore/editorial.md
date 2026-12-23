## Intuition
Read from the end of a list: the first number of the list starts at position 0 and ends somewhere, and after it comes a list for the rest of the digits. So count, for every suffix, how many lists it can be. A number has at most as many digits as k, so only a few end positions need trying.

## Approach
`ways[n] = 1` (the empty rest). For i from n − 1 down to 0:
- if `s[i] = 0`, `ways[i] = 0` (no number starts with 0);
- otherwise build the number digit by digit from i, up to the length of k, stop once it exceeds k, and add `ways[j + 1]` for every end j it allows.

Print `ways[0]` mod M.

"1317", k = 2000: 1317, 131|7, 13|17, 13|1|7, 1|317, 1|31|7, 1|3|17, 1|3|1|7: 8.

## Why it works
Each list is decided by its first number and the list after it, and different first numbers give different lists. A number starting with 0 is never allowed, and one larger than k never is, so the sum counts exactly the valid lists.

## Complexity
$O(n \cdot D)$ with D ≤ 10 digits, $O(n)$ memory.

## Pitfalls
- A 0 inside a number is fine (10, 105); only a leading 0 is not.
- Numbers of 10 digits overflow 32-bit integers: build them in 64 bits.
