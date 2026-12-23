## Intuition
Count `f(N)` = numbers in [0, N] with no twin digits, and answer `f(B) − f(A − 1)`. The only thing a digit must know about the past is the digit just before it. And once a free tail starts, each free digit has exactly 9 choices (anything but its left neighbour), so a free tail of length t has 9ᵗ fillings: no table needed.

## Approach
`f(N)`, with N having L digits:
1. Shorter numbers: the number 0, plus for each length ℓ < L, `9^ℓ` numbers (first digit 1–9, then 9 choices each).
2. Same length: walk N's digits. At position i, for each digit d smaller than N's digit (d ≥ 1 at the first position) that differs from N's previous digit, add `9^tail`.
3. If N's digit equals N's previous digit, stop: every later number would carry this twin. If the walk finishes, N itself counts.

## Why it works
Numbers of length L that are ≤ N split by the first position where they go below N, exactly as in every digit DP. Before that position they copy N, which has no twin so far (or we stopped). At that position the digit d is checked against N's previous digit, and after it each digit only has to avoid its own neighbour: 9 choices each, whatever came before.

## Complexity
$O(19 \cdot 10)$ per query.

## Pitfalls
- 0 counts as a number with no twin digits, and A can be 0; f(−1) = 0.
- The first digit cannot be 0 for a number of full length; shorter numbers are counted separately.
- 9¹⁸ ≈ 1.5 · 10¹⁷ and the totals stay under 10¹⁸, so 64 bits are enough.
