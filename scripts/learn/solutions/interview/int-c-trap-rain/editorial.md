## Intuition
Water above a building rises to the lower of the tallest building on its left and the tallest on its right. Computing both maxima for every position is O(n) with two extra arrays. Two pointers do it with none: whichever side has the lower wall so far is the side whose level is already decided.

## Approach
`L = 0`, `R = n − 1`, `leftMax = rightMax = 0`. While `L < R`: if `h[L] < h[R]`, update `leftMax`, add `leftMax − h[L]`, move L right; else do the same on the right.

Example: `0 2 0 3 1 0 1 3 2 1 2 1` traps 10.

## Why it works
The loop moves L only while h[L] < h[R], and every wall it passed on the left was lower than some wall on the right (that is why it moved). So leftMax is never above h[R], and the tallest wall right of L is at least h[R]. The water level at L, the lower of its two maxima, is therefore exactly leftMax. The same argument, mirrored, holds when R moves.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- The total reaches 10⁹ × 2·10⁵: 64-bit.
- Adding `leftMax − h[L]` before updating leftMax can add a negative amount.
