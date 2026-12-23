## Intuition
Count digit d **position by position**. Fix a place value p (1, 10, 100, …) and ask: among 1…N, how many numbers have digit d in this place? Split N around the place into `high` (digits above), `cur` (the digit at the place) and `low` (digits below). The numbers with d here are counted by choosing what goes above and below.

## Approach
For each p = 1, 10, 100, … while p ≤ N: `high = N / (10p)`, `cur = (N / p) mod 10`, `low = N mod p`.
- d ≥ 1: the digits above can be 0 … high − 1 with any p endings (`high · p`), plus, with the digits above equal to high: p more if `cur > d`, `low + 1` if `cur = d`, none if `cur < d`.
- d = 0: a 0 in this place needs a non-zero digit above it, so the digits above run over 1 … high instead: replace high by high − 1 (stop when high = 0), then the same rule with "cur > 0" gives p and "cur = 0" gives low + 1.

N = 13, d = 1: place 1 gives 1 · 1 + 1 (the numbers 1 and 11); place 10 gives 0 + (3 + 1) (10…13). Total 6.

## Why it works
Each written digit d sits in exactly one place of one number, so summing over places counts each once. In a place, a number ≤ N with d there is fixed by its digits above and below; the case split says how many such choices stay ≤ N. Leading zeros are not written, which is why d = 0 needs a non-zero prefix.

## Complexity
$O(19)$ per query.

## Pitfalls
- `10p` overflows a signed 64-bit integer when p = 10¹⁸: use unsigned arithmetic, or compute `high` as `N / p / 10`.
- Don't count leading zeros for d = 0.
- The total for N = 10¹⁸ is about 1.8 · 10¹⁸, still inside a signed 64-bit integer.
