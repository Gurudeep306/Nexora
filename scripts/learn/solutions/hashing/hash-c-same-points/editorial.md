## Intuition
Count each point, then a point that appears c times gives c(c − 1)/2 pairs. All the difficulty is in the **key**: it must be equal for equal points and different for different points.

## Approach
Use a key that cannot collide:
- a pair/tuple type (C++ `pair`, Python tuple),
- a string with a separator: `"x,y"`,
- or a packed 64-bit integer with an offset: (x + 10⁹) · (2·10⁹ + 1) + (y + 10⁹), which is below 4.1·10¹⁸.

Then count with a map and sum c(c − 1)/2.

## Why it works
Each of these keys is a one-to-one function of (x, y), so equal keys mean equal points.

## Complexity
O(n) expected time, O(n) memory.

## Pitfalls
- Gluing digits: (1, 23) and (12, 3) both become "123".
- x · 10⁹ + y with negative y: (1, −1) gives 999 999 999, the same as (0, 999 999 999).
- The answer can reach about 2·10¹⁰: use 64 bits.
