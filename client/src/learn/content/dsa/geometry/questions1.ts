import type { Question } from '../../../questions/types'

const T = 'geometry'

/** Quiz questions for vectors, orientation and segment intersection. */
export const questions1: Question[] = [
  // ── Points and vectors
  {
    id: 'geo-q-dot-next', topic: T, page: 'points-vectors', kind: 'numeric', difficulty: 'easy',
    title: 'The next dot product',
    prompt: 'You face u = (3, 1) from O (3, 3). The next point is E (4, 6). What is u·v, where v = E − O?',
    answer: 6,
    hint: 'First v = (4 − 3, 6 − 3).',
    explain: 'v = (1, 3), so u·v = 3·1 + 1·3 = 6. It is positive, so E is ahead of you (less than 90° from where you face). Using E itself instead of E − O gives 3·4 + 1·6 = 18: always measure from O.',
  },
  {
    id: 'geo-q-polar-next', topic: T, page: 'points-vectors', kind: 'mcq', difficulty: 'medium',
    title: 'Does E pass B?',
    prompt: 'E (1, 2) has just moved in front of C. Next the sort asks: does E come before B (3, 1)? Both are in the upper half.',
    options: [
      'No: cross(E, B) = −5 < 0, so B’s angle is smaller',
      'Yes: cross(E, B) = 5 > 0',
      'Yes: E is closer to the origin',
      'No: E has the smaller x',
    ],
    answer: 0,
    hint: 'E comes first when B is counter-clockwise from E, that is when cross(E, B) > 0.',
    explain: 'cross(E, B) = 1·1 − 2·3 = −5. Negative means B is clockwise from E, so B has the smaller angle and E stays behind it. Distance and x play no part in sorting by angle.',
  },
  {
    id: 'geo-q-dot-sign', topic: T, page: 'points-vectors', kind: 'mcq', difficulty: 'easy',
    title: 'A zero dot product',
    prompt: 'For two non-zero vectors, a·b = 0. What does that say?',
    options: [
      'They are at a right angle',
      'They point the same way',
      'They point opposite ways',
      'One of them is longer',
    ],
    answer: 0,
    explain: 'a·b = |a||b| cos θ, and with both lengths non-zero it is 0 only when cos θ = 0, that is θ = 90°. Same direction gives the largest positive value, opposite the most negative.',
  },
  {
    id: 'geo-q-cross-value', topic: T, page: 'points-vectors', kind: 'numeric', difficulty: 'easy',
    title: 'Compute a cross product',
    prompt: 'a = (2, 3) and b = (4, −1). What is a × b = a.x·b.y − a.y·b.x?',
    answer: -14,
    explain: '2·(−1) − 3·4 = −2 − 12 = −14. Negative: b is clockwise from a. The order matters: b × a = +14.',
  },
  {
    id: 'geo-q-half', topic: T, page: 'points-vectors', kind: 'mcq', difficulty: 'medium',
    title: 'Why two halves?',
    prompt: 'Why does the angle sort split the points into an upper and a lower half before using cross products?',
    options: [
      'The sign of a cross product only orders two directions less than 180° apart, so comparing across the whole circle is not consistent',
      'Cross products are slower in the lower half',
      'It halves the number of comparisons',
      'Points in the lower half have negative coordinates, which break the formula',
    ],
    answer: 0,
    explain: 'For directions all round the circle, "a before b when a × b > 0" goes in a loop: (1, 0) before (0, 1) before (−1, 0) before (0, −1) before (1, 0). That is not an order, and a sort may fail on it. Inside one half every pair is less than 180° apart, so the rule is a true order.',
  },
  {
    id: 'geo-q-sqrt', topic: T, page: 'points-vectors', kind: 'numeric', difficulty: 'easy',
    title: 'Squared distance',
    prompt: 'P = (1, 2) and Q = (4, 6). What is |PQ|²? (Compare squared distances to stay in whole numbers.)',
    answer: 25,
    explain: '(4 − 1)² + (6 − 2)² = 9 + 16 = 25, so |PQ| = 5. Comparing squares gives the same order as comparing lengths, with no square root and no rounding.',
  },

  // ── Cross product and orientation
  {
    id: 'geo-q-orient-next', topic: T, page: 'cross-product', kind: 'numeric', difficulty: 'easy',
    title: 'The next corner',
    prompt: 'At D the path arrives along D − C = (2, 1) and leaves along E − D = (2, −2). What is (D − C) × (E − D)?',
    answer: -6,
    explain: '2·(−2) − 1·2 = −4 − 2 = −6. Negative, so the path turns right at D.',
  },
  {
    id: 'geo-q-convex-next', topic: T, page: 'cross-product', kind: 'numeric', difficulty: 'medium',
    title: 'The turn at D',
    prompt: 'Every corner so far turned left. At D, D − C = (−3, −1) and E − D = (−1, 3). What is (D − C) × (E − D)?',
    answer: -10,
    hint: 'a.x·b.y − a.y·b.x with a = (−3, −1), b = (−1, 3).',
    explain: '(−3)·3 − (−1)·(−1) = −9 − 1 = −10. A right turn after left turns: the polygon has a dent at D and is not convex.',
  },
  {
    id: 'geo-q-orient-sign', topic: T, page: 'cross-product', kind: 'mcq', difficulty: 'easy',
    title: 'Reading the sign',
    prompt: 'orient(A, B, C) = (B − A) × (C − A) > 0. Where is C?',
    options: [
      'Left of the line from A to B: A, B, C go counter-clockwise',
      'Right of the line from A to B',
      'On the line through A and B',
      'Farther from A than B is',
    ],
    answer: 0,
    explain: 'Positive means C is counter-clockwise from the direction A → B, so walking from A to B you see C on your left. Negative is right, zero is on the line. Distance is not what the sign measures.',
  },
  {
    id: 'geo-q-orient-swap', topic: T, page: 'cross-product', kind: 'mcq', difficulty: 'easy',
    title: 'Swap two points',
    prompt: 'orient(A, B, C) = 7. What is orient(A, C, B)?',
    options: ['−7', '7', '0', 'It depends on the points'],
    answer: 0,
    explain: 'Swapping B and C swaps the two vectors in the cross product, and a × b = −(b × a). Walking A → C → B goes round the other way, so the sign flips: −7.',
  },
  {
    id: 'geo-q-orient-area', topic: T, page: 'cross-product', kind: 'numeric', difficulty: 'easy',
    title: 'Triangle area',
    prompt: 'What is the area of the triangle A (0, 0), B (4, 0), C (1, 3)?',
    answer: 6,
    explain: 'orient(A, B, C) = 4·3 − 0·1 = 12, which is twice the area, so the area is 6. Check: base 4, height 3, ½·4·3 = 6.',
  },
  {
    id: 'geo-q-convex-straight', topic: T, page: 'cross-product', kind: 'mcq', difficulty: 'medium',
    title: 'A straight corner',
    prompt: 'A convexity check meets a corner whose cross product is 0 (three corners in a line). The other turns are all left. What should it do?',
    options: [
      'Skip that corner and keep checking that every non-zero turn has the same sign',
      'Report a dent: 0 is not positive',
      'Stop and report convex at once',
      'Treat 0 as a right turn',
    ],
    answer: 0,
    explain: 'A straight corner is neither a left nor a right turn; the shape keeps its convex outline. Counting 0 as a dent wrongly rejects a square with a point on one side. Most problems say whether such corners count; skipping zeros is the usual rule.',
  },

  // ── Segment intersection
  {
    id: 'geo-q-seg-next', topic: T, page: 'segment-intersection', kind: 'mcq', difficulty: 'easy',
    title: 'Which side is A?',
    prompt: 'C (1, 5) and D (5, 0) are on opposite sides of AB. Next: where is A (0, 1) from the line C → D? (D − C = (4, −5), A − C = (−1, −4).)',
    options: ['Right of it: the cross product is −21', 'Left of it: the cross product is 21', 'On it', 'It cannot be told without B'],
    answer: 0,
    explain: '(D − C) × (A − C) = 4·(−4) − (−5)·(−1) = −16 − 5 = −21. Negative: A is right of C → D. B turns out to be on the left, so A and B straddle CD too, and the segments cross.',
  },
  {
    id: 'geo-q-meet-x', topic: T, page: 'segment-intersection', kind: 'numeric', difficulty: 'medium',
    title: 'Where they meet',
    prompt: 'A = (0, 1), B = (6, 4) and t = num / den = 1/2. X = A + t·(B − A). What is the x-coordinate of X?',
    answer: 3,
    explain: 'X = (0 + ½·6, 1 + ½·3) = (3, 2.5), so x = 3. Because 0 ≤ t ≤ 1, X lies on segment AB itself, not only on its line.',
  },
  {
    id: 'geo-q-seg-touch', topic: T, page: 'segment-intersection', kind: 'mcq', difficulty: 'medium',
    title: 'A touching end',
    prompt: 'AB goes from (0, 0) to (4, 0); CD from (2, 0) to (2, 3). orient(A, B, C) = 0. Do the segments meet?',
    options: [
      'Yes: C is on the line AB and inside AB’s box, so C lies on AB',
      'No: a zero orientation means the test fails',
      'No: the segments only touch, which never counts',
      'Only if D is also on the line',
    ],
    answer: 0,
    explain: 'A zero orientation puts C on the line through A and B; the box check 0 ≤ 2 ≤ 4 puts it on the segment. So they meet at C (2, 0). Whether a touch counts is the problem’s choice, but geometrically they do meet.',
  },
  {
    id: 'geo-q-seg-collinear', topic: T, page: 'segment-intersection', kind: 'mcq', difficulty: 'medium',
    title: 'All four zero',
    prompt: 'AB is (0, 0)–(2, 0) and CD is (3, 0)–(5, 0). All four orientations are 0. What does the test answer?',
    options: [
      'They do not meet: on one line, but the intervals 0..2 and 3..5 do not overlap',
      'They meet: all orientations are 0',
      'They meet at one point',
      'The test cannot decide',
    ],
    answer: 0,
    explain: 'All zeros only says the four points are on one line. Then each end must be checked against the other segment’s box: 3, 5 are outside 0..2 and 0, 2 outside 3..5, so they do not meet. Skipping the box check here is the classic bug.',
  },
  {
    id: 'geo-q-seg-steps', topic: T, page: 'segment-intersection', kind: 'order', difficulty: 'medium',
    title: 'The test in order',
    prompt: 'Put the steps of the segment-intersection test in order.',
    items: [
      'Compute d1 = orient(A, B, C), d2 = orient(A, B, D), d3 = orient(C, D, A), d4 = orient(C, D, B)',
      'If d1 and d2 have opposite signs and d3 and d4 have opposite signs, they cross',
      'Otherwise, for each zero, check whether that point lies in the other segment’s box',
      'If none of these hold, they do not meet',
    ],
    explain: 'The four orientations come first; strict opposite signs give a proper crossing; zeros mean a point is on the other line, so the box check decides; anything else is apart.',
  },
  {
    id: 'geo-q-meet-parallel', topic: T, page: 'segment-intersection', kind: 'mcq', difficulty: 'medium',
    title: 'den is 0',
    prompt: 'For two lines, den = cross(B − A, D − C) = 0. What does it mean?',
    options: [
      'The lines are parallel or the same line; cross(C − A, B − A) tells which',
      'The lines meet at A',
      'The lines meet at the origin',
      'The lines are at a right angle',
    ],
    answer: 0,
    explain: 'den is 0 when the two directions are parallel, so there is no single meeting point. If C is also on line AB (cross(C − A, B − A) = 0), the lines are the same; otherwise they never meet. A right angle gives a dot product of 0, not a cross product.',
  },
]
