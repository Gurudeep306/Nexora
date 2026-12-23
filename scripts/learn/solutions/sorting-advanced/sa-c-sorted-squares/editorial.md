## Intuition
In a sorted array the squares are smallest in the middle (near 0) and largest at the two **ends**. So the largest square is always at one end. That is a merge, run from the outside in.

## Approach
Keep i = 0 and j = n − 1, and fill the answer from the back. Compare |a[i]| and |a[j]|: write the bigger square at the current back position and move that pointer inwards. Stop when the pointers cross.

For −4 −1 0 3 10: 100 (from 10), 16 (−4), 9 (3), 1 (−1), 0. Reversed fill gives 0 1 9 16 100.

## Why it works
The negatives, squared, are in decreasing order and the non-negatives, squared, in increasing order. Read from both ends towards the middle, they form two lists sorted from largest to smallest, and taking the larger front each time merges them.

## Complexity
O(n) time and O(n) memory for the output.

## Pitfalls
- Sorting the squares again works but is O(n log n).
- Fill from the back; filling from the front would need the smallest square first, which is somewhere in the middle.
