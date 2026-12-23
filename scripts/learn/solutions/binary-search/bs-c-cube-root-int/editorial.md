## Intuition
The question "is r³ ≤ x?" is yes for small r and no from some point on. The answer is the last yes, so search r directly on integers and never touch floating point.

## Approach
Search r in [0, 10⁶] (10⁶ cubed is 10¹⁸, the largest x). This is the last-true template: while lo < hi, mid = lo + (hi − lo + 1) / 2 (rounding up); if mid³ ≤ x then lo = mid, else hi = mid − 1. Print lo.

For x = 26: 2³ = 8 ≤ 26 and 3³ = 27 > 26, so the answer is 2.

## Why it works
Invariant: the answer is in [lo, hi]. A yes at mid means mid and everything smaller work, so the answer is at least mid; a no means mid and everything larger fail. mid rounds up, so lo = mid always makes progress, and the range ends on the last r with r³ ≤ x.

## Complexity
About 20 steps per query, O(1) memory.

## Pitfalls
- cbrt or pow(x, 1/3) in doubles gives 99999.99999 for x = 10¹⁵ and rounds down to the wrong answer.
- mid must round up in the last-true template, or lo = mid can loop forever.
- r³ up to 10¹⁸ needs 64 bits, and BigInt in JavaScript.
