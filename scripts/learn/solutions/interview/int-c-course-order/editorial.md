## Intuition
Rules "a before b" form a directed graph; an order that obeys all of them is a **topological order**, and one exists exactly when the graph has no cycle. Kahn's algorithm repeatedly takes a course with no unfinished prerequisites. To get the smallest order in dictionary order, always take the **smallest** such course: keep the ready courses in a min-heap.

## Approach
1. Count each course's prerequisites (in-degree).
2. Put every course with in-degree 0 in a min-heap.
3. Pop the smallest, append it to the answer, and lower the in-degree of each course it unlocks; any that reach 0 join the heap.
4. If fewer than n courses were taken, some courses wait on each other in a cycle: print `-1`.

Example: rules 1→2, 3→2, 2→4. Ready: {1, 3}. Take 1, then 3 (2 still waits on 3), then 2, then 4.

## Why it works
A course is popped only when all its prerequisites are already in the answer, so every rule holds. Choosing the smallest ready course at each step is optimal for dictionary order: any valid order must start with some ready course, and a smaller first element wins no matter what follows; the same argument repeats on the rest. If a cycle exists, none of its courses ever reaches in-degree 0, so the count falls short.

## Complexity
O((n + m) log n) time for the heap, O(n + m) memory.

## Pitfalls
- A plain queue gives *a* valid order, not the smallest one.
- Repeated rules (the same "a b" twice) must count twice in the in-degree and be removed twice; adjacency lists handle this naturally.
