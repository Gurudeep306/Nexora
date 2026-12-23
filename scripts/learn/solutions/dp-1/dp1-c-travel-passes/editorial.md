## Intuition
Let `best[d]` be the least cost to cover every travel day up to day d. On a day without travel nothing is needed: `best[d] = best[d − 1]`. On a travel day, some pass covers day d; think of it as the pass that **ends** the coverage at d. A 1-day pass costs p<sub>1</sub> on top of `best[d − 1]`; a 7-day pass covering days d − 6 … d costs p<sub>7</sub> on top of `best[d − 7]`; a 30-day pass, p<sub>30</sub> on top of `best[d − 30]`.

## Approach
`best[0] = 0`; for d = 1 … last travel day apply the rule above, clamping negative days to 0. Print `best[last]`.

Days 1 4 6 7 8 20, prices 2 7 15: a 1-day pass on day 1, a 7-day pass for days 4 … 10, a 1-day pass on day 20. Total 11.

## Why it works
In a cheapest plan, look at the pass that covers day d and started latest. Everything before its start is covered by a cheapest plan up to that day. Buying a pass so that it ends exactly at d is never worse than one that starts earlier and ends later, since days after d are handled by later steps.

## Complexity
$O(D)$ time and memory, with D ≤ 365.

## Pitfalls
- A 7-day pass can be the cheapest even for two travel days if p<sub>1</sub> is large: compare all three every travel day.
- Clamp d − 7 and d − 30 at 0.
