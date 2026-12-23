## Intuition
The heaviest person needs a boat anyway. The best partner to give them is the lightest person, if the two fit; if even the lightest does not fit, the heaviest person must go alone. Sorting puts both extremes at the ends.

## Approach
Sort the weights. Keep i at the lightest and j at the heaviest. Each step uses one boat for the person at j; if w[i] + w[j] ≤ L, the person at i goes too (i++). Then j−−. Stop when i > j.

For 3 5 3 4 with L = 5: sorted 3 3 4 5; 5 alone, 4 alone, 3 alone, 3 alone: 4 boats. For 3 2 2 1 with L = 3: (1, 3)? no, 3 alone; (1, 2) together; 2 alone: 3 boats.

## Why it works
If the heaviest fits with anyone, it fits with the lightest. Suppose a best answer pairs the heaviest H with x and the lightest l with y (or leaves l alone). Swapping to (H, l) and (x, y) keeps every boat legal (x + y ≤ x + H ≤ L) and does not add boats. If H fits with nobody, it must ride alone in every answer.

## Complexity
O(n log n) time for the sort, O(1) extra.

## Pitfalls
- Each boat holds at most two people; do not keep adding light people.
- When i = j, one person is left and takes one boat.
