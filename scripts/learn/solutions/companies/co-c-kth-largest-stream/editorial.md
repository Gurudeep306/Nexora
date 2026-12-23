## Intuition
Keep only the k largest scores seen so far, in a min-heap. The smallest of those k is exactly the k-th largest overall, and it sits at the top of the heap.

## Approach
For each score: push it; if the heap has more than k items, pop the smallest. Print the top if the heap holds k items, else −1.

Example: k = 3, scores `4 5 8 2 3 9` → −1, −1, 4, 4 (2 is dropped), 4 (3 is dropped), 5 (4 is dropped).

## Why it works
Invariant: the heap holds the k largest scores so far. A new score either belongs among them (and the old smallest leaves) or is the one popped right away.

## Complexity
O(n log k) time, O(k) memory. Sorting after every arrival would be O(n² log n).

## Pitfalls
- A max-heap of everything works but costs O(n) memory and k pops per query.
- Repeats count: with `1 1 1` and k = 3 the answer is 1.
