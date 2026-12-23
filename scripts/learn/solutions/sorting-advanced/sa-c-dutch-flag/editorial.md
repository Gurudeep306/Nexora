## Intuition
There are only three possible values. Either count them and write them back, or partition in one pass into three zones: 0s at the front, 2s at the back, 1s in the middle. The second is Dijkstra's three-way partition, the step that makes quick sort fast on duplicates.

## Approach
Keep lt (end of the 0 zone), i (next unchecked value) and gt (start of the 2 zone, from the right). While i ≤ gt: a 0 swaps to lt (lt and i move on), a 2 swaps to gt (gt moves left, i stays because the incoming value is unchecked), a 1 stays (i moves on).

For 2 0 2 1 1 0 the result is 0 0 1 1 2 2.

## Why it works
Invariant: a[0..lt − 1] are 0s, a[lt..i − 1] are 1s, a[gt + 1..n − 1] are 2s, and a[i..gt] is unchecked. Every step shrinks the unchecked part by one and keeps the invariant. When it is empty, the array is sorted.

## Complexity
O(n) time and O(1) extra memory, one pass. Counting is also O(n).

## Pitfalls
- After swapping a 2 to the back, do not move i: the value that came from the back has not been checked.
- Loop while i ≤ gt, not i < gt.
