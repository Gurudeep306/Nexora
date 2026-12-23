## Intuition
The smallest value not yet written must be the front of some list, because each list is sorted. So keep only the k fronts in a min-heap: popping gives the next output value, and the list it came from offers its next value in its place.

## Approach
1. Push (first value, list, position 0) for every non-empty list.
2. Pop the smallest entry, write its value, and push the next value of the same list if there is one.
3. Repeat until the heap is empty.

For lists `1 4 7`, `2 5 8 9`, `0 3 6`, the heap starts with 1, 2, 0; popping 0 brings in 3, popping 1 brings in 4, and so on.

## Why it works
Invariant: the heap holds exactly the first unwritten value of every list that still has values. Each list's front is its smallest unwritten value, so the heap's minimum is the smallest unwritten value overall, which is the correct next output.

## Complexity
Every value is pushed and popped once on a heap of at most k entries: O(N log k). Memory O(k) besides the input.

## Pitfalls
- Skip empty lists when filling the heap.
- Store which list (and position) each entry came from, not just the value.
- Concatenating and sorting is O(N log N): simpler, but it ignores that the lists are already sorted.
