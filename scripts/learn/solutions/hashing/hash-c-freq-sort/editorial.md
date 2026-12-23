## Intuition
Count the 26 letters, then order the letters by (count descending, letter ascending) and write each one out count times.

## Approach
1. `cnt[c]` for each letter.
2. Sort the letters that occur by the order above (only 26 of them, so this is tiny).
3. Append each letter `cnt[c]` times.

"tree": e→2, r→1, t→1, so e e r t → "eert".

## Why it works
Equal letters are written together, and blocks appear in exactly the requested order.

## Complexity
O(n + 26 log 26) time, O(n) for the output.

## Pitfalls
- Build the answer with a string builder, not repeated `s = s + c` (quadratic in some languages).
- Ties are alphabetical, so "cccaaa" becomes "aaaccc".
