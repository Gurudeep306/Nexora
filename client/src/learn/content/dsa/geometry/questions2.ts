import type { Question } from '../../../questions/types'

const T = 'geometry'

/** Quiz questions for polygon area, point in polygon, convex hull and closest and farthest pairs. */
export const questions2: Question[] = [
  // ── Polygon area and point in polygon
  {
    id: 'geo-q-shoe-next', topic: T, page: 'polygon-area', kind: 'numeric', difficulty: 'easy',
    title: 'The next running sum',
    prompt: 'The running sum is 36. The next edge goes from D (2, 4) to E (0, 2). What is the running sum after it?',
    answer: 40,
    hint: 'The term is x_D·y_E − x_E·y_D.',
    explain: 'The term is 2·2 − 0·4 = 4, so the sum becomes 36 + 4 = 40. The last edge EA then adds −2, giving 38 and an area of 19.',
  },
  {
    id: 'geo-q-pip-next', topic: T, page: 'polygon-area', kind: 'mcq', difficulty: 'medium',
    title: 'The last edge',
    prompt: 'Q is at height 3. The last edge FA has its ends at heights 3 and 0. Does the ray from Q cross it?',
    options: [
      'No: neither end is strictly above 3, so the edge is not counted',
      'Yes: F is exactly at the ray’s height',
      'Yes: it spans heights 0 to 3',
      'It is counted half',
    ],
    answer: 0,
    explain: 'The rule counts an edge only when exactly one end is strictly above Q. An end at exactly Q’s height counts as not above, so FA (3 and 0) is skipped. This half-open rule is what makes a ray through a corner count once, not twice.',
  },
  {
    id: 'geo-q-shoe-area', topic: T, page: 'polygon-area', kind: 'numeric', difficulty: 'medium',
    title: 'Area by shoelace',
    prompt: 'What is the area of the polygon (0, 0), (5, 0), (3, 4), (0, 2), in that order?',
    answer: 13,
    hint: 'Add x_i·y_(i+1) − x_(i+1)·y_i for the four edges, then halve.',
    explain: 'Terms: 0·0 − 5·0 = 0; 5·4 − 3·0 = 20; 3·2 − 0·4 = 6; 0·0 − 0·2 = 0. Sum 26, area 13. The sum is positive, so the corners go counter-clockwise.',
  },
  {
    id: 'geo-q-shoe-sign', topic: T, page: 'polygon-area', kind: 'mcq', difficulty: 'easy',
    title: 'A negative sum',
    prompt: 'The shoelace sum of a polygon comes out as −30. What do you report?',
    options: [
      'Area 15; the corners were listed clockwise',
      'Area −15',
      'The polygon crosses itself',
      'Area 30',
    ],
    answer: 0,
    explain: 'The sum is twice the signed area. Its sign gives the direction: negative is clockwise. The area is |−30| / 2 = 15. Forgetting to halve gives 30.',
  },
  {
    id: 'geo-q-pip-parity', topic: T, page: 'polygon-area', kind: 'mcq', difficulty: 'easy',
    title: 'Four crossings',
    prompt: 'A ray from Q crosses the polygon’s edges 4 times (no corners are hit). Where is Q?',
    options: ['Outside', 'Inside', 'On the boundary', 'It cannot be told'],
    answer: 0,
    explain: 'Each crossing switches between inside and outside. The ray ends far away, outside, so an even count means Q started outside. Odd means inside.',
  },
  {
    id: 'geo-q-pick', topic: T, page: 'polygon-area', kind: 'numeric', difficulty: 'hard',
    title: 'Pick’s theorem',
    prompt: 'The triangle (0, 0), (4, 0), (0, 4) has area 8 and 12 lattice points on its boundary. How many lattice points are strictly inside it?',
    answer: 3,
    hint: 'Area = I + B/2 − 1.',
    explain: 'I = Area − B/2 + 1 = 8 − 6 + 1 = 3: the points (1, 1), (1, 2) and (2, 1). The boundary count comes from gcd(|Δx|, |Δy|) per edge: 4 + 4 + 4 = 12.',
  },

  // ── Convex hull
  {
    id: 'geo-q-mono-next', topic: T, page: 'convex-hull', kind: 'mcq', difficulty: 'medium',
    title: 'Keep popping?',
    prompt: 'F was just popped. The chain is A → B → H, with B (2, 0) and H (3, 2), and D (5, 1) is waiting. What happens next?',
    options: [
      'H is popped: B → H → D turns right (cross −5)',
      'D is pushed: the chain is fine',
      'B is popped',
      'The lower hull ends here',
    ],
    answer: 0,
    hint: 'orient(B, H, D) = (H − B) × (D − B).',
    explain: '(H − B) = (1, 2), (D − B) = (3, 1): 1·1 − 2·3 = −5. A right turn, so H would leave a dent and is popped. Then A → B → D turns left, and D is pushed.',
  },
  {
    id: 'geo-q-jarvis-next', topic: T, page: 'convex-hull', kind: 'mcq', difficulty: 'medium',
    title: 'A better candidate?',
    prompt: 'Wrapping from B (2, 0), the candidate is C (3, 3). Next it tries D (5, 1). What happens?',
    options: [
      'D becomes the candidate: it is right of B → C (cross −8)',
      'C stays: D is left of B → C',
      'D is skipped because it is farther',
      'Both become hull points',
    ],
    answer: 0,
    explain: '(C − B) × (D − B) = (1, 3) × (3, 1) = 1·1 − 3·3 = −8. D is to the right of B → C, so C cannot be the next hull point (a point would be outside the edge). D replaces it.',
  },
  {
    id: 'geo-q-hull-pops', topic: T, page: 'convex-hull', kind: 'numeric', difficulty: 'medium',
    title: 'Count the pops',
    prompt: 'Build only the lower hull of the sorted points (0, 0), (1, 2), (2, 1), (3, 3), (4, 0), popping while the turn is not left. How many pops happen?',
    answer: 3,
    explain: '(2, 1) pops (1, 2) (cross −3). (3, 3) is pushed (cross 3). (4, 0) pops (3, 3) (cross −5) and then (2, 1) (cross −4). Three pops; the lower hull is (0, 0) → (4, 0).',
  },
  {
    id: 'geo-q-hull-cost', topic: T, page: 'convex-hull', kind: 'mcq', difficulty: 'easy',
    title: 'Already sorted',
    prompt: 'The points arrive already sorted by x, then y. How long does the monotone chain take?',
    options: ['O(n)', 'O(n log n)', 'O(n·h)', 'O(n²)'],
    answer: 0,
    explain: 'Each point is pushed at most twice and popped at most twice in the two walks, so the walks are linear. Only the sort costs O(n log n); skip it and the hull is O(n).',
  },
  {
    id: 'geo-q-hull-collinear', topic: T, page: 'convex-hull', kind: 'mcq', difficulty: 'medium',
    title: 'Which point goes?',
    prompt: 'The code pops on cross ≤ 0. Which point of (0, 0), (1, 0), (2, 0), (1, 1) is not in its hull?',
    options: ['(1, 0)', '(0, 0)', '(2, 0)', '(1, 1)'],
    answer: 0,
    explain: '(1, 0) is in the middle of the edge from (0, 0) to (2, 0): the turn there is straight (cross 0), so it is popped. The hull is the triangle (0, 0), (2, 0), (1, 1). Popping only on cross < 0 would keep it.',
  },
  {
    id: 'geo-q-hull-order', topic: T, page: 'convex-hull', kind: 'order', difficulty: 'easy',
    title: 'The monotone chain in order',
    prompt: 'Put the steps of the monotone chain in order.',
    items: [
      'Sort the points by x, then y',
      'Walk left to right, popping while the last turn is not left: the lower hull',
      'Walk right to left the same way: the upper hull',
      'Drop the last point, which repeats the first',
    ],
    explain: 'Sorting puts the hull’s two ends first and last. The lower walk and then the upper walk each keep only left turns. The upper walk ends back at the first point, so its copy is dropped.',
  },

  // ── Closest and farthest pairs
  {
    id: 'geo-q-closest-strip', topic: T, page: 'closest-pair', kind: 'numeric', difficulty: 'medium',
    title: 'Who is in the strip?',
    prompt: 'The part is A (0, 2), B (1, 7), C (2, 4), D (3, 0), split at x = 2. The best so far is √17 ≈ 4.12. How many of the four points are less than √17 from the line x = 2?',
    answer: 4,
    explain: 'Their distances to x = 2 are 2, 1, 0 and 1, all below 4.12, so all four go into the strip. In a tiny part the strip can hold everything; the gain shows on big inputs where d is small.',
  },
  {
    id: 'geo-q-calipers-next', topic: T, page: 'closest-pair', kind: 'mcq', difficulty: 'medium',
    title: 'The next edge',
    prompt: 'The caliper sits at E, opposite edge AB. Now the edge is B (2, 0) → D (5, 1). Twice the triangle areas from this edge are E → 8 and F → 13. What happens?',
    options: [
      'The caliper moves on to F, which is farther from BD',
      'It stays at E',
      'It moves back to D',
      'It jumps to the farthest corner from B',
    ],
    answer: 0,
    explain: 'The caliper moves forward while the next corner is farther from the current edge: 13 > 8, so it moves to F. Then G gives 13 too, not farther, so it stops at F. It never moves backwards, which is why the whole walk is O(h).',
  },
  {
    id: 'geo-q-closest-seven', topic: T, page: 'closest-pair', kind: 'numeric', difficulty: 'medium',
    title: 'How many neighbours?',
    prompt: 'Going up the strip in order of y, at most how many following points does each point need to compare with?',
    answer: 7,
    explain: 'The points that could be closer than d sit in a 2d × d box above it. Cut into eight d/2 squares, each holds at most one point (two in one square would be closer than d on the same side). Minus the point itself: 7.',
  },
  {
    id: 'geo-q-closest-cost', topic: T, page: 'closest-pair', kind: 'mcq', difficulty: 'medium',
    title: 'Sorting the strip',
    prompt: 'A version re-sorts each strip by y from scratch at every level of the recursion. What is its running time?',
    options: ['O(n log² n)', 'O(n log n)', 'O(n²)', 'O(n)'],
    answer: 0,
    explain: 'Each level then costs O(n log n) instead of O(n), and there are log n levels: O(n log² n). Merging the halves by y on the way back up keeps every level linear and the total O(n log n).',
  },
  {
    id: 'geo-q-far-hull', topic: T, page: 'closest-pair', kind: 'mcq', difficulty: 'medium',
    title: 'Why the hull?',
    prompt: 'Why are the two farthest points always corners of the convex hull?',
    options: [
      'Moving a point outward to a hull corner never shortens its distance to another point',
      'Inside points are always close to each other',
      'The hull has fewer points, so it is faster',
      'It is only true for squares',
    ],
    answer: 0,
    explain: 'For a fixed point q, distance from q is a convex function, so over the hull its largest value is at a corner. Apply it to both ends of the pair. Speed is a side benefit, not the reason it is correct.',
  },
  {
    id: 'geo-q-far-cost', topic: T, page: 'closest-pair', kind: 'mcq', difficulty: 'easy',
    title: 'The whole cost',
    prompt: 'Starting from n unsorted points, how long does finding the farthest pair take with a hull and rotating calipers?',
    options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(h²)'],
    answer: 0,
    explain: 'The hull costs O(n log n); the calipers then go round its h corners once, O(h). Checking every pair of hull corners would be O(h²), which is O(n²) when every point is on the hull.',
  },
]
