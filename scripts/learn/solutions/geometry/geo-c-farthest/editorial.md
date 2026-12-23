## Intuition
The two farthest towers are always corners of the convex hull: moving either end outwards never makes a pair shorter. On the hull, walk the edges in order. For each edge, the corner farthest from its line only ever moves forward as the edge turns, like a caliper rotating round the shape. So one pass with two pointers finds every candidate pair.

## Approach
1. Build the hull counter-clockwise with the monotone chain (collinear points dropped).
2. One corner: the answer is 0. Two corners: their squared distance.
3. Otherwise keep a pointer j. For each edge h[i] → h[i+1], move j forward while the next corner is farther from that edge (a larger orientation, which is twice a triangle's area).
4. Then j is opposite the edge: check |h[i] h[j]|² and |h[i+1] h[j]|² against the best.

Sample: the hull is A, B, D, E, F, G. Opposite AB the caliper stops at E with |AE|² = 45, and no later edge beats it.

## Why it works
For a fixed edge, the distance of the corners from its line rises and then falls going round the hull, so the farthest corner is found by moving forward until it stops rising. As the edge advances, that farthest corner never moves back. Every pair that could be the diameter is a corner and an end of an edge opposite it, and the walk checks all of them; j goes round at most about once, so the pass is O(h).

## Complexity
O(n log n) for the hull, O(h) for the calipers.

## Pitfalls
- Drop collinear points from the hull; repeated orientations of 0 can stall the pointer.
- Handle hulls with 1 or 2 corners separately.
- Squared distances reach 8·10¹⁴: use 64-bit integers, and never take square roots.
