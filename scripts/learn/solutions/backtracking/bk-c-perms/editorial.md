## Intuition
Fill the order one position at a time. At each position, try every number not used yet, smallest first. A `used` array is the record of what is already placed, and clearing it on the way back is the un-choose step.

## Approach
Sort. `go()`: if the current order has n numbers, save it. Otherwise for each i with `!used[i]`: mark, append a[i], recurse, pop, unmark. The count is n!.

## Why it works
Each level picks one of the unused numbers, so each leaf is a distinct permutation and each permutation is reached by exactly one path. Trying the smallest unused number first at every level gives dictionary order.

## Complexity
$n! \cdot n$ for the output ($7! = 5040$); the search itself is $O(n! \cdot n)$ too, $O(n)$ extra space.

## Pitfalls
- Sort first, or the order is not dictionary order.
- Unmark `used[i]` after the call; forgetting it is the classic bug that prints only one permutation.
