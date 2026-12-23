## Intuition
Subtracting 1 from a submask turns its lowest 1 into 0 and the zeros below it into ones. ANDing with m then throws away the ones that are not in m. The result is the next smaller submask, so the loop never visits a number that is not a submask.

## Approach
sub = m. Repeat: print sub; if sub = 0 stop; sub = (sub − 1) & m.

## Complexity
$O(2^k)$ for k set bits in m, one step per submask. (Over all masks of n bits, this totals $O(3^n)$, a classic in bitmask DP.)

## Pitfalls
- Printing 0 and then stopping needs care: the loop must handle sub = 0 inside the body, or it either misses 0 or runs forever.
