## Intuition
Suppose [0, c] is already covered. The next clip must start at or before c (otherwise a gap appears). Among those, the one reaching farthest is best: anything another clip covers next, it covers too.

## Approach
Sort clips by start. `covered = 0`. Repeat while `covered < T`: scan every clip with `start ≤ covered` (a pointer that only moves forward), remember the farthest end `best`. If `best == covered`, no clip crosses `covered`: print −1. Otherwise `covered = best`, one more clip.

## Why it works
Greedy stays ahead: after r clips greedy covers [0, gᵣ] and any other cover of r clips covers at most [0, oᵣ] with oᵣ ≤ gᵣ, by induction (the other's next clip starts ≤ oᵣ ≤ gᵣ, so greedy could take it too, and greedy takes the farthest end). So greedy reaches T no later than any cover.

## Complexity
$O(n \log n)$ for the sort; the scan is $O(n)$ because the pointer never goes back.

## Pitfalls
- A clip like [0, 0] covers nothing new; the `best == covered` check catches the stuck case.
- T can be reached exactly: stop when `covered ≥ T`.
