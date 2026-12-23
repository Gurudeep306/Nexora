## Intuition
Recounting each block of k days costs O(k) per block, O(n·k) overall. But neighbouring blocks share k − 1 days: sliding one day on adds one dish and removes one. Keep a count per dish; the number of different dishes is the number of dishes with a count above zero.

## Approach
Count the first k days in a map. Record its size. Then for each new day i: add a[i], subtract a[i−k], and if that dish's count drops to 0, remove it. Record the size.

Example (k = 4): `1 2 1 3` has 3 dishes; slide to `2 1 3 4`: add 4, drop one 1 (still one left) → 4.

## Why it works
After each slide the map holds exactly the counts of days i−k+1..i, because each day is added once when it enters and subtracted once when it leaves. A dish is in the map exactly when it appears in the block.

## Complexity
O(n) expected time with a hash map (O(n log n) with sorting or a tree), O(k) memory.

## Pitfalls
- Removing a dish whose count is still positive (it appears twice in the block) gives a count too low. Only erase at zero.
- Dish numbers go to 10⁹: use a map, not an array indexed by value, or compress the values first.
