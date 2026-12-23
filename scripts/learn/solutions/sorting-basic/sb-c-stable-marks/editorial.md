## Intuition
"Equal marks stay in input order" is the definition of a stable sort. Either use one, or make any sort behave stably by breaking ties with the original index.

## Approach
Sort by marks, descending.

- Python `sort`, Java `List.sort` / `Collections.sort` and JavaScript `sort` are stable: a key on marks is enough.
- C++: `stable_sort`.
- C: `qsort` is not stable, so compare (−marks, index).

For riya 80, aman 90, zoya 80, bo 70, kai 90: aman 90, kai 90, riya 80, zoya 80, bo 70.

## Why it works
A stable sort never reorders items that compare equal. Adding the index as a final key makes every pair compare unequal, and among equal marks the smaller index (earlier input) comes first, which is the same result.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- C++ `std::sort` and C `qsort` may reorder equal marks.
