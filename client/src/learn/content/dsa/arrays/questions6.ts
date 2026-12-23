import type { Question } from '../../../questions/types'

const T = 'arrays'

/** The pause-and-predict questions the format-2 lessons' animations stop on (docs/dsa/LESSON-FORMAT.md §2). */
export const questions6: Question[] = [
  {
    id: 'arr-q-ask-address', topic: T, page: 'what-is-an-array', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: an address',
    prompt: 'The array starts at address 1000 and each int takes 4 bytes. What is the address of `arr[5]`?',
    answer: 1020,
    hint: 'start + index × 4.',
    explain: '1000 + 5 × 4 = 1020. Answering 1024 counts 6 slots, as if indices started at 1; arr[5] is the sixth slot, but it is 5 steps past the start.',
  },
  {
    id: 'arr-q-ask-traverse-sum', topic: T, page: 'traversal', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: the final sum',
    prompt: 'The traversal is about to start on `4 9 2 15 7 11`. What will the running sum be when it ends?',
    answer: 48,
    explain: '4 + 9 + 2 + 15 + 7 + 11 = 48. The loop adds each element exactly once, so the final sum is the total of the array, whatever the order of visits.',
  },
  {
    id: 'arr-q-ask-insert-front', topic: T, page: 'insert-delete', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: inserting at the front',
    prompt: 'Here we insert at index 1 of a 7-element array, which moves 6 elements. If we inserted at index 0 instead, how many elements would move?',
    answer: 7,
    explain: 'Inserting at index 0 moves every one of the 7 elements one slot right. That is the worst case, n moves, which is why insertion is O(n). Answering 6 forgets that the element at index 0 moves too.',
  },
  {
    id: 'arr-q-ask-linear', topic: T, page: 'searching', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: comparisons to find 9',
    prompt: 'Searching `14 3 27 5 3 41 18 22 9 7` for 9 from the left. How many comparisons until it is found?',
    answer: 9,
    explain: '9 is at index 8, so the search compares indices 0 to 8: 9 comparisons. Answering 8 gives the index, not the count; indices start at 0, so index 8 is the ninth comparison.',
  },
  {
    id: 'arr-q-ask-rotate', topic: T, page: 'reverse-rotate', kind: 'array', difficulty: 'medium',
    title: 'Predict: after reversing the first k',
    prompt: 'The whole array is now `10 9 8 7 6 5 4 3 2 1` (k = 3). What does it look like after reversing just the first 3 elements?',
    answer: [8, 9, 10, 7, 6, 5, 4, 3, 2, 1],
    placeholder: 'e.g. 1 2 3',
    explain: 'Only indices 0…2 flip: 10 9 8 becomes 8 9 10, and the rest stays. The front block is now in its final order; reversing the rest next fixes 7…1 into 1…7.',
  },
  {
    id: 'arr-q-ask-dyn-copies', topic: T, page: 'dynamic-arrays', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: copies on this push',
    prompt: 'push(6) finds the array full: size 4, capacity 4. How many values will be copied into the new buffer?',
    answer: 4,
    explain: 'All 4 stored values move to a new buffer of 8 slots, then 6 is written. The next three pushes need no copying at all, which keeps the average cost per push small.',
  },
  {
    id: 'arr-q-ask-cyclic', topic: T, page: 'index-as-hash', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: how many swaps?',
    prompt: 'Cyclic sort runs on `3 5 2 1 4 6` (values 1…6). The first swap has just sent 3 home. How many swaps will it make in total, counting that one?',
    answer: 4,
    hint: 'Follow the cycle from index 0: where does 3 go, and what comes back?',
    explain: '3, 2, 5 and 4 each get one swap that sends them home; then 1 arrives at index 0, already home, and 6 was home from the start. 4 swaps in all. A value already in place never costs a swap.',
  },
  {
    id: 'arr-q-ask-kadane', topic: T, page: 'kadane', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: extend or restart?',
    prompt: 'cur is −2 and the next element is 4. What will cur be after this step?',
    answer: 4,
    explain: 'Extending gives −2 + 4 = 2; starting fresh gives 4. cur takes the larger, 4: the negative run so far only lowers the sum, so it is dropped. Answering 2 forgets the restart option.',
  },
  {
    id: 'arr-q-ask-majority', topic: T, page: 'majority-vote', kind: 'mcq', difficulty: 'medium',
    title: 'Predict: who survives?',
    prompt: 'The vote is about to run on `2 2 1 3 2 1 2 2 3`. Which value will be the candidate at the end?',
    options: ['1', '2', '3', 'No candidate survives'],
    answer: 1,
    explain: '2 appears 5 times out of 9, more than half, so it cannot be cancelled out: it survives. 1 and 3 together have only 4 votes, fewer than the 5 they would need to cancel every 2.',
  },
  {
    id: 'arr-q-ask-spiral', topic: T, page: '2d-arrays', kind: 'array', difficulty: 'medium',
    title: 'Predict: the inner ring',
    prompt: 'The 4 × 5 matrix holds 1…20 row by row, and the outer ring is printed. Which values does the inner ring print, in order?',
    answer: [7, 8, 9, 14, 13, 12],
    placeholder: 'e.g. 1 2 3',
    hint: 'The inner ring is rows 1…2, columns 1…3.',
    explain: 'Top row of the ring left to right: 7 8 9. Right column down: 14. Bottom row right to left: 13 12. Its left column has no cells left, because the two rows were already covered.',
  },
]
