## Intuition
B can be 10¹⁸, so we cannot look at every number. Count `f(N)` = numbers in [0, N] with digit sum S, then answer `f(B) − f(A − 1)`. To count up to N, walk N's digits from the left. At each position, choosing a **smaller** digit than N's frees every later digit: the rest can be anything, so only how much sum is still needed matters.

## Approach
1. `W[t][s]` = strings of t digits (0–9 each) with sum s: `W[0][0] = 1`, `W[t][s] = Σ_{d=0..9} W[t−1][s−d]`. Only t ≤ 18 is needed.
2. `f(N)`: let `used` be the digit sum of N's prefix so far. At position i, with `tail` digits after it, for every d below N's digit add `W[tail][S − used − d]` (when that is between 0 and 9 · tail). Then add N's digit to `used` and go on; stop early once `used > S`.
3. At the end, N itself counts if `used == S`.

Example: f(253) for S = 7 adds the numbers 0xx and 1xx with the right sum, then 20x–24x, then 250–252, then checks 253.

## Why it works
Every number x ≤ N, written with N's length (leading zeros allowed), either equals N or first differs from N at one position i, where its digit is smaller. Those groups do not overlap, and inside a group the tail is free, so `W` counts it exactly. Leading zeros don't change a digit sum, so shorter numbers are counted correctly too.

## Complexity
The table costs $19 \cdot 163 \cdot 10$ once. Each query walks 19 digits with 10 choices: $O(q \cdot 190)$.

## Pitfalls
- `f(A − 1)` with A = 1 is f(0) = 0 here, because S ≥ 1.
- `W[19][·]` can reach 10¹⁹ and overflow 64 bits; a tail is at most 18 digits, so don't build row 19.
- The sum of a 19-digit N is at most 1 + 9 · 18, so cap the table at 171 and skip larger needs.
