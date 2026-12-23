## Intuition
At speed k a pile of p bananas takes ⌈p / k⌉ hours, and the total hours only fall as k grows. So "can speed k finish within h hours?" is no for small k and yes from some point: binary search the first yes.

## Approach
Search k in [1, max(p)]: speed max(p) finishes every pile in one hour, and n ≤ h, so it always works. Use the first-true template with check(k) = Σ ⌈p / k⌉ ≤ h, computing ⌈p / k⌉ as (p + k − 1) / k.

For piles 3 6 7 11 and h = 8: k = 4 needs 1 + 2 + 2 + 3 = 8 hours; k = 3 needs 10. The answer is 4.

## Why it works
Each ⌈p / k⌉ is non-increasing in k, so the total is too, and the yes answers form a suffix of [1, max(p)]. The template returns its first element.

## Complexity
O(n log(max p)): about 30 checks of O(n). O(n) memory.

## Pitfalls
- The total hours reach 2·10¹⁴: use 64-bit integers.
- Integer ceiling: (p + k − 1) / k, not floating-point division.
- Speeds above max(p) never help, so do not search beyond it.
