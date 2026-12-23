## Intuition
Let `best[i]` be the largest product of a split of i into at least two parts. Choose the first part j (1 ≤ j < i). The rest, i − j, is either kept whole or split further, whichever gives the bigger product: `max(i − j, best[i − j])`.

## Approach
`best[1] = 1` (only used as "the rest"). For i = 2 … n: `best[i] = max over j of j · max(i − j, best[i − j])`. Print `best[n]`.

n = 10: best = 1, 1, 2, 4, 6, 9, 12, 18, 27, 36 (3 + 3 + 4).

## Why it works
Every split into at least two parts has a first part j and a rest; the rest is either one part (i − j) or a split of i − j into at least two parts, whose best product is best[i − j]. All cases are covered, and the products multiply, so the best overall uses the best rest.

## Complexity
$O(n^2)$ time, $O(n)$ memory. (Math shows that using as many 3s as possible is optimal, but the DP needs no proof.)

## Pitfalls
- "At least two parts" matters: for n = 2 the answer is 1·1 = 1, not 2. That is why the rest may stay whole but i itself may not.
- 3<sup>19</sup> · … fits in 64 bits for n ≤ 58, not in 32 bits.
