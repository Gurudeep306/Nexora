## Intuition
Sort the cars from the one nearest the target to the farthest. Work out the time each would need alone: `(target − pos) / speed`. A car that would arrive **no later** than the fleet in front catches it and joins it. A car that needs **more** time starts a new, slower fleet.

## Approach
Sort by position, descending. Keep a stack of fleet arrival times (or just the last one). For each car, if its time is greater than the top's, push it as a new fleet; otherwise it merges. The answer is the stack size.

## Why it works
A car can never pass the fleet ahead, so the fleet's arrival time is the time of its slowest leader. A car behind with a smaller or equal time would reach the target first if alone, so it must catch the fleet before (or at) the target. So the fleet times on the stack strictly increase from the front fleet to the back one.

## Complexity
$O(n \log n)$ for sorting, then $O(n)$.

## Pitfalls
- Comparing times with floating point: compare `(target − p₁) · s₂` with `(target − p₂) · s₁` in 64-bit integers instead.
- Sorting the wrong way: start from the car nearest the target.
- Treating "arrive at the same moment" as two fleets.
