import type { Page } from '@/learn/types'

/* Generators: the shared words. The Python is in in/python.ts. */

const pause: Page = {
  id: 'pause',
  title: 'A function that falls asleep',
  summary: 'yield hands out a value and keeps everything for later.',
  blocks: [
    { t: 'viz', algo: 'pl-py-gen-pause', caption: 'Watch n: it survives between the calls.' },
    { t: 'syntax', id: 'yield', title: 'yield instead of return' },
    {
      t: 'lab',
      id: 'when',
      title: 'When does it run?',
      ask: {
        q: 'In which order are the three printed?',
        options: ['start, made, 1', 'made, start, 1', 'made, 1, start'],
        miss: ['numbers() alone runs nothing.', '', 'It comes to the print before the yield.'],
        answer: 1,
        why: 'Calling makes only the generator. The first next lets it run.',
      },
    },
    { t: 'breakit', id: 'fresh', title: 'The next one, please', say: 'It should print 1 2.' },
    { t: 'arrange', id: 'evens', title: 'Even numbers without end', goal: 'Give out 0, 2, 4 and so on, for ever. Three are taken: 0 2 4.' },
    {
      t: 'make',
      id: 'collatz',
      title: 'Down to 1',
      task: 'Write the generator `steps(n)`: it gives n, then halves an even number, or makes **3n + 1** of an odd one, until it has given **1**. Print all the values, and how many there are.',
      tests: [
        { input: '6\n', output: '6 3 10 5 16 8 4 2 1\n9\n' },
        { input: '1\n', output: '1\n1\n' },
      ],
      hints: ['First `yield n`, then change n.', '`while n != 1:` changes n and yields it.', 'Halve with `n // 2`, so that it stays an int.'],
      slips: [
        { id: 'no-one', out: ['6 3 10 5 16 8 4 2\n8\n', '\n0\n'], say: 'The 1 at the end is missing. It should be given out, too.' },
        { id: 'no-start', out: ['3 10 5 16 8 4 2 1\n8\n', '\n0\n'], say: 'The first number is missing. Give n out before you change it.' },
      ],
    },
    { t: 'check', ids: ['ge-pa-call', 'ge-pa-keep', 'ge-pa-return'] },
    {
      t: 'deeper',
      title: 'What is kept while it sleeps',
      blocks: [
        {
          t: 'md',
          md: `A normal call has a frame on the stack that disappears at return. The frame of a generator lives on the **heap**, inside the generator object. That is why it can be put away and taken out again. \`g.gi_frame.f_locals\` lets you look at its variables.

\`return x\` in a generator ends it. The value sits in the StopIteration, and \`yield from\` hands it on.

\`g.send(v)\` wakes it up and gives it a value: \`x = yield y\`. Before \`async\`, whole programs were built that way. Today you rarely need it.

Read more: [Yield expressions](https://docs.python.org/3/reference/expressions.html#yield-expressions), [PEP 255](https://peps.python.org/pep-0255/). Ramalho, *Fluent Python*, chapter 17. Slatkin, *Effective Python*, "Consider Generators Instead of Returning Lists".`,
        },
      ],
    },
  ],
}

