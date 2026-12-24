import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-arrays',
  problems: [
    {
      id: 'hills',
      kind: 'like',
      title: 'Hills on the road',
      task: 'A road is a list of heights. A **hill** is a place that is higher than the one before it and higher than the one after it. Print how many hills there are. The first and the last place are never hills.',
      tests: [
        { input: '3 8 4 9 2\n', output: '2\n' },
        { input: '1 5 5 2\n', output: '0\n' },
        { input: '9 4 7\n', output: '0\n' },
        { input: '6\n', output: '0\n' },
        { input: '1 2 3 4\n', output: '0\n' },
        { input: '9 1 6 2 8\n', output: '1\n' },
        { input: '4 8\n', output: '0\n' },
      ],
      hints: [
        'For each place you look at three items: its own, the one before and the one after.',
        'The first place has nothing before it, the last nothing after it. So where should the loop start and end?',
        'Both must be lower: the neighbour at `i - 1` **and** the one at `i + 1`.',
      ],
      after: {
        idea: 'A question about neighbours needs a place on both sides. So the loop starts one later and ends one earlier.',
        use: 'SciPy, a Python library for science, finds the peaks in a signal by comparing each value with its neighbours.',
      },
      slips: [
        { id: 'ends', out: ['2\n', '0\n', '2\n', '1\n', '1\n', '3\n', '1\n'], say: 'You counted an end of the road as a hill. An end has only one neighbour, so it never counts.' },
        { id: 'one-side', out: ['2\n', '1\n', '0\n', '0\n', '2\n', '1\n', '0\n'], say: 'You asked about one neighbour only. A road that just climbs has no hill.' },
        { id: 'flat', out: ['2\n', '2\n', '0\n', '0\n', '0\n', '1\n', '0\n'], say: 'In 1 5 5 2 the two 5s are equally high, and neither is higher than the other.' },
      ],
    },
    {
      id: 'slot-in',
      kind: 'like',
      title: 'A place in the line',
      task: 'Children stand in a line, the smallest first. One more child comes. Read their height, then the line. Put the new child in the right place, so that the line is **still in order**, and print it.',
      tests: [
        { input: '130 120 125 140 150\n', output: '120 125 130 140 150\n' },
        { input: '160 120 140\n', output: '120 140 160\n' },
        { input: '100 110 120\n', output: '100 110 120\n' },
        { input: '125 125 130\n', output: '125 125 130\n' },
        { input: '118 118\n', output: '118 118\n' },
        { input: '140 150\n', output: '140 150\n' },
      ],
      hints: [
        'Look for the first child who is taller than the new one. The new one goes in front of them.',
        'Inserting at a position makes everyone from there on move one place back.',
        'If nobody is taller, your search reaches the end, and that is the right place too.',
      ],
      after: {
        idea: 'Find the place, make room, put it in. The line was in order before, and it still is.',
        use: 'When Python sorts a list, it puts the items of short pieces into their place one by one, just like this.',
      },
      slips: [
        { id: 'replaced', out: ['120 125 130 150\n', '120 140 160\n', '100 120\n', '125 125\n', '118 118\n', '140\n'], say: 'Somebody is gone. The new child took a place that was not free. Inserting makes room first.' },
        { id: 'tallest', out: ['120 125 130 140 150\n', '160 120 140\n', '100 110 120\n', '125 125 130\n', '118 118\n', '140 150\n'], say: '160 is taller than everyone, and now stands in front. What does your search find when nobody is taller?' },
        { id: 'at-the-end', out: ['120 125 140 150 130\n', '120 140 160\n', '110 120 100\n', '125 130 125\n', '118 118\n', '150 140\n'], say: 'The new child went to the end. Adding is not the same as inserting: the line has to stay in order.' },
      ],
    },
    {
      id: 'counter',
      kind: 'mix',
      stop: 'pl-numbers',
      title: 'One more kilometre',
      task: 'The counter of a scooter shows its digits one by one. The program reads them as a list. Drive one more kilometre and print the new digits. When every digit is 9, the counter gets one digit more.',
      tests: [
        { input: '1 2 3\n', output: '1 2 4\n' },
        { input: '1 2 9\n', output: '1 3 0\n' },
        { input: '1 9 9\n', output: '2 0 0\n' },
        { input: '9 9\n', output: '1 0 0\n' },
        { input: '0\n', output: '1\n' },
        { input: '9\n', output: '1 0\n' },
        { input: '9 0 9\n', output: '9 1 0\n' },
        { input: '0 0 9\n', output: '0 1 0\n' },
      ],
      hints: [
        'Which digit changes first? Start there, and walk towards the front.',
        'A 9 becomes 0, and the digit before it has to go up too. Any other digit goes up by 1, and you are done.',
        'If the walk goes past the first digit, all of them were 9. Then a 1 is missing at the front.',
      ],
      after: {
        idea: 'This is adding on paper. A full place becomes 0 and hands a 1 to the place before it.',
        use: 'Python keeps very large numbers as a list of digits, and adds them with a carry like yours.',
      },
      slips: [
        { id: 'ten', out: ['1 2 4\n', '1 2 10\n', '1 9 10\n', '9 10\n', '1\n', '10\n', '9 0 10\n', '0 0 10\n'], say: 'One place of the counter can show 0 to 9. What does it show after 9?' },
        { id: 'one-carry', out: ['1 2 4\n', '1 3 0\n', '1 10 0\n', '10 0\n', '1\n', '1 0\n', '9 1 0\n', '0 1 0\n'], say: 'The 9 became 0, and the next digit went up. But what if that one was a 9 as well?' },
        { id: 'lost-front', out: ['1 2 4\n', '1 3 0\n', '2 0 0\n', '0 0\n', '1\n', '0\n', '9 1 0\n', '0 1 0\n'], say: 'From 99 the counter fell back to 00. The new digit at the front is missing.' },
        { id: 'one-number', out: ['1 2 4\n', '1 3 0\n', '2 0 0\n', '1 0 0\n', '1\n', '1 0\n', '9 1 0\n', '1 0\n'], say: 'You made one number of it. Then the zeros at the front are gone, but the counter still shows them.' },
      ],
    },
    {
      id: 'fair-cut',
      kind: 'hard',
      title: 'A fair cut',
      task: 'Pieces of sugar cane lie in a row, and the program reads their weights. Two friends cut the row **once**, between two pieces, so that both sides weigh the same. Print how many pieces lie on the left, or `none`.',
      tests: [
        { input: '2 3 1 4\n', output: '2\n' },
        { input: '1 1 1 3\n', output: '3\n' },
        { input: '5 1 1\n', output: 'none\n' },
        { input: '7\n', output: 'none\n' },
        { input: '4 4\n', output: '1\n' },
        { input: '3 1 2\n', output: '1\n' },
        { input: '1 5 1\n', output: 'none\n' },
        { input: '6 1 2 3\n', output: '1\n' },
      ],
      hints: [
        'Try every cut, from the left. What do you have to know about the two sides?',
        'Let the left side grow by one piece at a time. Its weight is then easy to keep.',
        'The right side is everything that is not on the left. So one sum over all pieces, made before the loop, is enough.',
      ],
      after: {
        idea: 'With the whole sum known, one running sum tells you both sides. No side is ever added up twice.',
        use: 'Some photo programs keep running sums of a picture. Then the sum of any part, large or small, takes a few steps.',
      },
      slips: [
        { id: 'middle', out: ['2\n', '2\n', '1\n', 'none\n', '1\n', '1\n', '1\n', '2\n'], say: 'You cut the number of pieces in half. The two sides should have the same weight.' },
        { id: 'position', out: ['1\n', '2\n', 'none\n', 'none\n', 'none\n', 'none\n', 'none\n', 'none\n'], say: 'That is the position of the last piece on the left, counted from 0. How many pieces is that?' },
        { id: 'piece-between', out: ['none\n', 'none\n', 'none\n', '1\n', 'none\n', 'none\n', '2\n', 'none\n'], say: 'You left one piece out, with equal weights on both sides of it. Every piece belongs to one of the friends.' },
      ],
    },
  ],
}
export default set
