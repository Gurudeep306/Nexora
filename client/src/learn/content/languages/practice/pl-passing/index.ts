import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-passing',
  problems: [
    {
      id: 'clock-on',
      kind: 'like',
      title: 'Move the clock on',
      task: "Read hour, minute and how many minutes pass, 0 to 59. The function should bring the **caller's** clock to the new time. After 59 minutes comes the next hour, after 23 comes 0.",
      tests: [
        { input: '10 50 20\n', output: '11 10\n' },
        { input: '23 30 45\n', output: '0 15\n' },
        { input: '5 0 0\n', output: '5 0\n' },
        { input: '8 15 44\n', output: '8 59\n' },
        { input: '7 40 20\n', output: '8 0\n' },
      ],
      hints: [
        'The call is in place. What is missing are the sums inside the function.',
        'Add the minutes first. What if there are now 60 or more?',
        '60 minutes make one hour, and `% 24` turns 24 into 0.',
      ],
      slips: [
        { id: 'untouched', out: ['10 50\n', '23 30\n', '5 0\n', '8 15\n', '7 40\n'], say: 'The clock still shows the old time. Did the new one ever reach the caller?' },
        { id: 'seventy', out: ['10 70\n', '23 75\n', '5 0\n', '8 59\n', '7 60\n'], say: 'No clock shows 70 minutes. From 60 on, an hour is full.' },
        { id: 'sixty', out: ['11 10\n', '0 15\n', '5 0\n', '8 59\n', '7 60\n'], say: 'No clock shows 60 minutes. That is the moment when the next hour begins.' },
      ],
    },
    {
      id: 'back-of-queue',
      kind: 'like',
      title: 'To the back of the queue',
      task: "The program has read a queue. Finish the function that moves the **first** one to the back, in the caller's own list. Everybody else moves up one place.",
      tests: [
        { input: '1 2 3 4\n', output: '2 3 4 1\n' },
        { input: '7\n', output: '7\n' },
        { input: '5 9\n', output: '9 5\n' },
        { input: '8 8 3\n', output: '8 3 8\n' },
      ],
      hints: [
        'Everybody moves up one place. What happens to the first one when the second moves there?',
        'Keep the first one in a variable before anything is written over.',
        'Walk through the list from position 1 and copy each one a place to the front.',
      ],
      slips: [
        { id: 'lost', out: ['2 3 4 2\n', '7\n', '9 9\n', '8 3 8\n'], say: 'The first one is gone. Place 0 was written over before anyone kept it.' },
        { id: 'same', out: ['1 2 3 4\n', '7\n', '5 9\n', '8 8 3\n'], say: "The caller's queue is as before. Something moved, but not in this list." },
      ],
    },
    {
      id: 'pour',
      kind: 'mix',
      stop: 'pl-if',
      title: 'Pour it over',
      task: 'Read the ml in two bottles and how much the second one can **hold**. Pour from the first into the second until the first is empty or the second is full. Print both.',
      tests: [
        { input: '8 5 10\n', output: '3 10\n' },
        { input: '3 5 10\n', output: '0 8\n' },
        { input: '7 10 10\n', output: '7 10\n' },
        { input: '0 4 9\n', output: '0 4\n' },
      ],
      hints: [
        'First find out how much still fits into the second bottle.',
        'You pour the smaller of two amounts: what is there, or what fits.',
        'What goes into one bottle has to leave the other. And both changes must reach the caller.',
      ],
      slips: [
        { id: 'spill', out: ['0 13\n', '0 8\n', '0 17\n', '0 4\n'], say: "The second bottle runs over. It can't take more than its room." },
        { id: 'magic', out: ['8 10\n', '3 8\n', '7 10\n', '0 4\n'], say: 'The second got its share, but the first is still as full as before.' },
      ],
    },
    {
      id: 'in-place',
      kind: 'hard',
      title: 'Already in the right place',
      task: 'Children stand in a row. If they lined up by height, how many would **not have to move**? Print that number, then the row as it stands. Two of the same height count as in place.',
      tests: [
        { input: '10 30 20\n', output: '1\n10 30 20\n' },
        { input: '30 10 20\n', output: '0\n30 10 20\n' },
        { input: '1 2 3\n', output: '3\n1 2 3\n' },
        { input: '40 10 30 20 50\n', output: '2\n40 10 30 20 50\n' },
      ],
      hints: [
        'You need two rows at once: the one that stands there, and the same one sorted.',
        "Make a list of your own first, then sort that. Sorting the caller's list would spoil it.",
        'Then walk through both side by side and count the places where they agree.',
      ],
      slips: [
        { id: 'spoiled', out: ['3\n10 20 30\n', '3\n10 20 30\n', '3\n1 2 3\n', '5\n10 20 30 40 50\n'], say: "You sorted the caller's own row, so everybody seems to be in place already." },
        { id: 'movers', out: ['2\n10 30 20\n', '3\n30 10 20\n', '0\n1 2 3\n', '3\n40 10 30 20 50\n'], say: 'You counted those who have to move. The others were asked for.' },
      ],
    },
  ],
}
export default set
