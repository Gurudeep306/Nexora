## Intuition
The largest triangle has its three corners on the convex hull: if a corner were inside, sliding it away from the opposite side towards the hull would make the triangle bigger. Trying every triple of hull corners is O(h³). Fix one corner i and walk j round the hull: for the chord i–j, the best third corner m is the one farthest from the chord, and as j moves forward, m only moves forward too. That gives O(h²).

## Approach
1. Build the hull counter-clockwise (collinear points dropped). Fewer than 3 corners: print 0.
2. For each i, start m two steps ahead. For each j from i + 1 to i + k − 2 (going round), keep m ahead of j, then move m forward while the next corner gives a triangle at least as large, without reaching i again.
3. Twice the area is orient(h[i], h[j], h[m]), positive because the corners go counter-clockwise. Keep the largest.

Sample: the hull is A, B, D, E, F, G; the best triangle is B (2, 0), E (6, 4), G (1, 4), with twice the area 20.

## Why it works
For a chord i–j, the distance of the corners after j from the chord's line rises and then falls until i, so moving m forward while it rises finds the farthest corner. When j advances, the chord turns counter-clockwise and the farthest corner can only move forward, so m never needs to go back. Together with the hull fact, every triangle that could be largest is checked.

## Complexity
O(n log n) for the hull, O(h²) for the search: at most 6.4·10⁵ steps for 800 corners.

## Pitfalls
- Work only on the hull; points inside never help.
- Use ≥ when moving m so a tie between two corners does not stop it early.
- Twice the area reaches about 8·10¹⁴: use 64-bit integers, and print twice the area as the statement asks.
