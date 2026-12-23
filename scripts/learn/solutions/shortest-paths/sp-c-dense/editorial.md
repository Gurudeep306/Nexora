## Intuition
A heap makes each Dijkstra step cost about log m, which pays off when there are few roads. With a full table of up to n² roads, the heap would hold up to n² entries. The original 1959 version of Dijkstra is better here: scan all n towns to find the closest unfinished one, then relax its whole row. That is n scans of n, so O(n²), which is as fast as just reading the table.

## Approach
Keep `d` and a `used` flag. Repeat n times: pick the unused town u with the smallest finite `d[u]` (stop if none), mark it used, and for every v with a road `a[u][v] ≥ 0`, try `d[v] = min(d[v], d[u] + a[u][v])`.

## Why it works
It is the same greedy as heap Dijkstra: the closest unfinished town is final because roads are non-negative (zero-length roads are fine). Only the way of finding that town changes.

## Complexity
$O(n^2)$ time and the $O(n^2)$ table in memory.

## Pitfalls
- Treating -1 as a road of length -1.
- Treating 0 as "no road": zero-length roads are real.
- Heap Dijkstra on n² edges still works but is slower by a log factor and uses much more memory.
