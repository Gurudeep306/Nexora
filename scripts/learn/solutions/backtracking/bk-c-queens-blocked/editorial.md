## Intuition
This is the N-queens count with one more filter: a broken square cannot hold a queen. Keep a mask of broken squares per row and remove them from the free squares before choosing.

## Approach
`bad[r]` has bit c set when (r, c) is `#`. In row r the candidate columns are `full & ~(cols | d1 | d2 | bad[r])`. The rest is the bit mask search from "Count the N-queens boards".

## Why it works
Broken squares do not block attacks, so the attack masks are unchanged; we only refuse to place on them. Every counted board avoids broken squares and has no attacks, and every such board is reached because its prefixes pass the same tests.

## Complexity
At most the plain N-queens search for n ≤ 10 (about $3.5 \cdot 10^4$ nodes); broken squares only shrink it.

## Pitfalls
- Do not treat `#` as a wall that stops a queen's line: the statement says attacks pass through.
