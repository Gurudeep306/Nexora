## Intuition
Somewhere between l and r every bit below the highest bit where l and r differ takes the value 0 at least once, so AND clears it. Only the common prefix of l and r (in binary) survives.

## Approach
Shift l and r right together until they are equal, counting the shifts s. The answer is l &lt;&lt; s: the shared prefix with zeros below.

## Why it works
If l and r differ in bit k (their highest difference), then l has 0 there and r has 1, and the number with r’s prefix, a 1 at bit k and all zeros below lies in the range. Together with l, they zero every bit at or below k. Bits above k are equal in l and r, so they are equal in every number in between.

## Complexity
$O(\log r)$ per query.

## Pitfalls
- A loop over the range takes up to 2·10¹⁸ steps.
