## Intuition
Count every value, then keep those whose count is more than n/3. At most two values can qualify, since three of them would need more than n elements.

## Approach
Count with a map; collect values with `3 · count > n`; sort them (at most two) and print, or −1.

Going further: the **Boyer–Moore voting** idea with two candidates finds them in O(1) extra memory, then a second pass checks their real counts.

## Why it works
"More than n/3" is `3·c > n` in integers, which avoids rounding errors. The map's counts are exact.

## Complexity
O(n) expected time, O(d) memory (O(1) with voting).

## Pitfalls
- "More than", not "at least": for n = 6, a value appearing twice does not count.
- Compare `3·c > n` in integers. `c > n / 3` in floating point invites rounding mistakes, and with integer division it is still right only because of how `>` meets the floor; the multiplied form needs no thought.
