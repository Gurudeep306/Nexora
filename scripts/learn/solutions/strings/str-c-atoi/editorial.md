## Intuition
Parse like a person reading a number: skip the blanks, note the sign, then build the value digit by digit with `value = value × 10 + digit`, stopping at the first non-digit.

## Approach
1. `i` skips spaces. 2. If `s[i]` is `+` or `-`, record the sign and step. 3. While `s[i]` is a digit: `value = value × 10 + (s[i] − '0')`; as soon as `value` passes $2^{31}$, cap it there (more digits cannot bring it back). 4. Apply the sign and clamp to $[-2^{31}, 2^{31}-1]$.

## Why it works
`value × 10 + d` is how decimal notation is defined, read from the left. Capping early keeps the number small enough for a 64-bit integer however many digits follow, and any capped value clamps to the same limit.

## Complexity
Time $O(n)$, space $O(1)$.

## Pitfalls
- `"+-12"` is 0: only one sign is allowed.
- Without the cap, 200 digits overflow even a 64-bit integer.
- `-2147483648` is in range; `2147483648` clamps to `2147483647`.
