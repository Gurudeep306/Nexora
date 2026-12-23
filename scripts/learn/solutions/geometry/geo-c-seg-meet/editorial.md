## Intuition
Two segments cross at an inner point exactly when each one has the other's two ends on opposite sides of its line. Orientations give "which side" with one cross product each. The only other ways to touch are an end lying on the other segment, which shows up as an orientation of 0 plus a box check.

## Approach
1. Compute d1 = orient(A, B, C), d2 = orient(A, B, D), d3 = orient(C, D, A), d4 = orient(C, D, B).
2. If d1, d2 have strictly opposite signs and d3, d4 have strictly opposite signs, the wires cross: `YES`.
3. Otherwise, for each zero (say d1 = 0, so C is on the line AB), check that C lies inside the box spanned by A and B. If any such check holds: `YES`.
4. Otherwise `NO`.

Sample: (0, 0)–(2, 0) and (3, 0)–(5, 0) have all four orientations 0, but no end lies inside the other's box: `NO`. (0, 0)–(2, 2) and (1, 1)–(3, 3) overlap: C = (1, 1) is in the first box, so `YES`.

## Why it works
If the segments meet at a point that is inside both, the strict test catches it. Otherwise the meeting point is an end of one segment, which then lies on the other's line (orientation 0) and within its extent (the box check). For a point already on a line, being in the box is the same as being on the segment. Overlapping collinear segments always have an end of one inside the other.

## Complexity
O(1) per question.

## Pitfalls
- All four orientations 0 does not mean they meet: the box check decides.
- Test the box only when the orientation is 0; a point in the box but off the line is not on the segment.
- Multiply signs, not the orientations themselves: d1·d2 can reach 10²⁹ and overflow even 64 bits.
