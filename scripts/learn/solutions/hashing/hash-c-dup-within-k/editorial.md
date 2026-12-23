## Intuition
For each value we only care about its **most recent** position: if any earlier copy is within distance k, the most recent one is.

## Approach
Keep a map `last[value] = latest index`. At index i with value x: if x is in the map and i − last[x] ≤ k, print YES. Then set last[x] = i. Print NO at the end.

## Why it works
For a fixed x, the closest earlier copy to i is the latest one, so checking only `last[x]` loses nothing. Every pair (j, i) with j < i is considered when the walk reaches i.

## Complexity
O(n) expected time, O(n) memory. (A sliding-window set of the last k values also works.)

## Pitfalls
- Update `last[x]` even when the distance is too large, or later copies are compared with a stale, farther index.
- k = 0 always gives NO (the indices must differ).
