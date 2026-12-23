## Intuition
In any best answer, each office serves a block of consecutive villages, and for one block the best place is its **median** village. So this is "split n sorted villages into k blocks" with a cost per block, exactly the shape of the divide and conquer optimisation: `dp[d][i] = min over j < i of dp[d−1][j] + cost(j, i)`.

## Approach
1. Prefix sums P of the positions. The cost of villages j … i − 1 with the office at the median m = ⌊(j + i − 1) / 2⌋ is
   `x[m]·(m − j) − (P[m] − P[j]) + (P[i] − P[m+1]) − x[m]·(i − 1 − m)`, computed in $O(1)$.
2. Fill k rows with divide and conquer: for the middle i, scan the allowed j range, record the best j, and pass the two halves the ranges on each side of it.
3. Answer: row k at n.

## Why it works
The sum of distances to a point is smallest at a median, and with offices placed, each village uses its nearest one, which splits the sorted villages into consecutive blocks. The block cost satisfies the quadrangle inequality, so the best split point is monotone in i, which is what divide and conquer needs.

## Complexity
$O(k \cdot n \log n)$: about 2 · 10⁶ cost evaluations.

## Pitfalls
- Offices may stand at whole-number positions anywhere, but a village position is always a median, so no other positions need trying.
- With an even block both middle villages are medians; either gives the same cost.
- Use 64-bit sums; positions up to 10⁶ times 3000 villages reach 3 · 10⁹.
