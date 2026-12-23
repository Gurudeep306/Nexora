## Intuition
Making all values equal to a target t costs the sum of |a[i] − t|. Picture t on a number line: moving it one step right makes it 1 closer to every value on its right and 1 farther from every value on its left. The cost goes down while more values lie to the right. It stops going down at a **median**.

## Approach
Find the median, the value at sorted index ⌊(n − 1)/2⌋, with quickselect (or by sorting), and add up |a[i] − median|.

For 1 2 9 the median is 2: cost 1 + 0 + 7 = 8. For 1 10 2 9, any t from 2 to 9 costs 16.

## Why it works
If fewer than half the values are ≤ t, moving t right lowers the cost; if fewer than half are ≥ t, moving it left lowers the cost. At a median neither move helps, and the cost is a convex function of t, so a median is a global minimum.

## Complexity
O(n) on average with quickselect, O(n log n) by sorting. The answer reaches about 2 · 10⁵ · 2 · 10⁹ = 4 · 10¹⁴, so use 64-bit.

## Pitfalls
- The mean is not the answer: it minimises squared distances, not absolute ones.
- Use 64-bit for the sum.
