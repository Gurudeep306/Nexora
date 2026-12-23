## Intuition
Checking every pair within distance k costs O(n·k), up to 4·10¹⁰. For index j, the only earlier copy that matters is the **latest** one: if the nearest copy is more than k away, all earlier ones are farther still.

## Approach
Keep a map from value to the last index where it appeared. For each j: if a[j] was seen and `j − last[a[j]] ≤ k`, print `YES`. Then set `last[a[j]] = j`. If the scan ends, print `NO`.

Example: `4 7 1 4 9 1`, k = 2. The two 4s are 3 apart and the two 1s are 3 apart: `NO`. With k = 3: `YES`.

## Why it works
For a fixed j, the closest earlier equal value has the largest index below j, which is exactly what the map holds. If any suspicious pair (i, j) exists, the pair (last copy, j) is at least as close, so it is found.

## Complexity
O(n) expected time, O(n) memory. (A sliding set of the last k values works too, using O(k) memory.)

## Pitfalls
- k = 0 never gives `YES`: two different indexes are at least 1 apart.
- Update the last index even after a far-away match, or a later close repeat is missed.
