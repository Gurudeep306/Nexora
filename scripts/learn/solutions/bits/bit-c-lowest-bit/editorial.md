## Intuition
In two’s complement, −n = ~n + 1. Flipping n turns its trailing zeros into ones and its lowest 1 into a 0; adding 1 ripples through those ones and stops exactly at that position. So n and −n agree only at the lowest set bit.

## Approach
Print `n & -n`. (In C with unsigned types, write `n & (~n + 1)`.)

## Complexity
$O(1)$ per number.

## Pitfalls
- This value is the building block of Fenwick trees and of “two singles” XOR splitting, so it is worth remembering.
