## Intuition
The same two-deque window as for the longest subarray with max − min ≤ limit. Because the rule is monotone, the window a[l..r] after shrinking is the longest valid one ending at r, and every shorter one ending at r is valid too: r − l + 1 subarrays at once.

## Approach
Keep mx (decreasing values, front = max) and mn (increasing values, front = min). For each r, push r into both, shrink while a[mx.front] − a[mn.front] > limit (dropping fronts that fall below l), then add r − l + 1.

For 5 4 2 4 with limit 2: the additions are 1, 2, 2, 3, so 8 subarrays.

## Why it works
A sub-window has a max no larger and a min no smaller, so it is valid whenever the window is. Hence the valid subarrays ending at r are exactly those starting from l to r, and each subarray is counted once, at its right end.

## Complexity
O(n) time, O(n) memory.

## Pitfalls
- The count reaches 2·10¹⁰: 64-bit.
- Equal values: popping with ≤ (for the max deque) and ≥ (for the min deque) keeps the newest copy, which stays in the window longest.