const once: Page = {
  id: 'once',
  title: 'Only once',
  summary: 'It saves memory, because it keeps nothing.',
  blocks: [
    { t: 'viz', algo: 'pl-py-gen-once', caption: 'Each value exists only for a moment.' },
    { t: 'syntax', id: 'expr', title: 'Round brackets, not square ones' },
    {
      t: 'lab',
      id: 'in-eats',
      title: 'Looking also takes',
      ask: {
        q: 'What is printed?',
        options: ['True [3, 4]', 'True [0, 1, 2, 3, 4]', 'True [2, 3, 4]'],
        miss: ['', 'What in has looked at is gone.', 'in has taken the 2 as well.'],
        answer: 0,
        why: 'in pulls until it finds the 2. Only what comes after it is left.',
      },
    },
    { t: 'breakit', id: 'two-uses', title: 'Average of squares', say: 'It should print 14 and 9.' },
    {
      t: 'make',
      id: 'ratio',
      title: 'Above the average',
      task: 'You get a generator `marks` that can be used only once. Print the average with one decimal, and how many marks are **above** it.',
      tests: [
        { input: '50 60 100\n', output: '70.0 1\n' },
        { input: '40 40\n', output: '40.0 0\n' },
      ],
      hints: ['You need the marks twice: for the average, and to compare.', '`marks = list(marks)` keeps them all.', '`sum(m > average for m in marks)` counts the True ones.'],
      slips: [
        { id: 'dry', out: ['70.0 0\n', '40.0 0\n'], say: 'None is above the average? The generator was used up by the time you counted.' },
        { id: 'at-least', out: ['70.0 1\n', '40.0 2\n'], say: 'A mark equal to the average is not above it.' },
      ],
    },
    { t: 'check', ids: ['ge-on-which', 'ge-on-memory', 'ge-on-zip'] },
    {
      t: 'deeper',
      title: 'How much does it save?',
      blocks: [
        {
          t: 'md',
          md: `\`sum([x * x for x in range(10_000_000)])\` first builds a list of about 400 MB, with its numbers. \`sum(x * x for x in range(10_000_000))\` needs a few hundred bytes. The time is about the same.

If the brackets of the generator are the only argument, you may leave them out, as here.

A list is right when you need the values twice, want their number, or want to look at \`xs[5]\`.

The dangerous thing is that a used-up generator is silent. If a function goes through its argument twice, take a list, or say so clearly.

Read more: [Generator expressions](https://docs.python.org/3/reference/expressions.html#generator-expressions), [PEP 289](https://peps.python.org/pep-0289/). Slatkin, *Effective Python*, "Be Defensive when Iterating over Arguments". Ramalho, *Fluent Python*, chapter 17.`,
        },
      ],
    },
  ],
}

const pipe: Page = {
  id: 'pipe',
  title: 'Small steps in a row',
  summary: 'A file of 50 GB, and only one line of it in memory.',
  blocks: [
    { t: 'viz', algo: 'pl-py-gen-pipe', caption: 'The end pulls. The beginning only answers.' },
    { t: 'syntax', id: 'chain', title: 'Each step takes the one before' },
    {
      t: 'lab',
      id: 'order',
      title: 'In which order?',
      ask: {
        q: 'What is printed?',
        options: ['in1 out1 in2 out2', 'in1 in2 out1 out2', 'out1 out2 in1 in2'],
        miss: ['', 'That would be a list: first all in, then all out.', 'It must come in before it can go out.'],
        answer: 0,
        why: 'Each value goes the whole way before the next one is fetched.',
      },
    },
    { t: 'breakit', id: 'late', title: 'Times two, or times ten?', say: 'It should print [2, 4].' },
    { t: 'arrange', id: 'errors', title: 'Only the errors', goal: 'Take the lines apart, keep the errors, print their texts in big letters: DISK FULL.' },
    {
      t: 'make',
      id: 'average',
      title: 'The average so far',
      task: 'The input has one number per line, some lines are **empty**, and `end` stops it. After each number, print the average **so far** with one decimal. Do it with generators.',
      tests: [
        { input: '10\n\n20\n30\nend\n99\n', output: '10.0\n15.0\n20.0\n' },
        { input: '4\n5\nend\n', output: '4.0\n4.5\n' },
      ],
      hints: ['One generator `numbers(lines)` cleans up: skip empty lines, `return` at end.', 'A second one, `averages(xs)`, keeps total and count, and yields after each.', '`for a in averages(numbers(sys.stdin)):` puts them together.'],
      slips: [
        { id: 'ignores-end', out: ['10.0\n15.0\n20.0\n39.8\n', '4.0\n4.5\n'], say: 'The 99 behind end was counted. A return ends a generator.' },
        { id: 'only-last', out: ['20.0\n', '4.5\n'], say: 'Only the last average comes out. yield belongs inside the loop.' },
      ],
    },
    { t: 'check', ids: ['ge-pi-pull', 'ge-pi-lines', 'ge-pi-stop'] },
    {
      t: 'deeper',
      title: 'Going through a big log file',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`python
with open("server.log", encoding="utf-8") as f:
    rows = (line.split() for line in f)
    sizes = (int(row[-1]) for row in rows if row[-1].isdigit())
    print(sum(sizes))
\`\`\`

Four lines, any size of file. Only do not forget: the work happens at \`sum\`, so the file must still be open there.

A generator expression looks up its variables when it **runs**. Only the first \`in …\` is worked out at once. That is what goes wrong in the example above.

The tools for such chains, \`islice\`, \`takewhile\`, \`chain\`, are in *itertools*.

Read more: David Beazley, [Generator Tricks for Systems Programmers](https://www.dabeaz.com/generators/). Beazley and Jones, *Python Cookbook*, recipe 4.13. Ramalho, *Fluent Python*, chapter 17.`,
        },
      ],
    },
  ],
}

