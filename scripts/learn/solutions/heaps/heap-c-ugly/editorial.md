## Intuition
Every number in the list except 1 is a smaller number of the list times one of the primes. So the list can generate itself: pop the smallest number x not yet listed, and push x·p for every prime p. A min-heap always hands out the next number in order.

## Approach
1. Start the heap with 1.
2. Repeat n times: pop x (and pop any further copies of x, since 6 = 2·3 = 3·2 arrives twice); push x·p for every prime p.
3. The n-th popped value is the answer.

With primes 2, 3, 5: 1 → pushes 2, 3, 5; 2 → 4, 6, 10; 3 → 6, 9, 15; … giving 1, 2, 3, 4, 5, 6, 8, 9, 10, 12.

## Why it works
Every listed number y > 1 equals x·p where x = y / p is a smaller listed number, so y is pushed when x is popped, before y could be needed. The heap pops in increasing order, and duplicates are skipped, so the i-th distinct pop is the i-th number of the list.

## Complexity
O(n·k log(n·k)) time and O(n·k) memory. (The pointer method, one pointer per prime into the output list, is O(n·k) with no heap.)

## Pitfalls
- Skip duplicates, or the list counts 6 twice.
- Products can overflow 64 bits far beyond the answer; only push x·p when x ≤ 10¹⁸ / p, which never drops a number that could be needed.
