## Intuition
With at most 1500 cables there are about 1.1 million pairs, few enough to test every one. Each test is the O(1) segment-intersection check: four orientations, then a box check for the touching cases.

## Approach
1. For every pair i &lt; j, run the segment test on cable i and cable j.
2. The test: d1 = orient(A, B, C), d2 = orient(A, B, D), d3 = orient(C, D, A), d4 = orient(C, D, B). Strictly opposite signs in both pairs means a crossing. Otherwise any zero whose point lies in the other cable's box means they touch.
3. Count the pairs that pass.

Sample: (0, 0)–(4, 4) and (0, 4)–(4, 0) cross at (2, 2); (4, 4)–(6, 4) touches the first at its end (4, 4). (7, 0)–(7, 3) touches nothing: 2 pairs.

## Why it works
The test is exact for one pair (see the lesson), and every pair is tested once. A quick reject when the two boxes do not overlap (used in the Python solution) changes nothing: segments in separate boxes can never meet.

## Complexity
O(n²) pair tests, each O(1): about 1.1·10⁶ for n = 1500.

## Pitfalls
- Overlapping collinear cables and cables meeting at an end both count.
- Python is slow on a million tests: skip pairs whose boxes do not overlap before computing orientations.
- Faster sweep-line methods (Bentley–Ottmann) find the k crossings in O((n + k) log n), but are much harder to write exactly; at this size the plain loop is the right tool.
