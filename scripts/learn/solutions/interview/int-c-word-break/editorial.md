## Intuition
Trying every way to cut the text is exponential (`aaaa…ab` with words `a`, `aa` explodes). But the question about the rest of the text depends only on **where** it starts, not on how you got there. So remember, for each prefix, whether it can be cut.

## Approach
`ok[0] = true`. For each end i from 1 to n, try every word length L up to the longest word: if `ok[i−L]` and `text[i−L..i)` is in the dictionary set, `ok[i] = true`. Print `ok[n]`.

Example: `indiawins` with {win, india, wins}: ok[5] (india), then ok[9] (wins) → YES.

## Why it works
A prefix of length i can be cut exactly when its last piece is some dictionary word of length L and the prefix before it (length i − L) can be cut. The loop checks every possible last piece, and shorter prefixes are already decided, so by induction each `ok[i]` is right.

## Complexity
O(n · L) substring checks with L ≤ 20, each O(L) to hash: about 2·10⁶ letter steps. O(n) memory plus the dictionary.

## Pitfalls
- Plain recursion without memory times out on `aaaa…ab`.
- Looping over all earlier positions instead of word lengths makes it O(n²).
