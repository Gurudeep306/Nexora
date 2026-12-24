import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-memory',
  problems: [
    {
      id: 'joined',
      kind: 'like',
      title: 'One list behind the other',
      task: 'The program has read two lists. Finish `joined`, so that it hands back a **new** list: everything from the first, and behind it everything from the second. The two old lists must stay as they are.',
      tests: [
        { input: '2 3\n1 2\n7 8 9\n', output: '1 2\n7 8 9\n1 2 7 8 9\n' },
        { input: '1 1\n5\n5\n', output: '5\n5\n5 5\n' },
        { input: '3 1\n4 5 6\n1\n', output: '4 5 6\n1\n4 5 6 1\n' },
        { input: '2 0\n3 4\n', output: '3 4\n\n3 4\n' },
        { input: '0 2\n6 7\n', output: '\n6 7\n6 7\n' },
      ],
      hints: [
        'How long is the new list? As long as both old ones together.',
        'First copy everything from the first list to the front of the new one.',
        'The second list does not begin at place 0 of the new list. At which place does it?',
      ],
      after: {
        idea: 'New memory of the right size, then two copies. The second one starts where the first one ended.',
        use: 'When a slice in Go is full, `append` does this: it makes a larger array and copies everything over.',
      },
      slips: [
        { id: 'over', out: ['1 2\n7 8 9\n7 8 9 0 0\n', '5\n5\n5 0\n', '4 5 6\n1\n1 5 6 0\n', '3 4\n\n3 4\n', '\n6 7\n6 7\n'], say: 'The second list was written over the first one. In the new list its places come after all the others.' },
        { id: 'turned', out: ['1 2\n7 8 9\n7 8 9 1 2\n', '5\n5\n5 5\n', '4 5 6\n1\n1 4 5 6\n', '3 4\n\n3 4\n', '\n6 7\n6 7\n'], say: 'Both are there, but the second list stands in front.' },
        { id: 'grown', out: ['1 2 7 8 9\n7 8 9\n1 2 7 8 9\n', '5 5\n5\n5 5\n', '4 5 6 1\n1\n4 5 6 1\n', '3 4\n\n3 4\n', '6 7\n6 7\n6 7\n'], say: 'The first list has grown. You added to the old one instead of making a new one.', langs: ['java', 'python', 'js'] },
      ],
    },
    {
      id: 'photos',
      kind: 'like',
      title: 'A photo after every day',
      task: 'Three money boxes start with 0. Every day one rupee goes into one of them; the program reads which. Keep a **copy** of the three amounts after each day. At the end the program prints all copies, a line for each day.',
      tests: [
        { input: '1 1 3\n', output: '1 0 0\n2 0 0\n2 0 1\n' },
        { input: '2\n', output: '0 1 0\n' },
        { input: '3 2 1 3\n', output: '0 0 1\n0 1 1\n1 1 1\n1 1 2\n' },
        { input: '2 2 2\n', output: '0 1 0\n0 2 0\n0 3 0\n' },
      ],
      hints: [
        'The adding is done. What is missing is keeping the amounts of today.',
        'If the list holds the boxes themselves, tomorrow’s rupee shows up in today’s line too.',
        'Make a list of its own for each day, with the three amounts in it, and keep that one.',
      ],
      after: {
        idea: 'What will change later has to be copied now. A second name for the same boxes keeps nothing.',
        use: 'Git keeps the history of a project like this: every commit is a picture of all files at that moment.',
      },
      slips: [
        { id: 'same-boxes', out: ['2 0 1\n2 0 1\n2 0 1\n', '0 1 0\n', '1 1 2\n1 1 2\n1 1 2\n1 1 2\n', '0 3 0\n0 3 0\n0 3 0\n'], say: 'Every line shows the last day. You kept the same three boxes again and again, not a copy of them.', langs: ['c', 'java', 'python', 'js', 'go'] },
        { id: 'morning', out: ['0 0 0\n1 0 0\n2 0 0\n', '0 0 0\n', '0 0 0\n0 0 1\n0 1 1\n1 1 1\n', '0 0 0\n0 1 0\n0 2 0\n'], say: 'Each photo is one day old. It was taken before the rupee went in.' },
        { id: 'today-only', out: ['1 0 0\n1 0 0\n0 0 1\n', '0 1 0\n', '0 0 1\n0 1 0\n1 0 0\n0 0 1\n', '0 1 0\n0 1 0\n0 1 0\n'], say: 'Only today’s rupee is in the photo. The money of the days before is still in the boxes.' },
      ],
    },
    {
      id: 'highest',
      kind: 'mix',
      stop: 'pl-functions',
      title: 'The stack at its highest',
      task: 'Read a log: a name means that this function is **called**, a `-` that the newest call **returns**. Print the calls that were on the stack when it was highest, the oldest first. If that happened more than once, take the first time.',
      tests: [
        { input: 'main pay print - tax - -\n', output: 'main pay print\n' },
        { input: 'main\n', output: 'main\n' },
        { input: 'main a - b - c - -\n', output: 'main a\n' },
        { input: 'main a b - - c d e - - - -\n', output: 'main c d e\n' },
        { input: 'a - b c - -\n', output: 'b c\n' },
        { input: 'main a b - c\n', output: 'main a b\n' },
      ],
      hints: [
        'Keep the stack in a list: a name goes to the end, a `-` takes the last one off.',
        'After each call, ask whether the stack is higher now than ever before.',
        'If it is, keep a **copy** of the stack. The stack itself goes on changing.',
      ],
      after: {
        idea: 'Keep the best so far, and keep it as a copy, because the stack goes on changing.',
        use: 'Python watches the height of its own stack, and stops a program whose calls go too deep.',
      },
      slips: [
        { id: 'second-time', out: ['main pay tax\n', 'main\n', 'main c\n', 'main c d e\n', 'b c\n', 'main a c\n'], say: 'The stack was just as high before. A new record has to be higher, not equal.' },
        { id: 'never-returns', out: ['main pay print tax\n', 'main\n', 'main a b c\n', 'main a b c d e\n', 'a b c\n', 'main a b c\n'], say: 'All calls are in it. A function that has returned is no longer on the stack.' },
        { id: 'not-a-copy', out: ['main\n', 'main\n', '\n', '\n', '\n', 'main a c\n'], say: 'You kept the stack itself, and it went on changing. What is left is how it looked at the end.', langs: ['java', 'python', 'js'] },
      ],
    },
    {
      id: 'named',
      kind: 'hard',
      title: 'Who still leads to it?',
      task: 'Each line changes one name. `a new`: a gets a new block. `a b`: a now leads to the block of b. `a none`: a leads nowhere. Print how many blocks can still be reached through a name at the end.',
      tests: [
        { input: 'a new\nb a\na none\n', output: '1\n' },
        { input: 'a new\na new\n', output: '1\n' },
        { input: 'a new\nb new\nc a\na b\n', output: '2\n' },
        { input: 'a new\na none\n', output: '0\n' },
        { input: 'a new\nb a\nc b\n', output: '1\n' },
        { input: 'a new\nb new\nb a\nc none\nd c\n', output: '1\n' },
        { input: 'a new\nb none\na b\n', output: '0\n' },
      ],
      hints: [
        'Give every new block a number of its own. A name then holds a number.',
        '`a b` copies the number from b to a. No new block is made.',
        'At the end, look at the numbers the names hold. Two names can hold the same one.',
      ],
      after: {
        idea: 'Names and blocks are two different things. Count the blocks that some name still leads to.',
        use: 'Go cleans its memory with this question: what no name leads to any more, not even by a detour, is free again.',
      },
      slips: [
        { id: 'names', out: ['1\n', '1\n', '3\n', '0\n', '3\n', '2\n', '0\n'], say: 'You counted names. Two names can lead to one block, and that is still one block.' },
        { id: 'every-new', out: ['1\n', '2\n', '2\n', '1\n', '1\n', '2\n', '1\n'], say: 'You counted every block that was ever made. Some of them have no name any more.' },
      ],
    },
  ],
}
export default set
