import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-debugging',
  problems: [
    {
      id: 'weeks',
      kind: 'like',
      title: 'Right until the second week',
      task: 'The program reads the steps of some days and prints the total of every **week**: seven days, and the last week may be shorter. The first week is always right, the others are not. Find out why, and repair it.',
      tests: [
        { input: '1 1 1 1 1 1 1 2 2\n', output: '7\n4\n' },
        { input: '30 40 50\n', output: '120\n' },
        { input: '5 5 5 5 5 5 5\n', output: '35\n' },
        { input: '1 2 3 4 5 6 7 1 2 3 4 5 6 7 9\n', output: '28\n28\n9\n' },
        { input: '4 4 4 4 4 4 4 0\n', output: '28\n0\n' },
      ],
      hints: [
        'Make it smaller: seven days with 1 step, then one more. What should the second line say, and what does it say?',
        'Print `total` at the start of every day. On which day is it wrong for the first time?',
        'Two things have to start again after a week. The program does it for one of them.',
      ],
      after: {
        idea: 'Find the first moment when a value is wrong. The fault lies just before it.',
        use: 'A debugger can wait for this moment: a watchpoint in GDB stops the program when a value changes.',
      },
      slips: [
        { id: 'every-day', out: ['1\n2\n', '50\n', '5\n', '7\n7\n9\n', '4\n0\n'], say: 'Now it only knows the last day of each week. You empty the total every day, not once a week.' },
        { id: 'too-early', out: ['0\n4\n', '120\n', '0\n', '0\n0\n9\n', '0\n0\n'], say: 'A week says 0. The total is emptied before it has been printed.' },
      ],
    },
    {
      id: 'order',
      kind: 'like',
      title: 'By height, or not?',
      task: 'Children stand in a row. The program should print `yes` if nobody is smaller than the child before, and `no` otherwise. For some rows it is wrong. Find a **short** row where it fails, then repair it.',
      tests: [
        { input: '3 1 2\n', output: 'no\n' },
        { input: '1 2 3\n', output: 'yes\n' },
        { input: '2 1\n', output: 'no\n' },
        { input: '120 120 131\n', output: 'yes\n' },
        { input: '5\n', output: 'yes\n' },
        { input: '1 3 2 4\n', output: 'no\n' },
      ],
      hints: [
        'Two children are always right. Try rows of three, such as 3 1 2.',
        'Print the answer so far in every round. When does a `no` turn into a `yes` again?',
        'One smaller child is enough. Once the answer is no, nothing that comes later can change it.',
      ],
      after: {
        idea: 'A short row that fails shows the fault better than a long one. There is less to look at.',
        use: 'People who report a bug are asked for the same thing: a small example that still shows it.',
      },
      slips: [
        { id: 'first-two', out: ['no\n', 'yes\n', 'no\n', 'yes\n', 'yes\n', 'yes\n'], say: 'Now only the first two children count. The smaller one may come later in the row.' },
        { id: 'same-height', out: ['no\n', 'yes\n', 'no\n', 'no\n', 'yes\n', 'no\n'], say: 'Two children of the same height may stand next to each other. Nobody is smaller there.' },
      ],
    },
    {
      id: 'votes',
      kind: 'mix',
      stop: 'pl-maps-sets',
      title: 'The wrong winner',
      task: 'Each word is a vote. The program should print who has the **most** votes, and how many. If two have the same, the one with the earlier first vote wins. The counting is right, the winner is not. Repair it.',
      tests: [
        { input: 'ravi asha ravi\n', output: 'ravi 2\n' },
        { input: 'asha ravi\n', output: 'asha 1\n' },
        { input: 'goa pune pune agra agra\n', output: 'pune 2\n' },
        { input: 'meena\n', output: 'meena 1\n' },
        { input: 'asha ravi meena ravi asha ravi\n', output: 'ravi 3\n' },
      ],
      hints: [
        'The counts are right, so half of the program is fine. Look at the loop that picks the winner.',
        'Print `name` and `most` in each round of that loop. Which of the two never changes?',
        'There is a new winner. What does the next name have to beat now?',
      ],
      after: {
        idea: 'Check the halves of a program one after the other. The half that is right needs no more looking.',
        use: 'This is known as the wolf fence: a fence across the land, listen for the howl, and search on that side only.',
      },
      slips: [
        { id: 'last-tie', out: ['ravi 2\n', 'ravi 1\n', 'agra 2\n', 'meena 1\n', 'ravi 3\n'], say: 'Two have the same number of votes, and the later one won. A new winner needs more votes, not just as many.' },
        { id: 'first-vote', out: ['ravi 2\n', 'asha 1\n', 'goa 1\n', 'meena 1\n', 'asha 2\n'], say: 'That is the one with the first vote, not the one with the most.' },
      ],
    },
    {
      id: 'middle',
      kind: 'hard',
      title: 'Six orders, two wrong answers',
      task: 'The program should print the **middle** one of three numbers. It has one branch for each order the numbers can be in, and **two** branches are wrong. Find both, and repair them without breaking the other four.',
      tests: [
        { input: '7 2 5\n', output: '5\n' },
        { input: '2 5 7\n', output: '5\n' },
        { input: '2 7 5\n', output: '5\n' },
        { input: '5 2 7\n', output: '5\n' },
        { input: '5 7 2\n', output: '5\n' },
        { input: '7 5 2\n', output: '5\n' },
        { input: '4 4 1\n', output: '4\n' },
        { input: '3 9 3\n', output: '3\n' },
      ],
      hints: [
        'Take 1, 2 and 3. In how many orders can you write them down?',
        'Write a small table: the three numbers, the answer you want, the answer you get. Do all six.',
        'Read a wrong branch aloud: this one is at most that one, and that one is at most the third. Who stands in between?',
      ],
      after: {
        idea: 'List every case before you change anything. After each repair, go through the whole list again.',
        use: 'The tests of SQLite, a small database, take every branch of its core both ways.',
      },
      slips: [
        { id: 'one-left', out: ['2\n', '5\n', '5\n', '5\n', '5\n', '5\n', '4\n', '3\n'], say: 'One of the two is repaired. There is another order that is still wrong: try 7 2 5.' },
        { id: 'other-left', out: ['5\n', '5\n', '5\n', '5\n', '5\n', '2\n', '4\n', '3\n'], say: 'One of the two is repaired. There is another order that is still wrong: try 7 5 2.' },
      ],
    },
  ],
}
export default set
