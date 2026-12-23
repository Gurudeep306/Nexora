## Intuition
Water sits in a dip: a low floor with a higher wall on each side. Keep a stack of bars with falling heights. When a taller bar arrives, the bar on top is a floor, the bar under it is the left wall, and the new bar is the right wall. Fill that layer.

## Approach
For each `i`: while the top is lower than `a[i]`, pop it as `floor`. If the stack is now empty there is no left wall; stop. Otherwise the left wall is the new top: add `(min(a[left], a[i]) − a[floor]) × (i − left − 1)`. Push `i`.

## Why it works
The water is counted in horizontal layers. Each pop fills exactly one layer between the nearest walls taller than the floor, from the floor's height up to the lower wall. Lower layers were filled by earlier pops, so no unit is counted twice, and every trapped unit lies in some layer.

## Complexity
$O(n)$ time and memory. (Two pointers or prefix maxima also give $O(n)$; the stack version counts by layers.)

## Pitfalls
- Forgetting to stop when no left wall exists.
- Using the floor's width only (1) instead of the gap `i − left − 1`.
- 64-bit sums.
