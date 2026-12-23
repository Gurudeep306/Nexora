## Intuition
With W up to $10^9$, a table over capacity is impossible. But the total worth is at most 100 · 1000 = $10^5$. Swap the roles: `least[x]` = the smallest total weight of a set whose worth is exactly x. Then the answer is the largest x with `least[x] ≤ W`.

## Approach
`least[0] = 0`, every other entry infinity. For each item (w, v): for x from the total worth **down** to v, `least[x] = min(least[x], least[x − v] + w)`. Finally scan x from the top and print the first x with `least[x] ≤ W`.

## Why it works
This is the same 0/1 recurrence with the axes swapped: a lightest set of worth x either skips the item or contains it, and then the rest is a lightest set of worth x − v among earlier items. Downward order uses each item once. Any set that fits has some worth x with weight ≥ least[x], so the largest feasible x is the answer.

## Complexity
$O(n \cdot V)$ time, $O(V)$ memory, with V the total worth ≤ $10^5$.

## Pitfalls
- Weights add up to $10^{11}$: use 64-bit integers, and an infinity well above that.
- Choose the DP axis by which number is small: this is the standard way around a huge capacity.
