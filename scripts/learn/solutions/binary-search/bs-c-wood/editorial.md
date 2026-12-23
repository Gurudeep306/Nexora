## Intuition
Lowering the saw only cuts more wood, so the wood collected at height H falls as H rises. "Do I get at least m metres at height H?" is yes for low H and no for high H: binary search the last yes.

## Approach
Search H in [0, max(h)] with the last-true template (mid rounds up). check(H) = Σ max(0, hᵢ − H) ≥ m. At H = 0 we collect every tree, which is at least m, so the answer exists.

For trees 20 15 10 17 and m = 7: H = 15 gives 5 + 0 + 0 + 2 = 7; H = 16 gives 4 + 1 = 5. The answer is 15.

## Why it works
Each term max(0, hᵢ − H) is non-increasing in H, so the total is too, and the good heights form a prefix of [0, max(h)]. The last-true template returns its last element; mid rounds up so lo = mid always shrinks the range.

## Complexity
O(n log(max h)): about 30 checks of O(n). O(n) memory.

## Pitfalls
- The wood total reaches 2·10¹⁴: use 64-bit integers.
- Round mid up, or the loop can stall with hi = lo + 1.
