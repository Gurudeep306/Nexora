## Intuition
When items can be cut, only value per kilo matters: every kilo of the bag should hold the most valuable material available. So take items in order of v/w, highest first, and cut the last one to fit.

## Approach
Sort by v/w descending, comparing `v₁·w₂ > v₂·w₁` to avoid floating point. Take whole items while they fit, adding their values to an integer S. The first item that does not fit is taken partly: `take = W_left` kilos are worth `v·take / w`. The answer is `(S·w + v·take) / w`; divide both by their gcd and print `p/q`, or `p` when q = 1.

Example: (10, 60), (20, 100), (30, 120), W = 50. Rates 6, 5, 4. Take the first two (160), then 20 of 30 kilos of the third: 160 + 80 = 240.

## Why it works
Exchange argument: if a solution holds some kilos of a lower-rate item while a higher-rate item is not fully taken, swapping an equal weight raises the value (or keeps it on ties). So an optimal bag fills by rate order, which is what the greedy does. Only the last item is cut, so the answer has denominator w of that item.

## Complexity
$O(n \log n)$ time, $O(n)$ space.

## Pitfalls
- Compare rates by cross-multiplication (at most 10⁸), not with doubles.
- If everything fits, the answer is just the sum of values.
- S·w reaches 10¹³: use 64-bit.
