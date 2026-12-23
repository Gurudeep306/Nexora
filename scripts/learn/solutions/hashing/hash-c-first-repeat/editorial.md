## Intuition
"First value to repeat" means the earliest position j whose value appeared somewhere before j. Walking left to right with a set of seen values finds it at the moment it happens.

## Approach
For each value in order: if it is in the set, print it and stop; otherwise add it. Print −1 if the walk ends.

In 4 9 2 7 9 4: the set grows 4, 9, 2, 7; then 9 is found. 4 also repeats, but later.

## Why it works
The walk stops at the smallest index j such that a[j] occurred earlier, which is exactly the definition.

## Complexity
O(n) expected time, O(n) memory.

## Pitfalls
- Not "the value whose first copy is earliest" (that would answer 4 above).
- Sorting destroys the order, so it cannot answer this question.