const from: Page = {
  id: 'from',
  title: 'yield from: hand on to another',
  summary: 'Trees and nested lists in five lines.',
  blocks: [
    { t: 'viz', algo: 'pl-py-gen-from', caption: 'Left, itself, right. At every node.' },
    { t: 'syntax', id: 'from', title: 'All that the other one gives' },
    {
      t: 'lab',
      id: 'two-parts',
      title: 'With and without from',
      ask: {
        q: 'What is printed?',
        options: ["['a', 'b', 'cd']", "['a', 'b', 'c', 'd']", "['ab', 'cd']"],
        miss: ['', 'The second line has no from.', 'yield from takes "ab" apart.'],
        answer: 0,
        why: 'yield from "ab" gives the letters one by one. yield "cd" gives the text as a whole.',
      },
    },
    { t: 'breakit', id: 'no-from', title: 'Count down', say: 'It should print 3 2 1.' },
    {
      t: 'make',
      id: 'flat',
      title: 'Lists in lists in lists',
      task: 'The input is a nested list in JSON. Write the generator `flat(x)` that gives all the **numbers** in order, however deep they are. Print them, then their sum.',
      tests: [
        { input: '[1, [2, [3, 4]], 5]\n', output: '1 2 3 4 5\n15\n' },
        { input: '[[[7]], [], 1]\n', output: '7 1\n8\n' },
      ],
      hints: ['If x is a list, go through its parts.', 'For each part: `yield from flat(part)`.', 'If x is no list, it is a number: `yield x`.'],
      slips: [
        { id: 'one-level', out: ['1 2 5\n8\n', '1\n1\n'], say: 'Numbers deep inside are missing. Each part has to go through flat again.' },
        { id: 'backwards', out: ['5 4 3 2 1\n15\n', '1 7\n8\n'], say: 'All are there, but in the wrong order. Go through the parts from the front.' },
      ],
    },
    { t: 'check', ids: ['ge-fr-same', 'ge-fr-order', 'ge-fr-text'] },
    {
      t: 'deeper',
      title: 'What else yield from does',
      blocks: [
        {
          t: 'md',
          md: `\`yield from g\` is more than \`for x in g: yield x\`. It connects the caller directly with g: what you \`send\` or \`throw\` goes in there, and the \`return\` value of g comes out: \`result = yield from g\`.

\`await\` grew out of exactly this. The first \`asyncio\` used \`yield from\` where you write \`await\` today.

Very deep trees reach the limit of Python's call stack, about 1000. Then keep a list as your own stack, and no recursion.

Read more: [PEP 380](https://peps.python.org/pep-0380/). Ramalho, *Fluent Python*, chapter 17. Slatkin, *Effective Python*, "Compose Multiple Generators with yield from".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [pause, once, pipe, from]
