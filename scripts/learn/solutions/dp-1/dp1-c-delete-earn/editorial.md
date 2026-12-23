## Intuition
If you take one copy of x, you might as well take every copy of x: nothing else is lost. So the choice is per value: take value x (earning x · count(x)) or not, and you may not take both x and x + 1. Lay the values out in a row 1, 2, 3, …; that is exactly the house robber on a street where house x holds `gain[x] = x · count(x)`.

## Approach
Build `gain[1..max]`, then run the robber: `prev2, prev1 = prev1, max(prev1, prev2 + gain[x])` for x = 1 … max. Print `prev1`.

2 2 3 3 3 4: gain = 0, 4, 9, 4 at values 1 … 4. Robber: take 3 → 9 (taking 2 and 4 gives 8).

## Why it works
Choosing values with no two consecutive, to maximise the total gain, is exactly the robber's problem on the array gain. Picking all copies of a chosen value is optimal because picking x removes x − 1 and x + 1 whatever the count.

## Complexity
$O(n + V)$ time and $O(V)$ memory, V = largest value ($10^4$).

## Pitfalls
- Values that never appear have gain 0: they are like empty houses and still separate their neighbours correctly.
- Sums reach $2 \cdot 10^9$: use 64-bit integers.
