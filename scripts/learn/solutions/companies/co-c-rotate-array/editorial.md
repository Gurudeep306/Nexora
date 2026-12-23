## Intuition
Rotating n times brings the array back, so only k mod n matters. After that, a right rotation by k moves the last k values to the front: three reversals do it in place.

## Approach
`k %= n`. Reverse the whole array, then the first k values, then the last n − k values. Print.

Example: `1 2 3 4 5`, k = 7 → k = 2 → `5 4 3 2 1` → `4 5 3 2 1` → `4 5 1 2 3`.

## Why it works
Write the array as A B with B the last k values. Reversing everything gives Bᴿ Aᴿ; reversing each part gives B A, which is the rotation.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- k up to 10¹⁸: read it as 64-bit and reduce mod n before anything else. Rotating one step at a time is hopeless.
