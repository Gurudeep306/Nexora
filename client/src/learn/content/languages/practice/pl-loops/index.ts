import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-loops',
  problems: [
    {
      id: 'digits-back',
      kind: 'like',
      title: 'Last digit first',
      task: 'Read a whole number, 0 or more. Print its digits, the **last one first**, one on each line.',
      tests: [
        { input: '472\n', output: '2\n7\n4\n' },
        { input: '0\n', output: '0\n' },
        { input: '100\n', output: '0\n0\n1\n' },
        { input: '9\n', output: '9\n' },
      ],
      hints: [
        '`% 10` gives the last digit. Whole division by 10 takes it away.',
        'Do both, again and again, until nothing is left.',
        'Try 0 by hand. One digit has to be printed even then.',
      ],
      slips: [
        { id: 'nothing', out: ['2\n7\n4\n', '', '0\n0\n1\n', '9\n'], say: '0 has a digit too. Your loop ends before it starts.' },
        { id: 'whole', out: ['472\n47\n4\n', '0\n', '100\n10\n1\n', '9\n'], say: 'That is the whole number, getting shorter. Print only its last digit each time.' },
      ],
    },
    {
      id: 'rain',
      kind: 'like',
      title: 'A week of rain',
      task: 'The program has read how many millimetres of rain fell each day. Print the **total** and the number of **wet days**, those with more than 0.',
      tests: [
        { input: '0 5 0 12 1\n', output: '18 3\n' },
        { input: '0 0\n', output: '0 0\n' },
        { input: '7\n', output: '7 1\n' },
        { input: '3 3 3 0\n', output: '9 3\n' },
      ],
      hints: [
        'Two things are kept through the loop: a sum and a count. Both start at 0.',
        'The rain is added every day. The count grows only on some days.',
        'Print once, after the loop.',
      ],
      slips: [
        { id: 'every-day', out: ['18 5\n', '0 2\n', '7 1\n', '9 4\n'], say: 'You counted the dry days too. Only days with more than 0 are wet.' },
        { id: 'last', out: ['1 3\n', '0 0\n', '7 1\n', '0 3\n'], say: "That is the last day's rain. Each day has to be added to what is there already." },
      ],
    },
    {
      id: 'over',
      kind: 'mix',
      stop: 'pl-if',
      title: 'One over of cricket',
      task: 'The program has read what happened on each ball: the runs, or -1 for a **wicket**. Print runs and wickets like a scoreboard: `12/1`.',
      tests: [
        { input: '4 0 -1 1 6 1\n', output: '12/1\n' },
        { input: '0 0 0 0 0 0\n', output: '0/0\n' },
        { input: '-1 -1 2 0 1 4\n', output: '7/2\n' },
      ],
      hints: [
        'Each ball is one of two things. That is a question for an `if` inside the loop.',
        '-1 stands for a wicket. It must never reach the sum of the runs.',
        'Two variables, both from 0. After the loop, print them with a slash and no spaces.',
      ],
      slips: [
        { id: 'minus', out: ['11/1\n', '0/0\n', '5/2\n'], say: 'Each wicket took one run away. -1 is a sign here, not a number to add.' },
        { id: 'swapped', out: ['1/12\n', '0/0\n', '2/7\n'], say: 'Runs come first on a scoreboard, then the wickets.' },
      ],
    },
    {
      id: 'runner-up',
      kind: 'hard',
      title: 'The runner-up',
      task: 'The program has read the scores of a quiz. Print the **second highest** score. Equal scores share a place, so 90, 90, 72 has 72 in second place. If there is none, print `none`.',
      tests: [
        { input: '72 90 35 90 58\n', output: '72\n' },
        { input: '50 50\n', output: 'none\n' },
        { input: '8 3\n', output: '3\n' },
        { input: '-5 -2 -9\n', output: '-5\n' },
        { input: '4\n', output: 'none\n' },
        { input: '20 90 50\n', output: '50\n' },
      ],
      hints: [
        'First find the highest, in a loop of its own.',
        'Then look for the highest of those that are **below** it. A second loop is fine.',
        'What if nobody is below it? Remember in a variable whether you found anyone.',
      ],
      slips: [
        { id: 'highest', out: ['90\n', '50\n', '8\n', '-2\n', '4\n', '90\n'], say: 'That is the winner. The runner-up has to be below the highest score.' },
        { id: 'from-zero', out: ['72\n', 'none\n', '3\n', 'none\n', 'none\n', '50\n'], say: 'Scores can be below 0 in this quiz. Start from the first one you find, not from 0.' },
        { id: 'not-kept', out: ['58\n', 'none\n', '3\n', '-9\n', 'none\n', '50\n'], say: 'Whenever a new highest score comes, the old one falls to second place. Yours is lost there.' },
        { id: 'places', out: ['90\n', '50\n', '3\n', '-5\n', 'none\n', '50\n'], say: 'Two equal scores took first and second place here. They share one place, so look for a score below them.' },
        { id: 'first-below', out: ['72\n', 'none\n', '3\n', '-5\n', 'none\n', '20\n'], say: 'That is the first score below the highest. A better one may still follow.' },
      ],
    },
  ],
}
export default set
