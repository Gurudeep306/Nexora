## Intuition
Copying m into bits i to j is two steps: wipe that block of n to zeros, then OR m into the hole. A mask with ones exactly on bits i to j does the wiping.

## Approach
`mask = ((1 << (j - i + 1)) - 1) << i` has j − i + 1 ones starting at bit i. The answer is `(n & ~mask) | (m << i)`.

## Complexity
$O(1)$ per query.

## Pitfalls
- Use 64-bit shifts. The block can be 60 bits wide.
- Forgetting to clear first ORs m on top of old bits and keeps stray ones.
