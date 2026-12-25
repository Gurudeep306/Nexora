import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-closures',
  problems: [
    {
      id: 'two-ways',
      kind: 'like',
      title: 'One list, two functions',
      task: 'Finish `show_all`: it gets a list and a function, and prints what the function makes of each number, one on a line. Call it **twice**: first with doubling, then with squaring.',
      tests: [
        { input: '1 2 3\n', output: '2\n4\n6\n1\n4\n9\n' },
        { input: '5\n', output: '10\n25\n' },
        { input: '0 -4\n', output: '0\n-8\n0\n16\n' },
      ],
      hints: [
        'Inside `show_all` the function has a name, like any other value. Call it by that name.',
        'The list stays as it is. Only print what comes back.',
        'Handing a function over means giving its name, without the brackets of a call.',
      ],
      slips: [
        { id: 'same', out: ['2\n4\n6\n2\n4\n6\n', '10\n10\n', '0\n-8\n0\n-8\n'], say: 'Both rounds double. The second call needs the other function.' },
        { id: 'plain', out: ['1\n2\n3\n1\n2\n3\n', '5\n5\n', '0\n-4\n0\n-4\n'], say: 'You print the numbers themselves. The function was handed over but never called.' },
      ],
    },
    {
      id: 'two-counters',
      kind: 'like',
      title: 'Two counters at the bank',
      task: 'A bank has counters 1 and 2, and each gives out its **own** numbers: 1, 2, 3 and so on. The program has read at which counter each person asks. Print the number each one gets.',
      tests: [
        { input: '1 1 2 1\n', output: '1\n2\n1\n3\n' },
        { input: '2 2 2\n', output: '1\n2\n3\n' },
        { input: '1 2 1 2\n', output: '1\n1\n2\n2\n' },
      ],
      hints: [
        'The function that makes a counter is there. How many counters does the bank need?',
        'Every call of it makes a new one, with a memory of its own.',
        'Make both **before** the loop. Inside it, only ask the right one.',
      ],
      slips: [
        { id: 'shared', out: ['1\n2\n3\n4\n', '1\n2\n3\n', '1\n2\n3\n4\n'], say: 'All draw from the same roll. Each counter needs a memory of its own.' },
        { id: 'fresh', out: ['1\n1\n1\n1\n', '1\n1\n1\n', '1\n1\n1\n1\n'], say: 'Everybody gets number 1. A new counter is made for each person, and forgets the ones before.' },
      ],
    },
    {
      id: 'first-above',
      kind: 'mix',
      stop: 'pl-loops',
      title: 'The first one above',
      task: 'Read a limit, then some numbers. Make a small function that knows the limit and says whether a number is **above** it. `find_first` prints the first number that passes, or `none`.',
      tests: [
        { input: '10\n4 12 30\n', output: '12\n' },
        { input: '50\n4 12\n', output: 'none\n' },
        { input: '5\n5 6 7\n', output: '6\n' },
        { input: '-3\n-8 -2 0\n', output: '-2\n' },
      ],
      hints: [
        'The small function gets one number. The limit comes from outside, from where it was made.',
        '`find_first` walks through the list and asks for each number. When may it stop?',
        '`none` is right only after the whole list was asked.',
      ],
      slips: [
        { id: 'last', out: ['30\n', 'none\n', '7\n', '0\n'], say: 'Your loop went on after it had found one. The first one ends the search.' },
        { id: 'equal', out: ['12\n', 'none\n', '5\n', '-2\n'], say: "5 is not above 5. The limit itself doesn't pass." },
      ],
    },
    {
      id: 'recipe',
      kind: 'hard',
      title: 'A recipe for numbers',
      task: 'Read a number, then a recipe of steps: 1 adds 3, 2 doubles, 3 squares. Put the functions into a **list**, in the order of the recipe. Then run them one after the other and print the result.',
      tests: [
        { input: '5\n1 2\n', output: '16\n' },
        { input: '5\n2 1\n', output: '13\n' },
        { input: '2\n3 3 1\n', output: '19\n' },
        { input: '4\n2\n', output: '8\n' },
      ],
      hints: [
        'A list can hold functions like any other values.',
        'First walk through the recipe and put the right function into the list for each step.',
        'Then walk through the list. What comes out of one function goes into the next.',
      ],
      slips: [
        { id: 'fresh', out: ['10\n', '8\n', '5\n', '8\n'], say: 'Every step started from the number you read. It should start from what the step before made.' },
        { id: 'backwards', out: ['13\n', '16\n', '625\n', '8\n'], say: 'The steps ran from the last to the first. The order matters.' },
      ],
    },
  ],
}
export default set
