## Intuition
Whether an activity is allowed today depends only on yesterday's activity. So the state needs that fact: `best[d][x]` = the most happiness over days 1 … d if day d's activity is x.

## Approach
For each day, from yesterday's three values:
- `swim = a + max(hike', read')`
- `hike = b + max(swim', read')`
- `read = c + max(swim', hike')`
(primes are yesterday's values, all 0 before day 1). Print the largest of the three after the last day.

10 40 70 / 20 50 80 / 30 60 90: day 1 → 10 40 70; day 2 → 90 120 120; day 3 → 150 180 210. Answer 210.

## Why it works
A best plan ending with activity x on day d did something else on day d − 1, and its first d − 1 days must be a best plan ending with that other activity. Taking the better of the two allowed predecessors is therefore exact, and the answer ends with one of the three.

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- Picking the best activity each day greedily fails when the same one is best two days running.
- Update all three from the old values: compute the new triple before overwriting.
