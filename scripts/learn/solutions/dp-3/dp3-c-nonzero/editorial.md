## Intuition
N has up to 100 digits, so read it as text. Walk its digits; going below N's digit at a position frees the tail. A free tail of length t with exactly k non-zero digits has a closed count: choose which k positions are non-zero, `C(t, k)`, and give each one of 9 digits, `9^k`. Since K ≤ 3, k is small and the numbers stay small.

## Approach
- `used` = non-zero digits in N's prefix so far.
- At position i with `tail` digits after it, for each digit d below N's digit: the tail needs `k = K − used − (d ≠ 0)` non-zero digits; if `0 ≤ k ≤ tail`, add `C(tail, k) · 9^k`.
- Add N's digit to `used` if it is non-zero; stop once `used > K`.
- At the end, N itself counts when `used = K`.

Numbers shorter than N are the strings with leading zeros; zeros don't count as non-zero digits, and 0 itself has none, so with K ≥ 1 it is never counted.

## Why it works
Every number from 0 to N, padded with leading zeros to N's length, either equals N or first goes below N at one position; there its tail is free and the formula counts the tails with the right number of non-zero digits. The groups don't overlap, so the sum is exact.

## Complexity
$O(L \cdot 10)$ for L ≤ 100 digits.

## Pitfalls
- N does not fit any integer type: keep it as a string.
- `C(99, 3) · 9³` is about 1.1 · 10⁸, and the total stays far below 2⁶³; no big numbers are needed.
- Compute `C(t, k)` directly for k ≤ 3 instead of factorials, which overflow.
