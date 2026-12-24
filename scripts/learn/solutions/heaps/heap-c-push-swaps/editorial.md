## Intuition
A push breaks the heap in only one place: the new leaf may be smaller than its parent. Swapping it upward repairs that spot and may create the same problem one level higher, so the value keeps climbing until its parent is no larger. Counting those swaps shows how far each value travels.

## Approach
For each value x:
1. Append x at index i = size.
2. While i > 0 and a[(i − 1) / 2] > a[i], swap them and set i to the parent; count the swap.
3. Record the count.

Pushing `9 5 7 2 8 1` gives swaps `0 1 0 2 0 2` and the array `1 5 2 9 8 7`.

## Why it works
Before the push the array is a heap. After appending, the only pair that can be out of order is (parent, new value). Each swap moves the smaller value up, keeping everything below it valid (the old parent was ≤ its other child, and the new value is smaller still). When the parent is ≤ the value, no pair is broken.

## Complexity
O(log n) per push, O(n log n) in total; O(n) memory.

## Pitfalls
- Swap only while the parent is **strictly** larger: equal values stay, which keeps the output unique.
- The swaps of one push are at most the depth of the new leaf, ⌊log₂ size⌋.
