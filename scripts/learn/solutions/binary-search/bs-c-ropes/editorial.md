## Intuition
A shorter piece length lets every rope give more pieces, so "can we cut k pieces of length ℓ?" is yes for small ℓ and no for large ℓ. The best length is the boundary, found by bisection on real numbers.

## Approach
lo = 0, hi = max(L). Repeat 100 times: mid = (lo + hi) / 2; count Σ ⌊Lᵢ / mid⌋; if the count is at least k then lo = mid, else hi = mid. Print lo with 6 decimals.

For ropes 802 743 457 539 and k = 11 the answer is 200.5: 4 + 3 + 2 + 2 = 11 pieces.

## Why it works
Invariant: length lo works (or is 0) and length hi does not, so the best length stays in [lo, hi]. 100 halvings make the interval far smaller than the 6 printed decimals, so printing lo shows the answer.

## Complexity
O(100 · n), O(n) memory.

## Pitfalls
- The piece count for a tiny mid is huge: use 64-bit integers for it.
- Pieces cannot be glued: each piece comes from one rope, which is why each rope contributes ⌊Lᵢ / mid⌋ on its own.
