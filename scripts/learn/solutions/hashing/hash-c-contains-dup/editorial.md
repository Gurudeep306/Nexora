## Intuition
Comparing every pair is O(n²). Instead remember what you have seen: a set answers "seen before?" in O(1) on average.

## Approach
Walk the array. For each value, if it is already in the set, print YES and stop; otherwise add it. If the walk ends, print NO.

## Why it works
When the second copy of any repeated value is reached, the first copy is already in the set, so the check fires. If no value repeats, no check ever fires.

## Complexity
O(n) expected time, O(n) memory. (Sorting and comparing neighbours is O(n log n) with O(1) extra memory, also fine.)

## Pitfalls
- Values are up to 10⁹ in absolute value, so you cannot index an array by them.
- Comparing only neighbours works only after sorting.
