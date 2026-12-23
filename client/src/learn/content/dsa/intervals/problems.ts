import { codeQ } from '../../assemble'

const T = 'intervals'

/** Judged coding problems, one per problem in scripts/learn/problems/intervals.py. */
export const codeQuestions = [
  codeQ(T, 'iv-c-merge', 'merging', 'Merge intervals', 'easy', 'Merge every group of overlapping intervals into one.'),
  codeQ(T, 'iv-c-total-busy', 'merging', 'Total time covered', 'easy', 'The total length covered by segments, counting overlaps once.'),
  codeQ(T, 'iv-c-covered', 'merging', 'Remove covered intervals', 'medium', 'How many intervals remain after removing those inside another.'),
  codeQ(T, 'iv-c-can-attend', 'merging', 'Can one person attend every meeting?', 'easy', 'Can one person attend every meeting?'),
  codeQ(T, 'iv-c-longest-busy', 'merging', 'Longest busy stretch', 'easy', 'The longest stretch of back-to-back tasks.'),
  codeQ(T, 'iv-c-common-free', 'merging', 'Free time for everyone', 'medium', 'The times in the day when nobody is busy.'),
  codeQ(T, 'iv-c-insert', 'insert', 'Insert an interval', 'easy', 'Insert one interval into a sorted, clean list in one pass.'),
  codeQ(T, 'iv-c-remove', 'insert', 'Remove a range', 'medium', 'Cut a range out of a clean list of half-open intervals.'),
  codeQ(T, 'iv-c-intersect', 'insert', 'Intersection of two lists', 'medium', 'Every common interval of two sorted, clean lists.'),
  codeQ(T, 'iv-c-meet-slot', 'insert', 'Meeting scheduler', 'medium', 'The earliest slot of length d when two people are both free.'),
  codeQ(T, 'iv-c-which-interval', 'insert', 'Which interval holds x?', 'medium', 'Which interval of a clean list holds each query point.'),
  codeQ(T, 'iv-c-erase', 'greedy', 'Fewest meetings to cancel', 'medium', 'Cancel the fewest meetings so that none overlap.'),
  codeQ(T, 'iv-c-arrows', 'greedy', 'Fewest arrows to pop balloons', 'medium', 'The fewest arrows that pop every balloon.'),
  codeQ(T, 'iv-c-chain', 'greedy', 'Longest chain of pairs', 'medium', 'The longest chain of pairs where each ends before the next starts.'),
  codeQ(T, 'iv-c-cover-line', 'greedy', 'Cover a line with the fewest clips', 'medium', 'The fewest clips that cover [0, L] with no gap.'),
  codeQ(T, 'iv-c-rooms', 'rooms', 'Meeting rooms', 'medium', 'The fewest rooms that hold every meeting.'),
  codeQ(T, 'iv-c-assign-rooms', 'rooms', 'Give every meeting a room', 'medium', 'Give each meeting the lowest-numbered free room, with two heaps.'),
  codeQ(T, 'iv-c-busiest-time', 'rooms', 'The busiest moment', 'medium', 'The most meetings at one moment, and when that first happens.'),
  codeQ(T, 'iv-c-groups', 'rooms', 'Split into groups with no overlap', 'medium', 'Split closed intervals into the fewest groups with no overlap.'),
  codeQ(T, 'iv-c-car-pool', 'sweep', 'Car pooling', 'medium', 'Does the car ever carry more people than its seats?'),
  codeQ(T, 'iv-c-flights', 'sweep', 'Seat bookings on flights', 'easy', 'Total seats booked on each flight, with a difference array.'),
  codeQ(T, 'iv-c-stab', 'sweep', 'How many intervals contain x?', 'medium', 'How many intervals contain each query point.'),
  codeQ(T, 'iv-c-at-least-k', 'sweep', 'Points covered k times', 'medium', 'How many whole numbers are covered at least k times.'),
  codeQ(T, 'iv-c-population', 'sweep', 'The year with the most people', 'easy', 'The earliest year with the most people alive.'),
  codeQ(T, 'iv-c-brightest', 'sweep', 'The brightest spot on the street', 'medium', 'The brightest position on a street of lamps.'),
  codeQ(T, 'iv-c-overlap-pairs', 'sweep', 'Count overlapping pairs', 'medium', 'Count the pairs of intervals that overlap, by counting the ones that do not.'),
  codeQ(T, 'iv-c-compress', 'compress', 'Compress the values', 'easy', 'Replace each value by its rank among the distinct values.'),
  codeQ(T, 'iv-c-exactly-k', 'compress', 'Points covered exactly k times', 'medium', 'Whole numbers covered exactly k times on a line up to 10^18.'),
  codeQ(T, 'iv-c-deepest-point', 'compress', 'The most covered point', 'medium', 'The point shared by the most intervals, with huge coordinates.'),
  codeQ(T, 'iv-c-range-adds', 'compress', 'Range adds on a huge line', 'medium', 'Values at query points after range adds on a huge line.'),
]
