## Intuition
Taking the richest houses greedily fails (5 9 6: greedy takes 9, but 5 + 6 = 11). Decide house by house instead. Let `best[i]` be the most money from the first i houses. For house i there are two choices: skip it (`best[i − 1]`) or take it, which forbids house i − 1 (`best[i − 2] + a[i]`).

## Approach
`best[0] = 0`, `best[1] = a[1]`, then `best[i] = max(best[i − 1], best[i − 2] + a[i])`. Only the last two values are kept: `prev2, prev1 = prev1, max(prev1, prev2 + x)`.

2 7 9 3 1: best = 0, 2, 7, 11, 11, 12.

## Why it works
In the best plan for the first i houses, house i is either robbed or not. If not, the plan is a best plan for i − 1 houses; if yes, house i − 1 is untouched and the rest is a best plan for i − 2 houses. The larger of the two covers both cases.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- "Take every other house" is wrong too: 2 1 1 2 → 4 by houses 1 and 4.
- The sum can reach $10^9$; it fits in 32 bits here, but use 64 if limits grow.
