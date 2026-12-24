## Intuition
Fix who has the smallest efficiency in the team, say engineer j. Everyone else in the team must have efficiency ≥ e<sub>j</sub>, and with the minimum fixed, the best team simply takes the fastest of them. So sort by efficiency from high to low: when engineer j arrives, all earlier engineers are allowed, and you need "the sum of the k largest speeds so far". That is the top-k heap with a running sum.

## Approach
1. Sort engineers by efficiency, descending.
2. Walk through them; push each speed into a min-heap and add it to `total`. If the heap has more than k speeds, pop the smallest and subtract it.
3. After each step, candidate = total × (current efficiency); keep the maximum.

For speeds `2 10 3 1 5 8`, efficiencies `5 4 3 9 7 2`, k = 2: in order (9,1), (7,5), (5,2), (4,10)… At efficiency 4 the two fastest so far are 10 and 5: (10 + 5) × 4 = 60.

## Why it works
Every candidate is total × e, where every kept engineer has efficiency ≥ e, so a real team scores at least the candidate: no candidate exceeds the optimum. Conversely, take an optimal team and its member j that the scan reaches last. At that moment every member has been seen, so the k largest speeds in the heap sum to at least the team's speeds, and e<sub>j</sub> is the team's smallest efficiency. So the candidate at j is at least the optimum, and the maximum candidate equals it.

## Complexity
O(n log n) for the sort plus O(n log k) for the heap.

## Pitfalls
- The product reaches 10¹⁸: use 64-bit integers, and BigInt in JavaScript.
- Take the maximum after *every* step, not only when the heap is full: smaller teams are allowed.
