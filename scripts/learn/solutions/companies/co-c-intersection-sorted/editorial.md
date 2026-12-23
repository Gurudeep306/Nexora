## Intuition
Walk both sorted lists together, like the merge step of merge sort. Equal heads are a common value: take it and move both. Otherwise the smaller head cannot match anything further in the other list, so move past it.

## Approach
`i = j = 0`. While both have values: `a[i] == b[j]` → output, i++, j++; `a[i] < b[j]` → i++; else j++. Print NONE if nothing was output.

Example: `1 2 2 3 5` and `2 2 2 5` → 2, 2, 5.

## Why it works
Each match uses one copy from each list, so a value appears min(count in a, count in b) times. A smaller head is smaller than every remaining value of the other list, so it has no partner.

## Complexity
O(n + m) time, O(1) extra memory.

## Pitfalls
- Using a set loses the repeats.
- When one list is much shorter, binary search of each of its values into the other is O(m log n); worth saying in the round.
