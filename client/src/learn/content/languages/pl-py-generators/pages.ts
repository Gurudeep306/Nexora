import type { Page } from '@/learn/types'

/* Generators: the shared words. The Python is in in/python.ts. */

const pause: Page = {
  id: 'pause',
  title: 'A function that falls asleep',
  summary: 'yield hands out a value and keeps everything for later.',
  blocks: [
    {
      t: 'start',
      title: 'A function that can take a break',
      scene: 'You read a story to a child, one page each evening. You put in a bookmark, and the next evening you go on exactly there.',
      before: 'Without `yield`, a function has to work out all its values and give them back in one list.',
      trouble: 'The caller waits for all of them, even if one is enough. And a series without an end is impossible.',
      idea: '`yield` hands out one value and **falls asleep**. The next question wakes it up, and it goes on after the yield.',
      like: [
        ['book', 'The story', 'the **generator**'],
        ['note', 'The bookmark', 'the place and the variables it **keeps**'],
        ['moon', '“Tomorrow we go on”', '`yield`'],
        ['loud', '“Next page, please”', '`next(g)`'],
      ],
      terms: [
        ['Generator', 'An object that makes values one at a time. You get it by calling a function with `yield`.'],
        ['`next(g)`', 'Wakes the generator up and gives its next value.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-story-bookmark', caption: 'Try 5 evenings. What happens when no page is left?' },
    {
      t: 'reason',
      steps: [
        ['I need the values one at a time. Why not make them all?', 'Because perhaps only one is needed, and all the others would be made for nothing.'],
        ['What would a function have to do, then?', 'Give back one value, and be able to **go on** later. But `return` ends it, and everything it knew is gone.'],
        ['What does it need to go on?', 'What a reader needs: the place where it stopped, and what it had in mind there.'],
        ['So what is the difference to `return`?', 'Not “I am finished”, but “here is one, I am going to sleep”.'],
        ['Who wakes it?', 'Whoever wants the next value. As long as nobody asks, it sleeps, and costs nearly nothing.'],
        ['What are the names?', 'The word is **`yield`**. A function with a `yield` in it is a **generator**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-pause', caption: 'Watch n: it survives between the calls.' },
    { t: 'syntax', id: 'yield', title: 'yield instead of return' },
    {
      t: 'recipe',
      title: 'How to write a generator, and why',
      steps: [
        ['Write the function as if it printed each value.', 'You see the order and the loop.'],
        ['Put `yield` in place of the print.', 'The value now goes to the caller.'],
        ['Call it once and keep the result: `g = down(3)`.', 'Each call makes a new one that begins at the start.'],
        ['Use it in a `for`, or ask with `next`.', 'Nothing runs before the first question.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A shorter count, step by step',
      goal: 'Start at 2. When does the generator sleep, and when is it over?',
      algo: 'pl-py-gen-pause',
      input: { n: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Rounds of a clock',
          ask: 'A generator should give 12, 1, 2, … 11, and then 12 again, for ever. Can you write `while True`?',
          work: ['In a normal function that would never end.', 'Here it sleeps at each `yield`, until someone asks.', 'The one who asks decides when it is enough.'],
          answer: 'Yes. `while True` with a `yield` inside is quite normal.',
        },
        {
          title: 'What has run so far?',
          ask: 'The first line of a generator is `print("hello")`. You write `g = greet()`, and nothing else. What do you see?',
          work: ['The call makes the generator, asleep before the first line.', 'Nobody has asked for a value.'],
          answer: 'Nothing. “hello” comes with the first `next(g)`.',
        },
        {
          title: 'Only one page',
          ask: 'Count down from 1. How often does it fall asleep at the yield?',
          algo: 'pl-py-gen-pause',
          input: { n: '1' },
          answer: 'Once. When it is woken up, the loop is over, and so is the function.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Walking through folders', '`os.walk` yields one folder after the other.'],
        ['Writing large JSON', 'Python’s `json` encoder yields the text in pieces.'],
        ['Series without an end', 'Numbers, dates, tries. The caller decides when to stop.'],
      ],
      avoid: [
        'You need the length or `x[5]`. A generator has neither.',
        'There are only a few values, and you need them all. A list is simpler.',
      ],
    },
    { t: 'breakit', id: 'fresh', title: 'The next one, please', say: 'It should print 1 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling the function and expecting it to run: `down(3)`.', 'Nothing is printed, and no error.', 'Put it into a `for`, or ask with `next`.'],
        ['Asking `next(g)` once too often.', '`StopIteration`', 'Use a `for`, which stops by itself, or `next(g, None)`.'],
      ],
      points: [
        'Calling makes the generator; asking runs it.',
        'At `yield` it sleeps, and all its variables stay.',
        'When the function ends, the generator is used up.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why keep what you use only once?',
      scene: 'Someone reads you prices, and you add them up without writing any down. If you want the largest as well, they have to read them again.',
      before: 'You build a list of all squares and add them up.',
      trouble: 'Ten million numbers lie in memory, though you look at each of them once.',
      idea: 'A **generator expression** hands over the values one by one and forgets them. It saves memory, and it works only **once**.',
      like: [
        ['loud', 'The prices read aloud', 'the **generator**'],
        ['calculator', 'Adding up as you listen', '`sum(…)`'],
        ['list', 'A written list, if you need it twice', 'a **list**'],
      ],
      terms: [
        ['Generator expression', 'Like a list comprehension, but with round brackets: `(x * x for x in a)`.'],
        ['Used up', 'It has given its last value. Asking again gives nothing.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-story-aloud', caption: 'What do you still know at the end?' },
    {
      t: 'reason',
      steps: [
        ['How many of the prices do I need at the same time?', 'To add up, just one, and the sum so far. The ones before have done their work.'],
        ['What does a list do?', 'It keeps them all, though nobody will look at them again.'],
        ['What if they came one by one?', 'Then memory holds one value, whether there are ten or ten million.'],
        ['What do I give up for that?', 'I can’t go back. What has gone by is gone.'],
        ['When is that a problem?', 'When I need the values a second time: the sum, and then the largest. Then I should write them down.'],
        ['What are the two ways to write it?', 'Square brackets make a list: all are kept. Round ones make a **generator expression**: each value comes **once**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-once', caption: 'Each value exists only for a moment.' },
    { t: 'syntax', id: 'expr', title: 'Round brackets, not square ones' },
    {
      t: 'recipe',
      title: 'Round or square brackets? How to decide, and why',
      steps: [
        ['Count how often you go through the values.', 'A generator allows one time.'],
        ['Once: round brackets, straight into `sum`, `max` or a `for`.', 'No list is built.'],
        ['More than once: square brackets.', 'The list stays.'],
        ['If you get one from someone else, turn it into a list before a second use.', 'A used-up one gives no error, just nothing.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'The squares of 1, 5 and 2, added up twice.',
      algo: 'pl-py-gen-once',
      input: { a: '1 5 2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is anyone late?',
          ask: '5000 bus times, and you want to know whether one is later than 23:00. Must all be looked at?',
          work: ['`any(x > 2300 for x in times)` asks for one value after the other.', 'At the first True, `any` stops asking.'],
          answer: 'Only up to the first late one. With square brackets, all 5000 would be compared first.',
        },
        {
          title: 'The average',
          ask: 'g gives marks, one by one. `sum(g) / len(list(g))` should be the average. What goes wrong?',
          work: ['`sum(g)` goes through all of them.', '`list(g)` finds nothing any more: its length is 0.', 'Dividing by 0 is an error.'],
          answer: 'g is used up after the `sum`. Make a list first: `m = list(g)`.',
        },
        {
          title: 'Just one number',
          ask: 'The list holds only 6. What do the two sums say?',
          algo: 'pl-py-gen-once',
          input: { a: '6' },
          answer: '36, then 0. Even one value comes only once.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Adding up, counting, searching', '`any` and `all` even stop at the first clear answer.'],
        ['Measuring a file line by line', '`sum(len(line) for line in f)` never holds the whole file.'],
        ['Inside Python itself', '`zip`, `map` and `enumerate` give their values once too.'],
      ],
      avoid: [
        'You want to sort, or go through it twice.',
        'You want to print it to have a look. You see `<generator object …>`.',
      ],
    },
    { t: 'breakit', id: 'two-uses', title: 'Average of squares', say: 'It should print 14 and 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `len(g)`.', '`TypeError: object of type \'generator\' has no len()`', '`sum(1 for x in g)`, but that uses it up.'],
        ['Printing `list(g)` to check, and then using g.', 'The rest of the program gets nothing.', 'Keep the list: `xs = list(g)`.'],
      ],
      points: [
        'Round brackets: one at a time, once. Square brackets: all, again and again.',
        'Even `in` uses values up.',
        'A used-up generator is silent.',
      ],
    },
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
    {
      t: 'start',
      title: 'A line of helpers',
      scene: 'Washing up: one washes, one dries, one puts away. No one waits until everything is washed. Each plate goes down the line on its own.',
      before: 'You make a new list after each step: all lines, all clean ones, all errors.',
      trouble: 'A large file is in memory three times. And if you want only the first hit, all the work was still done.',
      idea: 'Each step is a small generator that takes from the one **before** it. A value goes through all steps before the next one comes.',
      like: [
        ['people', 'The helpers', 'the **steps**'],
        ['hand', '“Give me the next one”', 'the last step **pulls**'],
        ['recycle', 'One plate on its way', 'one value in memory'],
      ],
      but: 'Real helpers all work at the same time. Here only one step runs at any moment.',
      terms: [
        ['Pipeline', 'Several steps in a row, each working on what the one before gives.'],
        ['Pull', 'The last step asks, and the question goes back to the beginning.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-story-washing', caption: 'After how many jobs is the first plate ready, each way?' },
    {
      t: 'reason',
      steps: [
        ['What has to happen to each value?', 'Always the same steps, one after the other: read, clean, choose.'],
        ['Do I have to finish a step for all of them first?', 'No. The second plate doesn’t need to be washed before the first one is dried.'],
        ['What do I save if each one goes through alone?', 'I never need a place for all the half-finished ones. And the first result is there early.'],
        ['Who sets it going?', 'The last step. It asks the one before it for a value, which asks the one before that.'],
        ['What if the last one stops asking?', 'Then nothing moves any more, and the rest is never even read.'],
        ['What is such a row called?', 'A **pipeline**. Each step is a small generator that takes from the one before.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-pipe', caption: 'The end pulls. The beginning only answers.' },
    { t: 'syntax', id: 'chain', title: 'Each step takes the one before' },
    {
      t: 'recipe',
      title: 'How to build one, and why',
      steps: [
        ['Write each step as one short line: read, clean, choose, change.', 'Each one can be read and tested alone.'],
        ['Give each step the one before it.', 'Nothing runs yet.'],
        ['At the end, put something that asks: `for`, `sum`, `list`.', 'It pulls the values through.'],
        ['Keep the file open until then.', 'The reading happens at the end.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three are wanted',
      goal: 'From 5, −2, 6, 8 and 9, take three. Which numbers are never looked at?',
      algo: 'pl-py-gen-pipe',
      input: { a: '5 -2 6 8 9', k: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The first error of the day',
          ask: 'A log file has a million lines. You want the first one with “error” in it. How many are read?',
          work: ['`lines = (x.strip() for x in f)`, then `bad = (x for x in lines if "error" in x)`.', '`next(bad)` pulls one line after the other through both.', 'At the first hit it stops.'],
          answer: 'Only the lines up to that one.',
        },
        {
          title: 'Nobody asks',
          ask: 'You write three steps, and no `for`, no `sum`, no `list` at the end. What does the program do?',
          work: ['Each step waits for the one behind it to ask.', 'Behind the last one there is nobody.'],
          answer: 'Nothing, and without an error. Something at the end has to pull.',
        },
        {
          title: 'None gets through',
          ask: 'All the numbers are negative. What comes out, and how many were looked at?',
          algo: 'pl-py-gen-pipe',
          input: { a: '-3 -1 -8', k: '2' },
          answer: 'Nothing comes out, and all three were looked at. It could not know that no good one follows.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Log files', 'Read, take apart, keep the errors, count.'],
        ['Files larger than memory', 'Only one line is there at a time.'],
        ['Stopping early', 'After the third match, the rest isn’t read.'],
      ],
      avoid: [
        'A step needs all values, such as sorting. There the line has to wait.',
        'You want to see each result in between. Lists are easier to look at.',
      ],
    },
    { t: 'breakit', id: 'late', title: 'Times two, or times ten?', say: 'It should print [2, 4].' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the last step.', 'Nothing happens. No output, no error.', 'Something has to ask, for example a `for`.'],
        ['Closing the file before the end pulls.', '`ValueError: I/O operation on closed file.`', 'Put the last step inside the `with`.'],
      ],
      points: [
        'The end pulls, the beginning answers.',
        'One value goes the whole way, then the next.',
        'Small steps with good names read like a recipe.',
      ],
    },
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
    sizes = (int(row[-1]) for row in rows if row and row[-1].isdigit())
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
    {
      t: 'start',
      title: 'Let someone else answer for a while',
      scene: 'You guide visitors through a museum. In the second room, a colleague takes over and shows everything there. Then you go on with the third room.',
      before: 'You loop over the inner generator and yield each value again.',
      trouble: 'Two more lines at each place. With trees, you easily forget one of the branches.',
      idea: '`yield from` hands over to another generator. All its values go **straight to the caller**, and then you continue.',
      like: [
        ['person', 'The guide', 'your **generator**'],
        ['people', 'The colleague for one room', 'the **inner** generator'],
        ['hand', '“Please take over”', '`yield from`'],
      ],
      terms: [
        ['Tree', 'Data where each part can have parts of its own, like folders in folders.'],
        ['Recursion', 'A function that calls itself for a smaller part.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-story-museum', caption: 'Try 0 pictures in room 2.' },
    {
      t: 'reason',
      steps: [
        ['My generator should also give the values of another one. What is the simple way?', 'A loop: take each value from the other, and yield it again.'],
        ['What does this loop really do?', 'Nothing of its own. It only passes things through.'],
        ['Can I say that in one go?', 'Yes: “all of yours now, and then it is my turn again”.'],
        ['Where is this most useful?', 'In a tree. A tree is a value with two smaller trees. The smaller ones need the very same function.'],
        ['In which order do the values come?', 'In the order I write it: the left part, then my own value, then the right part.'],
        ['How do I write “all of yours”?', '**`yield from`** and the other generator.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-gen-from', caption: 'Left, itself, right. At every node.' },
    { t: 'syntax', id: 'from', title: 'All that the other one gives' },
    {
      t: 'recipe',
      title: 'How to walk through something nested, and why',
      steps: [
        ['Deal with the smallest case: nothing there, or a single value.', 'This is where the recursion ends.'],
        ['For each part, `yield from` the same function.', 'A part has the same shape as the whole.'],
        ['Yield your own value at the right place.', 'Before, between or after: this decides the order.'],
        ['Loop over the outer call.', 'The caller sees one flat row of values.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another tree, step by step',
      goal: '4, 2, 6 and 1 are in the tree. In which order do they come out?',
      algo: 'pl-py-gen-from',
      input: { a: '4 2 6 1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Boxes in boxes',
          ask: '`[1, [2, 3], [4, [5]]]` should come out as 1, 2, 3, 4, 5. What does the function do with each item?',
          work: ['A number: yield it.', 'A list: `yield from flat(item)`, the same function for the smaller list.', 'For `[4, [5]]` that happens a second time, inside.'],
          answer: 'Two cases, and it works however deep the boxes go.',
        },
        {
          title: 'Three lists in a row',
          ask: 'You have morning, noon and evening, three lists of songs. One generator should play all of them.',
          work: ['`yield from morning`, `yield from noon`, `yield from evening`.', 'It works with lists too, not only with generators.'],
          answer: 'Three lines. An empty list simply gives nothing.',
        },
        {
          title: 'Already in order',
          ask: '1, 2 and 3 are put in, in this order. What comes out?',
          algo: 'pl-py-gen-from',
          input: { a: '1 2 3' },
          answer: '1 2 3. The tree leans to the right, but the walk is the same.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading code', 'Python’s `ast` module walks through a program’s tree with `yield`.'],
        ['Folders in folders', 'Give all files, however deep they lie.'],
        ['Joining several sources', 'First the old entries, then the new ones.'],
      ],
      avoid: [
        'The nesting may be a thousand deep. Python’s call stack ends there.',
        'Just one list after the other. `itertools.chain` does that.',
      ],
    },
    { t: 'breakit', id: 'no-from', title: 'Count down', say: 'It should print 3 2 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `yield walk(t.left)` without from.', 'You get `<generator object walk …>` among the values.', '`yield from walk(t.left)`'],
        ['Using `yield from` with a single number.', '`TypeError: \'int\' object is not iterable`', 'For one value, a plain `yield`.'],
      ],
      points: [
        '`yield x` gives one value, `yield from xs` gives all of xs.',
        'Calling a generator inside another doesn’t run it. Somebody must ask.',
        'The order of the lines is the order of the values.',
      ],
    },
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
