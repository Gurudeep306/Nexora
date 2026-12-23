## Intuition
Running totals and differences undo each other: S[i] − S[i − 1] = a[i].

## Approach
a[0] = S[0]; for i ≥ 1, a[i] = S[i] − S[i − 1].

For 3 4 8 9 14: 3, 1, 4, 1, 5.

## Why it works
S[i] = S[i − 1] + a[i] by definition of running totals, so subtracting S[i − 1] leaves exactly a[i]. The first total has nothing before it.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- |S| reaches 10¹⁸, so a difference can reach 2·10¹⁸: still inside signed 64-bit (about 9.2·10¹⁸), but not inside a JavaScript `Number`. Use BigInt there.
- Do not forget a[0] = S[0].
