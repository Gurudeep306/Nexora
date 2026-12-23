## Intuition
Heavy, short jobs should go early: they cost a lot per minute of waiting and delay others little. The exact rule comes from swapping two neighbours.

## Approach
Put job i before job j when `t_i · w_j < t_j · w_i` (Smith's rule: smallest t/w first). Sort with that comparison, then add `w · finish` for each job.

## Why it works
Swap neighbours i, j that start at time s. Before: cost wᵢ(s + tᵢ) + wⱼ(s + tᵢ + tⱼ). After: wⱼ(s + tⱼ) + wᵢ(s + tⱼ + tᵢ). The difference (before − after) is tᵢwⱼ − tⱼwᵢ, and nobody else changes. So i should come first exactly when tᵢwⱼ < tⱼwᵢ; any other order has an improving or neutral swap. Ties (equal ratios) give the same cost either way, so the total is unique.

## Complexity
$O(n \log n)$.

## Pitfalls
- Compare by cross-multiplying integers, never with floating-point ratios.
- The total reaches about 10¹⁶: 64-bit.
