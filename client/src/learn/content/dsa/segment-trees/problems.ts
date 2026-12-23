import { codeQ } from '../../assemble'

const T = 'segment-trees'

/** Judged coding problems — one per problem in scripts/learn/problems/segment_trees_parts/. */
export const codeQuestions = [
  codeQ(T, 'rq-c-static-sum', 'prefix-limits', 'Range sums on a fixed array', 'easy', 'Answer many range sums on an array that never changes.'),
  codeQ(T, 'rq-c-matrix-sum', 'prefix-limits', 'Rectangle sums in a grid', 'medium', 'Sums of rectangles in a grid, with prefix sums in two dimensions.'),
  codeQ(T, 'rq-c-diff-array', 'prefix-limits', 'Many range additions', 'easy', 'Apply many range additions, then print the array once.'),
  codeQ(T, 'rq-c-subarray-k', 'prefix-limits', 'Subarrays with sum k', 'medium', 'Count the subarrays whose sum is exactly k, negatives included.'),
  codeQ(T, 'rq-c-static-min', 'sparse-table', 'Range minimum on a fixed array', 'medium', 'Up to a million range minimums, each in O(1).'),
  codeQ(T, 'rq-c-range-gcd', 'sparse-table', 'Range GCD', 'medium', 'The gcd of a range of a fixed array.'),
  codeQ(T, 'rq-c-max-minus-min', 'sparse-table', 'Spread of a range', 'medium', 'The largest minus the smallest value of a range.'),
  codeQ(T, 'rq-c-longest-calm', 'sparse-table', 'Longest calm stretch', 'medium', 'The longest stretch whose largest and smallest values differ by at most k.'),
  codeQ(T, 'rq-c-point-sum', 'fenwick', 'Point add, range sum', 'medium', 'Add to one value, ask for range sums.'),
  codeQ(T, 'rq-c-inversions', 'fenwick', 'Count inversions', 'medium', 'Count the pairs that are out of order.'),
  codeQ(T, 'rq-c-smaller-right', 'fenwick', 'Smaller values to the right', 'medium', 'For every position, how many smaller values come after it.'),
  codeQ(T, 'rq-c-range-add-point', 'fenwick', 'Range add, point value', 'medium', 'Add to a range, ask for one value.'),
  codeQ(T, 'rq-c-range-add-sum', 'fenwick', 'Range add, range sum', 'hard', 'Add to ranges and ask for range sums, with two Fenwick trees.'),
  codeQ(T, 'rq-c-distinct', 'fenwick', 'Distinct values in a range', 'hard', 'How many different values a range holds, answered offline.'),
  codeQ(T, 'rq-c-count-le', 'fenwick', 'Count values at most x', 'hard', 'How many values in a range are at most x, answered offline.'),
  codeQ(T, 'rq-c-point-min', 'segment-tree', 'Point set, range minimum', 'medium', 'Change single values and ask for range minimums.'),
  codeQ(T, 'rq-c-min-count', 'segment-tree', 'Minimum and how often', 'medium', 'The minimum of a range and how many times it appears.'),
  codeQ(T, 'rq-c-gcd-update', 'segment-tree', 'Range GCD with updates', 'medium', 'Change single values and ask for the gcd of a range.'),
  codeQ(T, 'rq-c-alt-sum', 'segment-tree', 'Alternating sums', 'medium', 'Range sums whose signs alternate from the start of the range.'),
  codeQ(T, 'rq-c-add-min', 'lazy', 'Range add, range minimum', 'hard', 'Add to ranges and ask for range minimums, with lazy tags.'),
  codeQ(T, 'rq-c-assign-sum', 'lazy', 'Range assign, range sum', 'hard', 'Set whole ranges to a value and ask for range sums.'),
  codeQ(T, 'rq-c-flip', 'lazy', 'Flip switches, count the lights', 'hard', 'Flip every switch in a range and count the ones that are on.'),
  codeQ(T, 'rq-c-add-assign', 'lazy', 'Add, assign and sum', 'hard', 'Range add and range assign together, with tags that compose.'),
  codeQ(T, 'rq-c-first-reach', 'seg-tricks', 'Where the running total reaches k', 'medium', 'The first position where the prefix sum reaches k, with updates.'),
  codeQ(T, 'rq-c-hotel', 'seg-tricks', 'Rooms for every group', 'medium', 'Give each group the first hotel with enough free rooms.'),
  codeQ(T, 'rq-c-kth-one', 'seg-tricks', 'The k-th switch that is on', 'medium', 'Flip switches and find the k-th one that is on.'),
  codeQ(T, 'rq-c-max-subarray', 'seg-tricks', 'Best subarray in a range', 'hard', 'The largest subarray sum inside a range, with updates.'),
  codeQ(T, 'rq-c-brackets', 'seg-tricks', 'Longest correct bracket subsequence', 'hard', 'The longest balanced bracket subsequence inside a range.'),
  codeQ(T, 'rq-c-kth-smallest', 'seg-tricks', 'K-th smallest in a changing bag', 'hard', 'Add and remove numbers and ask for the k-th smallest.'),
  codeQ(T, 'rq-c-first-ge-from', 'seg-tricks', 'First big value from a position', 'hard', 'The first position from l onwards with a value of at least x.'),
]
