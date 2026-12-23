## Intuition
A run x, x + 1, …, x + L − 1 has a clear **start**: x − 1 is missing. If we only start counting at starts, each run is counted once.

## Approach
1. Put all values in a set S.
2. For each x in S with x − 1 ∉ S: count L = 1 and grow while x + L ∈ S.
3. The answer is the largest L.

For 100 4 200 1 3 2: starts are 100, 200 and 1; from 1 the run is 1, 2, 3, 4 (length 4).

## Why it works
Every maximal run has exactly one start, and the inner walk from that start visits exactly that run. So the longest walk is the longest run.

## Complexity
Each value is visited by at most one inner walk (the walk of its run's start), so the total work is O(n) expected.

## Pitfalls
- Without the start check the input 1, 2, …, n costs O(n²).
- Duplicates do not lengthen a run: loop over the set, not the array.
