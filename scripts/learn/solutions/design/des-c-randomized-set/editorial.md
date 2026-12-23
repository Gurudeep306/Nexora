## Intuition
A random pick needs an array: choose a random index. Fast lookup needs a hash map. Use both: the array holds the elements, the map says where each one sits. Removing from the middle of an array is slow, unless you fill the hole with the **last** element and shrink by one.

## Approach
- `arr` and `pos[x]` = index of x in `arr`.
- `insert x`: if x is in `pos`, `false`. Else `pos[x] = len(arr)`, append x, `true`.
- `remove x`: if absent, `false`. Else let `i = pos[x]` and `last = arr[-1]`; put `last` into cell i, set `pos[last] = i`, pop the array's end, delete `pos[x]`; `true`.
- `at i`: `arr[i]` or −1. (`getRandom` is `arr[random index]`.)

## Why it works
After each operation `arr` holds exactly the set's elements with no holes, and `pos` agrees with it. Moving the last element keeps the array packed in O(1); the order changes, but a set has no order.

## Complexity
$O(1)$ expected per operation, $O(q)$ memory.

## Pitfalls
- Removing the last element itself: move it onto itself, then pop. Update `pos` **before** deleting x, or handle that case separately.
- Do not leave the removed element in `pos`.
