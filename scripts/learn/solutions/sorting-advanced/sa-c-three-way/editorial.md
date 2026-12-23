## Intuition
A two-way partition puts values equal to the pivot on one side, and with many duplicates quick sort degrades. A three-way partition gathers every copy of the pivot into one middle zone, which is final at once.

## Approach
Follow Dijkstra's loop with v = a[0]: lt marks the end of the "< v" zone, gt the start of the "> v" zone, and i scans. A smaller value swaps to lt (both lt and i advance), a bigger value swaps to gt (gt moves left, i stays), an equal value is skipped. Print lt, gt and the array.

For 3 1 2: 3 is equal (i moves), 1 is smaller (swap with a[0]: 1 3 2), 2 is smaller (swap with a[1]: 1 2 3). lt = 2, gt = 2.

## Why it works
Invariant: a[0..lt − 1] < v, a[lt..i − 1] = v, a[gt + 1..n − 1] > v, and a[i..gt] is unchecked. Each step checks one value and restores the invariant. The value swapped in from gt is unchecked, which is why i does not move then.

## Complexity
O(n) time and O(1) extra memory, one pass.

## Pitfalls
- The loop runs while i ≤ gt.
- The exact output depends on these swaps; follow the statement's order of cases.
