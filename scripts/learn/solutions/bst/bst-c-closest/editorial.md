## Intuition
The closest key to x is its floor or its ceiling, and both lie on the search path for x. So a single walk that keeps the best key seen so far is enough.

## Approach
For each query x:
1. Walk from the root as if searching for x.
2. At each node, compare its distance to x with the best so far; take it if it is closer, or equally close and smaller.
3. Stop at an exact match or when the child is missing.

Sample: x = 45 in `50 30 70 20 40 60 80`. 50 (distance 5), go left; 30 (15), go right; 40 (5, ties with 50 and is smaller: take it). Answer 40.

## Why it works
Every key between a node and x lies on the side the walk takes, so the two neighbours of x in sorted order are both visited. The closest key is one of them, and the tie rule picks the smaller when they are equally far.

## Complexity
O(h) per query; building O(n·h).

## Pitfalls
- The tie rule: equally close means take the smaller key.
- Distances can reach 3·10⁹: use 64-bit integers.
