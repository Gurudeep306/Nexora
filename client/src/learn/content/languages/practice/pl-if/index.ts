import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-if',
  problems: [
    {
      id: 'pump',
      kind: 'like',
      title: 'The water tank',
      task: 'Read how full a tank is, in percent. Below 20 print `pump on`, above 90 print `pump off`, otherwise `wait`.',
      tests: [
        { input: '12\n', output: 'pump on\n' },
        { input: '20\n', output: 'wait\n' },
        { input: '90\n', output: 'wait\n' },
        { input: '95\n', output: 'pump off\n' },
        { input: '55\n', output: 'wait\n' },
      ],
      hints: [
        'There are three answers, and exactly one of them is printed.',
        '`if`, then `else if`, then `else` for the rest.',
        'Try 20 and 90 by hand. "Below" and "above" leave both of them out.',
      ],
      slips: [
        { id: 'edges', out: ['pump on\n', 'pump on\n', 'pump off\n', 'pump off\n', 'wait\n'], say: 'At exactly 20 and 90 nothing should happen yet.' },
        { id: 'two-answers', out: ['pump on\nwait\n', 'wait\n', 'wait\n', 'pump off\n', 'wait\n'], say: 'Two lines came out. The second question is asked even when the first was right.' },
      ],
    },
    {
      id: 'month',
      kind: 'like',
      title: 'How long is the month?',
      task: 'Read the number of a month. Print how many days it has, with 28 for February. For a number that is no month, print `no such month`.',
      tests: [
        { input: '2\n', output: '28\n' },
        { input: '11\n', output: '30\n' },
        { input: '12\n', output: '31\n' },
        { input: '8\n', output: '31\n' },
        { input: '13\n', output: 'no such month\n' },
        { input: '0\n', output: 'no such month\n' },
        { input: '4\n', output: '30\n' },
        { input: '6\n', output: '30\n' },
        { input: '9\n', output: '30\n' },
      ],
      hints: [
        'Which months have 30 days? There are only four: 4, 6, 9 and 11.',
        'Deal with the special ones first: no month at all, then February, then the four.',
        'All that is left has 31 days.',
      ],
      slips: [
        { id: 'any-number', out: ['28\n', '30\n', '31\n', '31\n', '31\n', '31\n', '30\n', '30\n', '30\n'], say: '13 and 0 are no months. Ask for them before the rest gets 31.' },
        { id: 'odd-even', out: ['28\n', '31\n', '30\n', '30\n', 'no such month\n', 'no such month\n', '30\n', '30\n', '31\n'], say: "It doesn't go odd, even all year. July and August both have 31 days." },
      ],
    },
    {
      id: 'last-bus',
      kind: 'mix',
      stop: 'pl-numbers',
      title: 'The last bus',
      task: 'The last bus leaves at 21:30. Read the time as hour and minute. Print how many minutes are left. Print `now` at 21:30, and `gone` after that.',
      tests: [
        { input: '21 10\n', output: '20\n' },
        { input: '20 45\n', output: '45\n' },
        { input: '21 30\n', output: 'now\n' },
        { input: '22 5\n', output: 'gone\n' },
        { input: '6 0\n', output: '930\n' },
        { input: '21 45\n', output: 'gone\n' },
      ],
      hints: [
        'Turn both times into minutes since midnight. 21:30 is 21 times 60, plus 30.',
        'Take one from the other. The result tells you which of the three cases it is.',
        'Above 0, exactly 0, below 0: a chain with three parts.',
      ],
      slips: [
        { id: 'hundred', out: ['20\n', '85\n', 'now\n', 'gone\n', '1530\n', 'gone\n'], say: 'An hour has 60 minutes, not 100. From 20:45 to 21:30 it is not 85.' },
        { id: 'zero', out: ['20\n', '45\n', '0\n', 'gone\n', '930\n', 'gone\n'], say: 'At 21:30 the word `now` is wanted, not a 0.' },
        { id: 'hour-only', out: ['20\n', '45\n', 'now\n', 'gone\n', '930\n', '-15\n'], say: 'At 21:45 the hour is still 21, but the bus has left. A number below 0 means the same as `gone`.' },
      ],
    },
    {
      id: 'ride-home',
      kind: 'hard',
      title: 'Auto or taxi?',
      task: 'An auto takes 25 rupees per km. A taxi takes 50 for the first 4 km together, then 12 for each further km. Read the km. Print the cheaper one and its price, or `same` and the price.',
      tests: [
        { input: '1\n', output: 'auto 25\n' },
        { input: '2\n', output: 'same 50\n' },
        { input: '3\n', output: 'taxi 50\n' },
        { input: '4\n', output: 'taxi 50\n' },
        { input: '6\n', output: 'taxi 74\n' },
      ],
      hints: [
        'Work out both prices first. Compare only after that.',
        'The taxi starts at 50. Only beyond 4 km something is added: how many km is that for 6?',
        'Three cases at the end: auto is less, taxi is less, or both are equal.',
      ],
      slips: [
        { id: 'every-km', out: ['auto 25\n', 'auto 50\n', 'auto 75\n', 'taxi 98\n', 'taxi 122\n'], say: 'The first 4 km are in the 50 already. The 12 is only for the km after them.' },
        { id: 'tie', out: ['auto 25\n', 'taxi 50\n', 'taxi 50\n', 'taxi 50\n', 'taxi 74\n'], say: 'For 2 km both cost 50, so neither is cheaper. That needs an answer of its own.' },
      ],
    },
  ],
}
export default set
