import { codeQ } from '../../assemble'

const T = 'geometry'

/** Judged coding problems, one per problem in scripts/learn/problems/geometry.py. */
export const codeQuestions = [
  codeQ(T, 'geo-c-ahead', 'points-vectors', 'Ahead or behind?', 'easy', 'The sign of one dot product says ahead, behind or to the side.'),
  codeQ(T, 'geo-c-angle-sort', 'points-vectors', 'Radar sweep', 'medium', 'Sort by angle with two halves and cross products, no atan2.'),
  codeQ(T, 'geo-c-right-pairs', 'points-vectors', 'Square corners', 'medium', 'Count perpendicular pairs by reducing each vector to its direction.'),
  codeQ(T, 'geo-c-turns', 'cross-product', 'Left, right or straight', 'easy', 'One cross product per corner of a path.'),
  codeQ(T, 'geo-c-convex', 'cross-product', 'Is the plot convex?', 'easy', 'Every non-zero turn must have the same sign.'),
  codeQ(T, 'geo-c-sides', 'cross-product', 'Which side of the road?', 'easy', 'Count points left of, right of and on a line.'),
  codeQ(T, 'geo-c-seg-meet', 'segment-intersection', 'Do the wires touch?', 'medium', 'Four orientations and a box check, touching cases included.'),
  codeQ(T, 'geo-c-line-point', 'segment-intersection', 'Where the roads cross', 'medium', 'The crossing point of two lines as exact fractions.'),
  codeQ(T, 'geo-c-cross-count', 'segment-intersection', 'Tangled cables', 'medium', 'Count touching pairs among up to 1500 segments.'),
  codeQ(T, 'geo-c-area', 'polygon-area', 'The land record', 'easy', 'The shoelace formula, printed exactly with halves.'),
  codeQ(T, 'geo-c-pip', 'polygon-area', 'Inside the boundary?', 'medium', 'Ray casting with the half-open rule, and the boundary first.'),
  codeQ(T, 'geo-c-lattice', 'polygon-area', 'Saplings in the plot', 'medium', 'Pick’s theorem: lattice points inside and on the boundary.'),
  codeQ(T, 'geo-c-pip-convex', 'polygon-area', 'Many guests, one fence', 'hard', 'Point in a convex polygon in O(log n) with a fan and binary search.'),
  codeQ(T, 'geo-c-hull', 'convex-hull', 'The rubber band', 'medium', 'Print the convex hull with the monotone chain.'),
  codeQ(T, 'geo-c-hull-area', 'convex-hull', 'Fencing the herd', 'medium', 'Hull, then shoelace: the area of the smallest convex fence.'),
  codeQ(T, 'geo-c-hull-count', 'convex-hull', 'Posts on the fence', 'medium', 'Keep collinear points by popping only on right turns.'),
  codeQ(T, 'geo-c-onion', 'convex-hull', 'Peeling the onion', 'hard', 'Remove the hull’s boundary again and again: count the layers.'),
  codeQ(T, 'geo-c-closest', 'closest-pair', 'Too close for comfort', 'hard', 'Closest pair by divide and conquer with a strip merged by y.'),
  codeQ(T, 'geo-c-farthest', 'closest-pair', 'Sizing the radar', 'hard', 'Farthest pair: the hull, then rotating calipers.'),
  codeQ(T, 'geo-c-triangle', 'closest-pair', 'The biggest tent', 'hard', 'Largest triangle on the hull with a pointer that only moves forward.'),
]
