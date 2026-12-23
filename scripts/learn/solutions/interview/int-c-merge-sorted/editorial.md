## Intuition
Concatenating and sorting is O((n + m) log(n + m)). Both lists are already sorted, so the next smallest value overall is always at the **front of one of the two lists**. Compare the two fronts, take the smaller, advance that pointer.

## Approach
i = j = 0. While both lists have values left, output the smaller of a[i] and b[j] (take a[i] on ties) and advance its pointer. Then output whatever remains of either list.

Example: `1 4 9` and `2 3 9 10` → `1 2 3 4 9 9 10`.

## Why it works
Invariant: the output so far holds the smallest values of both lists in order, and every value left is at least as large as the last one written. The smaller front is the smallest remaining value, since each list is sorted. When one list runs out, the other's remainder is already in order.

## Complexity
O(n + m) time, O(n + m) for the output.

## Pitfalls
- An empty list (n = 0 or m = 0): its input line is blank, so read numbers as tokens, not line by line.
- Don't forget to copy the leftovers after the main loop.
