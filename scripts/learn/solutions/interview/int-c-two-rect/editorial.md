## Intuition
Covered area = area of the first + area of the second − the area counted twice (their overlap). The overlap of two axis-aligned rectangles is itself a rectangle (or nothing): its x-range is the overlap of the x-ranges, its y-range the overlap of the y-ranges.

## Approach
1. A = (x2 − x1)(y2 − y1) for each sheet.
2. Overlap width w = max(0, min(ax2, bx2) − max(ax1, bx1)); height h likewise.
3. Answer A₁ + A₂ − w·h.

Example: `(−3, 0)–(3, 4)` and `(0, −1)–(9, 2)`: 24 + 27 − 3·2 = 45.

## Why it works
Inclusion–exclusion: |A ∪ B| = |A| + |B| − |A ∩ B|. The intersection of [ax1, ax2] × [ay1, ay2] with [bx1, bx2] × [by1, by2] is [max x1, min x2] × [max y1, min y2], empty in a direction where max > min, which the `max(0, …)` turns into width or height 0.

## Complexity
O(1).

## Pitfalls
- Each side can be 2·10⁹ long, so one area reaches 4·10¹⁸: 32-bit overflows; use 64-bit (and BigInt in JavaScript, where doubles are exact only up to 2⁵³).
- Touching sheets overlap with width 0: nothing to subtract.
- Without the clamp to 0, two far-apart sheets give a "negative overlap" whose product can be positive.
