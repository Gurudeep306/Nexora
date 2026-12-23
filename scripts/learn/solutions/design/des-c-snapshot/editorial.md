## Intuition
Copying the whole array at every `snap` costs O(n) each time. Most cells do not change between snapshots, so store only the changes: for each cell, a list of `(snapshot id, value)` pairs. To read a cell at snapshot s, find the last change made at or before s.

## Approach
- `snap_id = 0`; every cell starts with `[(−1, 0)]` (value 0 before any snapshot).
- `set i v`: if cell i's last change has id `snap_id`, overwrite it; else append `(snap_id, v)`.
- `snap`: print `snap_id`, then add one.
- `get i s`: binary search cell i's list for the last pair with id ≤ s; print its value.

## Why it works
A `set` between snapshot s − 1 and snapshot s is recorded under id s, the snapshot that will see it. Each list is sorted by id and has at most one pair per id, so the last pair with id ≤ s is the value the cell held when snapshot s was taken.

## Complexity
`set` and `snap` $O(1)$, `get` $O(\log)$; memory $O(n + \text{sets})$.

## Pitfalls
- Several sets before one snap: keep only the last (overwrite, do not append).
- Cells never set read as 0: start each list with `(−1, 0)`, or treat "no pair" as 0.
