import type { Page } from '@/learn/types'

/*
 * Loops, in the seven-beat format (../AUTHORING.md): the shared words.
 * Everything written in a language is in in/<language>.ts.
 */

const whileLoop: Page = {
  id: 'while',
  title: 'Again, until it is false',
  summary: 'A loop asks a question. While the answer is yes, it goes round again.',
  blocks: [
    {
      t: 'start',
      title: 'Why loops exist',
      scene: 'You have 1 rupee, and it doubles every day. On which day will you have 1000? You can’t say beforehand. You go day by day and look.',
      before: 'Without repeating, a program for ten days holds the same lines ten times.',
      trouble: 'One change means ten changes. And here you don’t even know how many days to write.',
      idea: 'Write the work **once**. Ask a yes-or-no question before each round, and go round again while the answer is yes.',
      like: [
        ['question', 'Still less than 1000?', 'the **test**'],
        ['calendar', 'Count one more day', 'the **body**'],
        ['coins', 'The money doubles', 'the **update**'],
      ],
      terms: [
        ['Pass', 'One time round the loop.'],
        ['Condition', 'A question whose answer is only true or false, such as `n > 0`.'],
        ['Test', 'Asking the condition, before every pass.'],
        ['Update', 'The line that changes what the next test sees.'],
      ],
    },
    { t: 'viz', algo: 'pl-loop-story-rupee', caption: 'The problem itself, day by day. Try a goal of 1.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', '1 rupee, and 1000 is the goal. The question is how many days lie between them.'],
        ['Can I write one line for each day?', 'Only if I knew how many days there are. That number is exactly what I am looking for.'],
        ['What is the same on every day?', 'The money doubles, and one more day has passed. The same work each time, so I write it once.'],
        ['When must it stop?', 'When there is enough. So before each day I ask: is it still less than 1000?'],
        ['Will the answer ever change?', 'Yes, because the doubling moves the money towards 1000. Without that line the answer would stay yes for good.'],
        ['What do I call this?', { any: 'Ask, work, change, and ask again: a **loop**. This one is steered by its question alone, a `while` loop.', go: 'Ask, work, change, and ask again: a **loop**. Go writes every loop with `for`; other languages call this one a `while` loop.' }],
      ],
    },
    { t: 'viz', algo: 'pl-loop-ring', caption: 'Test, body, update, and back to the test.' },
    { t: 'syntax', id: 'while', title: 'The parts of a while loop' },
    {
      t: 'recipe',
      title: 'How to build one, and why each step is there',
      steps: [
        ['Set the starting value before the loop.', 'The first test needs something to look at.'],
        ['Write the test: what must be true to go round again?', 'It is asked before every pass, so a loop may run zero times.'],
        ['Write the body: the work of one pass.', 'It is written once and runs on every pass.'],
        ['Update the value the test looks at.', 'If it never changes, the answer stays yes, and the loop never ends.'],
      ],
    },
    {
      t: 'lab',
      id: 'digits',
      title: 'How many digits?',
      stdin: '4721\n',
      ask: {
        q: 'The input is 4721. How many times does the body run?',
        options: ['3', '4', '5', 'It never stops'],
        answer: 1,
        why: 'n goes 4721, 472, 47, 4, then 0. Four passes, one for each digit.', miss: ['n is 4 after three passes, and 4 is still above 0.', '', 'That counts the last test too, but it says no: the body does not run.', 'Each pass drops a digit, so n does reach 0.'],
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Count the digits of 4721 by dropping the last digit until nothing is left.',
      lab: 'digits',
      rows: [
        { do: 'Read the number. No digit is counted yet.', now: { n: '4721', digits: '0' } },
        { do: '4721 is above 0, so go in. Count one, then drop the 1.', now: { n: '472', digits: '1' } },
        { do: '472 is above 0. Count one, drop the 2.', now: { n: '47', digits: '2' } },
        { do: '47 is above 0. Count one, drop the 7.', now: { n: '4', digits: '3' } },
        { do: '4 is above 0 too. Count one, and nothing is left of n.', now: { n: '0', digits: '4' } },
        { do: '0 is not above 0. Leave the loop and print the count.', now: { n: '0', digits: '4' }, out: 'digits: 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A phone battery',
          ask: 'It is at 64% and loses 9% every hour. After how many hours is it below 20%?',
          work: ['Start: 64%, and 0 hours.', 'Go round while it is **20 or more**. That is the question.', 'Each pass takes 9 away and adds an hour: 55, 46, 37, 28, 19.', '19 is not 20 or more, so the loop ends.'],
          answer: '5 hours.',
        },
        {
          title: 'Square tiles for a floor',
          ask: 'A floor is 12 by 18 feet. What is the largest square tile that covers it with no cutting?',
          work: ['Keep two numbers, 12 and 18. Go round while they differ.', 'Each pass takes the smaller from the larger. 18 − 12 leaves 12 and 6.', '12 − 6 leaves 6 and 6.', 'They are equal, so the loop ends. Nobody knew beforehand that two passes would do.'],
          answer: '6 feet. This is Euclid’s method, more than 2000 years old.',
        },
        {
          title: 'A start that is over already',
          ask: 'The animation counted down from 3. What does it print when n starts at 0?',
          algo: 'pl-loop-ring',
          input: { n: '0' },
          answer: 'Only `go!`. The first test says no, so the body never runs.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Asking until the answer is right', 'On Linux, `sudo` asks for your password again after a wrong one. By default you get three tries in all.'],
        ['Reading until the end', 'A program reads a file line by line and can’t know how many lines will come.'],
        ['Going on until a value is reached', 'The rupee that doubles until it is 1000. You write that loop yourself, further down.'],
      ],
      avoid: ['You know the number of passes, or you have a list to walk. A `for` loop, on the next pages, says that more clearly.'],
    },
    { t: 'breakit', id: 'no-update', title: 'Count down from 3', say: 'It should print 3, 2, 1, then `go!`.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking the loop leaves in the middle of the body.', 'A line you expected to be skipped runs once more.', 'The test is asked once per pass. The rest of the body still runs.'],
        ['Setting the start inside the loop.', 'It never ends: each pass begins again from the start.', 'Set it once, above the loop.'],
      ],
      points: [
        'Test, body, update, and back to the test.',
        'The test comes first, so the body may run zero times.',
        'Something in the body must move towards a no.',
        'The last test says no: always one test more than passes.',
      ],
    },
    { t: 'arrange', id: 'halves', title: 'Keep halving', goal: 'Start at 100. Print it, halve it, and stop when nothing is left.' },
    {
      t: 'make',
      id: 'doubling',
      title: 'Double every day',
      task: 'You start with 1 rupee and it doubles every day. Read a goal. Print how many days it takes to have **at least** that much.',
      tests: [
        { input: '10\n', output: '4\n' },
        { input: '8\n', output: '3\n' },
        { input: '1\n', output: '0\n' },
        { input: '1000\n', output: '10\n' },
      ],
      hints: ['You need two variables: the money you have, and the days that passed.', 'Go round while the money is less than the goal.', 'In the body: double the money, then add 1 to the days. Print the days after the loop.'],
      slips: [
        { id: 'one-more', out: ['4\n', '4\n', '1\n', '10\n'], say: 'Right, except when the money lands exactly on the goal: then it is one day too many. Look at your test.' },
        { id: 'prints-money', out: ['16\n', '8\n', '1\n', '1024\n'], say: 'That is the money at the end. The task asks how many days it took.' },
        { id: 'no-update', out: [null, null, '0\n', null], say: 'It never stops, except when the goal is 1. Does the money grow inside your loop?' },
      ],
    },
    {
      t: 'bridge',
      id: 'while',
      title: 'The same loop in another language',
      rows: [
        { id: 'test', name: 'Go round while' },
        { id: 'block', name: 'What repeats' },
        { id: 'step', name: 'One less' },
        { id: 'tenth', name: 'A tenth of it' },
        { id: 'forever', name: 'Loop forever' },
      ],
    },
    { t: 'check', ids: ['lp-while-count', 'lp-while-zero', 'lp-while-forever', 'lp-while-once'] },
    {
      t: 'deeper',
      title: 'Test at the end',
      blocks: [
        { t: 'viz', algo: 'pl-loop-do', caption: 'The body comes first, so it always runs at least once.' },
        {
          t: 'lab',
          id: 'digits-zero',
          title: 'Zero has one digit',
          stdin: '0\n',
          ask: {
            q: 'The input is 0. What does it print?',
            options: ['digits: 0', 'digits: 1', 'nothing'],
            answer: 1,
            why: 'The body runs once before the first test. A `while` loop would have said 0.', miss: ['The body runs before anyone asks, so count is already 1.', '', 'The program always prints once, after the loop.'],
          },
        },
      ],
    },
  ],
}

const forLoop: Page = {
  id: 'for',
  title: 'Counting with for',
  summary: 'Start, test and step, together on one line.',
  blocks: [
    {
      t: 'start',
      title: 'When you know how many',
      scene: 'A food stall wants a price card for 1, 2, 3, 4 and 5 plates. You know the first line, the last line, and that each line adds one plate.',
      before: 'With `while`, the start stands above the loop, the test on top, and the step at the bottom.',
      trouble: 'Three places to look at. Forget the step at the bottom, and the loop never ends.',
      idea: 'A counting loop needs a start, a test and a step. `for` keeps them **together on one line**, so none can be forgotten.',
      like: [
        ['flag', 'Begin with 1 plate', 'the **start**'],
        ['question', 'Still 5 plates or fewer?', 'the **test**'],
        ['plus', 'One plate more', 'the **step**'],
      ],
      terms: [
        ['Counter', 'The variable that counts the passes, often called `i`.'],
        ['Range', 'All the numbers from a start up to an end. The end is often left out.'],
      ],
    },
    { t: 'viz', algo: 'pl-loop-story-card', caption: 'Nothing here has to be found out: every line is known beforehand.' },
    {
      t: 'reason',
      steps: [
        ['What do I know before I begin?', 'The first line is 1, the last is 5, and every line adds one. So I also know there are five lines.'],
        ['What changes from line to line?', 'Only the number of plates. The price follows from it.'],
        ['So what must I remember?', 'One number: the line I am on. That is the counter.'],
        ['What could I forget?', 'With `while`: to start the counter, to test it, or to move it on. Three places, three ways to go wrong.'],
        ['Can the three stand together?', { any: 'Yes, on one line: start, test, step. That is a **counting `for` loop**.', python: 'Yes: `range` holds the start, the end and the step, and a **`for` loop** takes one number after another from it.', rust: 'Yes: a range such as `1..=5` holds the start and the end, and a **`for` loop** takes one number after another from it.' }],
      ],
    },
    { t: 'viz', algo: 'pl-loop-for', caption: 'Always one question more than passes. Try 0.' },
    { t: 'syntax', id: 'for', title: 'The parts of a for loop' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Say how many passes you want.', 'That number decides the end, so say it before you type.'],
        ['Choose the first number.', 'Start at 0 for places in a list, and at 1 when people read the numbers.'],
        ['Choose the end, and check whether it is included.', 'One number too few or too many is the usual fault of a counting loop.'],
        ['Use the counter in the body.', 'It has a new value on every pass, so the same line gives a new result.'],
      ],
    },
    {
      t: 'worked',
      title: 'A shorter run, step by step',
      goal: 'The same loop with n = 2. Count the questions, then the passes.',
      algo: 'pl-loop-for',
      input: { n: '2' },
    },
    {
      t: 'lab',
      id: 'evens',
      title: 'Counting in twos',
      ask: {
        q: 'Which numbers does it print?',
        options: ['0 2 4 6 8', '0 2 4 6 8 10', '2 4 6 8 10', '0 1 2 3 4'],
        answer: 0,
        why: 'It starts at 0 and stops before 10. The end is not included.', miss: ['', '10 is the end, and the end is left out.', 'The start is 0, and 0 is printed.', 'That goes up by one; this loop goes up by two.'],
      },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Saving for a week',
          ask: 'You save 1 rupee on day 1, 2 on day 2, and so on. How much is it after day 7?',
          work: ['Seven days, known beforehand: count from 1 to 7.', 'The counter is also the amount of that day, so each pass adds it.', 'After days 1 to 4 you have 1, 3, 6, 10.', 'After days 5 to 7 you have 15, 21, 28.'],
          answer: '28 rupees.',
        },
        {
          title: 'Counting down in twos',
          ask: 'A display shows 10, 8, 6 and so on, down to 0. How many numbers does it show?',
          work: ['The start is 10, and the step is −2.', '0 must still be shown, so the test is “0 or more”.', 'The passes: 10, 8, 6, 4, 2, 0.'],
          answer: 'Six. From 10 to 0 there are five steps, and the start counts too.',
        },
        {
          title: 'A card with no lines',
          ask: 'n is 0 in the loop of the animation. How many passes, and how many questions?',
          algo: 'pl-loop-for',
          input: { n: '0' },
          answer: 'No pass, and one question. The loop is right for 0 without an extra `if`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Doing something a fixed number of times', '`ping -c 5` sends five packets to a computer, then stops.'],
        ['Working with places', 'Seat 1, seat 2, seat 3: the counter is the seat number.'],
        ['Taking every second or every tenth', 'Change the step, and the loop skips the rest.'],
      ],
      avoid: ['You can’t say how many passes beforehand: use `while`.', 'You want the items of a list and not their places: the next page has a loop for that.'],
    },
    { t: 'breakit', id: 'off-by-one', title: 'Add 1 to 5', say: 'It should print 15.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting the counter to reach the end that was left out.', 'The last line of output is missing.', 'From 0 up to 5, with 5 left out, the last number is 4. Move the end by one.'],
        ['Changing the counter inside the body too.', { any: 'Numbers are skipped.', python: 'Nothing changes: the next pass takes the next number of the range anyway.', rust: 'The compiler refuses: `i` can’t be changed.' }, 'Leave the counter to the loop.'],
      ],
      points: [
        'Start, test and step stand on one line.',
        'From 0 up to n, with n left out, is exactly n passes.',
        { any: 'Counting down needs a smaller end and a step of −1.', rust: 'Counting down: write the range upwards and add `.rev()`.' },
        'Known count: `for`. Unknown count: `while`.',
      ],
    },
    { t: 'arrange', id: 'countdown', title: 'Countdown', goal: 'Print 5, 4, 3, 2, 1, then `go!`.' },
    {
      t: 'make',
      id: 'table',
      title: 'A times table',
      task: 'Read a number. Print its table from 1 to 5, one answer on each line.',
      tests: [
        { input: '3\n', output: '3\n6\n9\n12\n15\n' },
        { input: '7\n', output: '7\n14\n21\n28\n35\n' },
        { input: '0\n', output: '0\n0\n0\n0\n0\n' },
      ],
      hints: ['Five lines of output means five passes.', 'Let `i` go from 1 to 5, with 5 included.', 'On each pass, print the number times `i`.'],
      slips: [
        { id: 'stops-early', out: ['3\n6\n9\n12\n', '7\n14\n21\n28\n', '0\n0\n0\n0\n'], say: 'Four lines, not five. What is the last number `i` gets?' },
        { id: 'from-zero', out: ['0\n3\n6\n9\n12\n', '0\n7\n14\n21\n28\n', '0\n0\n0\n0\n0\n'], say: 'Your table begins at 0 times the number. Where should `i` begin?' },
        { id: 'six-lines', out: ['0\n3\n6\n9\n12\n15\n', '0\n7\n14\n21\n28\n35\n', '0\n0\n0\n0\n0\n0\n'], say: 'Six lines, and the first is 0 times the number. The table starts at 1.' },
      ],
    },
    {
      t: 'bridge',
      id: 'for',
      title: 'Counting in another language',
      rows: [
        { id: 'up', name: '0 to 4' },
        { id: 'both', name: '1 to 5' },
        { id: 'down', name: '5 down to 1' },
        { id: 'twos', name: 'In twos' },
        { id: 'inside', name: 'Change i in the body' },
      ],
    },
    { t: 'check', ids: ['lp-for-order', 'lp-for-range', 'lp-for-count', 'lp-for-rust'] },
    {
      t: 'deeper',
      title: 'Why the end is left out',
      blocks: [
        {
          t: 'md',
          md: `Counting from 0 and stopping **before** n looks odd at first. It pays off three times:

- The number of passes is the end minus the start: 0 to 5 is five passes.
- Two halves fit together. 0 to 3, then 3 to 5, touches every number once.
- The places in a list of n items are 0 to n − 1, exactly what the loop gives.

Edsger Dijkstra argued for this in a short note in 1982, *Why numbering should start at zero*.`,
        },
        {
          t: 'only',
          langs: ['c', 'cpp'],
          blocks: [
            {
              t: 'callout',
              kind: 'pitfall',
              title: 'Counting down with an unsigned number',
              md: '`for (unsigned i = 5; i >= 0; i--)` never ends. An unsigned number is never below 0: after 0 comes 4294967295. Use `int` to count down.',
            },
          ],
        },
      ],
    },
  ],
}

const forEach: Page = {
  id: 'for-each',
  title: 'One item at a time',
  summary: 'When you want the items, not the counting.',
  blocks: [
    {
      t: 'start',
      title: 'When you want the items',
      scene: 'How many students passed? A teacher takes the top sheet of the pile, looks at the marks, then takes the next, until none is left.',
      before: 'You could count the positions 0, 1, 2 and fetch the item at each one yourself.',
      trouble: 'Count one too few, and the last student is missed. One too many, and you ask for a sheet that isn’t there.',
      idea: {
        any: 'Let the loop fetch. On every pass it puts the **next item** in your variable, and it stops by itself after the last one.',
        c: 'Think in items, not in numbers. C has no loop that fetches, so count the positions and take the **item** out first.',
      },
      like: [
        ['pages', 'The pile of sheets', 'the **list**'],
        ['page', 'The sheet in your hand', 'the **variable** of the loop'],
        ['tick', 'Looking at its marks', 'the **body**'],
      ],
      but: 'A pile gets smaller. The list stays whole: the loop only looks.',
      terms: [
        ['List', 'Many values kept in order under one name.'],
        ['Item', 'One of those values.'],
        ['Position', 'The place of an item. The first position is 0.'],
      ],
    },
    { t: 'viz', algo: 'pl-loop-story-pile', caption: 'The teacher never says “sheet number 2”.' },
    {
      t: 'reason',
      steps: [
        ['What do I ask of each sheet?', 'One thing: are these marks 40 or more?'],
        ['Does it matter which place the sheet has?', 'No. Third or fourth, the question is the same. I need the marks, not a number for the place.'],
        ['So what should I hold on each pass?', 'The sheet itself. One name, and a new sheet in it every time.'],
        ['What has to outlive the sheet?', 'The count. It begins at 0 before the first sheet, and stays when a sheet is put away.'],
        ['When am I done?', { any: 'When no sheet is left. The pile knows that, so I don’t have to count.', c: 'When as many sheets were seen as there are. C does not know that number, so I keep it.' }],
        ['Who fetches the next one, then?', { any: 'The loop can. A loop that hands you each item in turn is called a **for-each loop**.', c: 'You do: a `for` loop counts the positions, and its first line takes the item. Other languages have a **for-each loop** for this.' }],
      ],
    },
    { t: 'viz', algo: 'pl-loop-each', caption: 'Each pass hands you the next item.' },
    { t: 'syntax', id: 'list', title: 'A list, in one breath' },
    { t: 'syntax', id: 'each', title: 'The parts of the loop' },
    {
      t: 'recipe',
      title: 'How to walk a list, and why',
      steps: [
        ['Before the loop, set up what you collect: a total, a count.', 'It must stay from pass to pass, so it can’t be made anew inside.'],
        ['Name the variable after one item: `m` or `mark`.', 'It holds the item itself, not its position.'],
        [
          { any: 'In the body, use that one item.', c: 'Take the item out on the first line of the body: `int m = marks[i];`.' },
          { any: 'The next pass brings the next item, so you never touch a position.', c: 'The lines below then read as if the loop had handed it over.' },
        ],
        ['Use the result after the loop.', 'Only then has every item been seen.'],
      ],
    },
    {
      t: 'lab',
      id: 'passed',
      title: 'Who passed?',
      ask: {
        q: 'The pass mark is 40. What does it print?',
        options: ['passed 2 of 4', 'passed 3 of 4', 'passed 4 of 4'],
        answer: 1,
        why: '72, 90 and 58 pass. The loop looks at 35 too, but does not count it.', miss: ['58 is above 40 too.', '', '35 is below 40, so it is looked at but not counted.'],
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Count the marks of 40 or more in 72, 35, 90 and 58.',
      lab: 'passed',
      rows: [
        { do: 'Nobody has passed yet.', now: { passed: '0' } },
        { do: '72 is at least 40: count it.', now: { passed: '1' } },
        { do: '35 is not. The count stays.', now: { passed: '1' } },
        { do: '90 is: count it.', now: { passed: '2' } },
        { do: '58 is: count it.', now: { passed: '3' } },
        { do: 'Every item has been seen. Leave the loop and print.', now: { passed: '3' }, out: 'passed 3 of 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The bill',
          ask: 'The prices are 40, 25 and 60. What does the customer pay?',
          work: ['Before the loop the total is 0.', 'First item 40: the total is 40.', 'Then 25: the total is 65.', 'Then 60: the total is 125. No item is left.'],
          answer: '125. The total was made before the loop, so it lasted from item to item.',
        },
        {
          title: 'The longest name',
          ask: 'A badge must fit every name: Asha, Ravindra, Om. How many letters wide is it?',
          work: ['Before the loop, the longest length is 0.', 'Asha has 4 letters: more than 0, so keep 4.', 'Ravindra has 8: keep 8.', 'Om has 2: less than 8, so nothing changes.'],
          answer: '8 letters. The same loop, with a different thing kept.',
        },
        {
          title: 'One item only',
          ask: 'The list is just 45. How many passes, and what total?',
          algo: 'pl-loop-each',
          input: { a: '45' },
          answer: 'One pass, and 45. Nothing special to write for a short list.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Totals and counts', '`wc` counts the lines of every file you name, and adds them up.'],
        ['Doing the same to every item', 'Send each customer a message, print each name.'],
        ['Looking for something', 'Walk until you find it. The next page shows how to stop early.'],
      ],
      avoid: ['You need the position, two neighbours, or only every second item: count with `for`.', 'There is no list, only a question: use `while`.'],
    },
    { t: 'breakit', id: 'position', title: 'Show the marks', say: 'It should print 72, 35 and 90.' },
    {
      t: 'recap',
      mistakes: [
        ['Setting the total to 0 inside the loop.', 'The answer is only the last item.', 'Set it once, above the loop.'],
        ['Printing the result inside the loop.', 'One line for every item, instead of one answer.', 'Print after the loop, when every item has been seen.'],
      ],
      points: [
        { any: 'The loop hands you the item, not its position.', c: 'The loop counts positions. The first line of the body turns the position into the item.' },
        { any: 'It stops by itself after the last item.', c: 'C never checks where the list ends. The count of items has to be right.' },
        'An empty list means zero passes, and no error.',
        'What must last from pass to pass is made before the loop.',
      ],
    },
    { t: 'arrange', id: 'total', title: 'Add them all', goal: 'Print the total of 72, 35, 90 and 58.' },
    {
      t: 'make',
      id: 'above',
      title: 'Hot days',
      task: 'The program has read the week’s temperatures. Print each one that is **above 30**, one on each line.',
      tests: [
        { input: '28 31 35 30 33\n', output: '31\n35\n33\n' },
        { input: '30 30 30\n', output: '' },
        { input: '45\n', output: '45\n' },
      ],
      hints: ['Walk the list, one item each pass.', 'Inside the loop, an `if` decides whether to print.', '30 is not above 30, so use `>` and not `>=`.'],
      slips: [
        { id: 'with-30', out: ['31\n35\n30\n33\n', '30\n30\n30\n', '45\n'], say: '30 is printed too. Is 30 above 30?' },
        { id: 'first-only', out: ['31\n', '', '45\n'], say: 'Only the first hot day is printed. What ends your loop there?' },
        { id: 'positions', out: ['1\n2\n4\n', '', '0\n'], say: 'Those are positions in the list. Print the temperature that stands there.' },
      ],
    },
    {
      t: 'bridge',
      id: 'each',
      title: 'Walking a list in another language',
      rows: [
        { id: 'item', name: 'Each item' },
        { id: 'index', name: 'Item and position' },
        { id: 'letters', name: 'Each letter' },
        { id: 'change', name: 'Put 0 in it' },
      ],
    },
    { t: 'check', ids: ['lp-each-python', 'lp-each-index', 'lp-each-empty'] },
    { t: 'only', langs: ['js', 'go'], blocks: [{ t: 'check', ids: ['lp-each-js'], title: 'One more, for this language' }] },
    { t: 'door', topic: 'pl-iteration', say: 'Changing a list while you walk it, and how a loop asks for the next item:' },
  ],
}

const breakContinue: Page = {
  id: 'break-continue',
  title: 'Leaving early, skipping one',
  summary: 'break leaves the loop. continue leaves only this pass.',
  blocks: [
    {
      t: 'start',
      title: 'When a pass should not go to the end',
      scene: 'Which drawer holds your key? An empty drawer: go on to the next at once. The key: stop, and leave the others shut.',
      before: 'Without a way out, the loop opens every drawer, even after the right one.',
      trouble: 'The passes after it are wasted. Or you keep an extra true-or-false variable, and test it on every pass.',
      idea: '`continue` drops the rest of **this pass**. `break` drops the rest of **the whole loop**.',
      like: [
        ['skip', 'An empty drawer: on to the next', '`continue`'],
        ['key', 'Found it: stop looking', '`break`'],
        ['box', 'Drawers never opened', 'items the loop never sees'],
      ],
    },
    { t: 'viz', algo: 'pl-loop-story-drawers', caption: 'Two kinds of “enough”: with this drawer, and with all of them.' },
    {
      t: 'reason',
      steps: [
        ['What can I find in a drawer?', 'Nothing, something else, or the key. Three cases, and each needs a different next move.'],
        ['It is empty. Is anything left to do here?', 'No. But the next drawer still matters, so only **this pass** is over.'],
        ['It holds the key. Can the other drawers change the answer?', 'No. So the **whole loop** is over, not just this pass.'],
        ['What if every drawer was opened?', 'Then the loop ended by itself, and there may be no key. After the loop I must know which of the two happened.'],
        ['How do I say the two moves?', 'On to the next pass is `continue`. Out of the loop is `break`.'],
      ],
    },
    { t: 'viz', algo: 'pl-loop-jump', caption: 'A 0 is skipped. A negative number ends the loop.' },
    { t: 'syntax', id: 'jumps', title: 'Two small words' },
    {
      t: 'recipe',
      title: 'How to leave early, and why this order',
      steps: [
        ['Take the next item.', 'Every decision is about this one item.'],
        ['First, `continue` for an item that doesn’t count.', 'The lines below then see only good items, with no deeper `if`.'],
        ['Then `break` when there is nothing more to learn.', 'The passes that are left can’t change the answer.'],
        ['Then the work for every good item.', 'Does the item that stops you count too? Do its work just before `break`: the lines below never see it.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'The values are 6, 0, −1 and 9. Zeros are skipped, and a negative number ends the loop.',
      algo: 'pl-loop-jump',
      input: { a: '6 0 -1 9' },
    },
    {
      t: 'lab',
      id: 'skip-stop',
      title: 'Skip, then stop',
      ask: {
        q: 'The values are 4, 0, 7, −2, 5. What sum does it print?',
        options: ['16', '14', '11', '9'],
        answer: 2,
        why: '4 + 7. The 0 is skipped, and −2 ends the loop before 5 is seen.', miss: ['That adds the 5, but the loop has ended by then.', 'That is the sum of all five: nothing skipped, nothing ended.', '', '−2 is never added: break comes before the add.'],
      },
    },
    { t: 'viz', algo: 'pl-loop-grid', caption: 'A loop inside a loop. break ends only the inner one.' },
    {
      t: 'tries',
      items: [
        {
          title: 'The first free seat',
          ask: 'A bus row is taken, taken, free, taken, free. Which seat do you get, counting from 0?',
          work: ['Seat 0 is taken: go on.', 'Seat 1 is taken: go on.', 'Seat 2 is free. Keep the 2 and `break`.', 'Seats 3 and 4 are never looked at, though 4 is free too.'],
          answer: 'Seat 2.',
        },
        {
          title: 'Reading a cash book',
          ask: 'The lines are 120, −20, 80, 0, 50. Leave out the minus lines; a 0 ends the book. What is the sum?',
          work: ['120 counts: the sum is 120.', '−20 is left out: `continue`. The sum stays.', '80 counts: the sum is 200.', '0 ends the book: `break`. The 50 is never read.'],
          answer: '200.',
        },
        {
          title: 'Nothing to skip, nothing to stop',
          ask: 'The animation gets 3 and 5. What ends the loop now?',
          algo: 'pl-loop-jump',
          input: { a: '3 5' },
          answer: 'The end of the list. The total is 8, and neither word ran.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['`break`: searching', '`grep -m 1` stops reading a file at the first line that matches.'],
        ['`break`: a stop signal', 'A menu asks for a choice until someone types `quit`.'],
        ['`continue`: bad data', 'Git passes over the empty lines in a `.gitignore` file and reads the rest.'],
      ],
      avoid: ['The rule for stopping is simple: put it in the test of a `while`, where readers look first.', 'A loop with many ways out is hard to follow. Put the search in a function that returns.'],
    },
    { t: 'breakit', id: 'skipped-update', title: 'All but 2', say: 'It should print 0, 1, 3 and 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting `break` to leave every loop around it.', 'The outer loop goes on and finds more.', 'It leaves only the nearest loop. “Go deeper” below shows how to leave two.'],
        ['Doing the work first and checking for the skip afterwards.', 'Items you meant to skip are in the total.', 'Check first, then work.'],
      ],
      points: [
        '`continue`: on to the next pass.',
        '`break`: out of the nearest loop.',
        'Neither one looks at the lines below it.',
        'After a search, ask whether the loop found anything or simply ran out.',
      ],
    },
    { t: 'arrange', id: 'search', title: 'Stop when you find it', goal: 'Find the first number above 5 in 3, 8, 5, 9. Print it, then look no further.' },
    {
      t: 'make',
      id: 'first-negative',
      title: 'The first below zero',
      task: 'The program has read some numbers. Print the **position** of the first negative one, counting from 0, or `none`.',
      tests: [
        { input: '4 0 7 -2 5\n', output: '3\n' },
        { input: '-1 -2\n', output: '0\n' },
        { input: '1 2 3\n', output: 'none\n' },
      ],
      hints: ['You need the position, so count: `i` from 0.', 'Before the loop, remember that nothing is found yet: a variable set to −1.', 'When a number is below 0, keep `i` in that variable and `break`. After the loop, look at the variable.'],
      slips: [
        { id: 'value', out: ['-2\n', '-1\n', 'none\n'], say: 'That is the number itself. The task asks for its position.' },
        { id: 'last', out: ['3\n', '1\n', 'none\n'], say: 'With two negative numbers you print the later one. What should happen as soon as you find the first?' },
        { id: 'from-one', out: ['4\n', '1\n', 'none\n'], say: 'One too many every time. The first position is 0.' },
        { id: 'none-each', out: ['none\nnone\nnone\n3\n', '0\n', 'none\nnone\nnone\n'], say: 'You print `none` for every number that is not negative. When do you know that there is none at all?' },
        { id: 'none-after', out: ['3\nnone\n', '0\nnone\n', 'none\n'], say: 'The position is right, but `none` comes after it. Print it only if you found nothing.' },
      ],
    },
    {
      t: 'bridge',
      id: 'jumps',
      title: 'Leaving a loop in another language',
      rows: [
        { id: 'break', name: 'Leave the loop' },
        { id: 'continue', name: 'Skip this pass' },
        { id: 'label', name: 'Leave two loops' },
        { id: 'else', name: 'If it never broke' },
        { id: 'value', name: 'Leave with a value' },
      ],
    },
    { t: 'check', ids: ['lp-brk-trace', 'lp-brk-continue', 'lp-brk-inner', 'lp-brk-seen'] },
    {
      t: 'deeper',
      title: 'Out of two loops at once',
      blocks: [
        {
          t: 'lab',
          id: 'grid',
          title: 'The first 8 in a grid',
          ask: {
            q: 'There is an 8 in the middle and another below it. What does it print?',
            options: ['row 1, column 1', 'row 2, column 1', 'both of them'],
            answer: 0,
            why: 'Both loops end at the first 8, so the third row is never looked at.', miss: ['', 'That is the lower 8. The search meets the upper one first.', 'The first find ends both loops.'],
          },
        },
      ],
    },
  ],
}

const invariants: Page = {
  id: 'invariants',
  title: 'Is the loop right?',
  summary: 'Find one sentence that is true after every pass.',
  blocks: [
    {
      t: 'start',
      title: 'How to know that a loop is right',
      scene: 'Who is the tallest in the queue? Walk along it and remember only the tallest **so far**. At the end, that is the tallest of all.',
      before: 'You could try the loop on two or three lists and see that the answers are right.',
      trouble: 'The next list may still be wrong: one with only negative numbers, or with one item. You can’t try them all.',
      idea: 'Find one sentence that is true at the start, and that every pass keeps true. Then it is true at the end.',
      like: [
        ['people', 'The queue', 'the **list**'],
        ['person', 'The tallest you remember', '`best`'],
        ['swap', 'Someone taller: remember them instead', 'the **update** of `best`'],
      ],
      terms: [['So far', 'Among the items the loop has already seen.']],
    },
    { t: 'viz', algo: 'pl-loop-story-queue', caption: 'Read “the tallest so far” at every step. Is it ever wrong?' },
    {
      t: 'reason',
      steps: [
        ['How much do I have to remember?', 'One person. I can’t hold the whole queue in my head, and I don’t need to.'],
        ['Which person, so that the end comes out right?', 'The tallest of those I have passed. If that is always so, it is also so at the end.'],
        ['Is it true at the start?', 'I have passed one person, and I remember that one. Nobody seen so far is taller.'],
        ['What does one step do to it?', 'Someone taller takes the place. Someone not taller changes nothing. Either way it is true again.'],
        ['What does it say when the queue ends?', '“So far” now covers everyone. I never compared all with all, and still I know.'],
        ['What is such a sentence called?', 'True before the loop, and kept true by every pass: a **loop invariant**.'],
      ],
    },
    { t: 'viz', algo: 'pl-loop-max', caption: 'After every pass: **best is the largest so far**. At the end, "so far" is everything.' },
    { t: 'syntax', id: 'largest', title: 'Where the sentence becomes true' },
    {
      t: 'recipe',
      title: 'How to check a loop with one sentence',
      steps: [
        ['Say what your variable means: best is the largest so far.', 'A name with a clear meaning can be checked. One without can’t.'],
        ['Make it true before the first pass.', 'Take the first item. It is the largest of the one item seen.'],
        ['See that a pass keeps it true.', 'A larger item replaces best. Any other item changes nothing.'],
        ['Read it once more at the end.', 'Now “so far” means the whole list, and that is the answer.'],
      ],
    },
    {
      t: 'worked',
      title: 'All below zero, step by step',
      goal: 'The largest of −7, −2 and −9. Check the sentence after every pass.',
      algo: 'pl-loop-max',
      input: { a: '-7 -2 -9' },
    },
    {
      t: 'lab',
      id: 'tie',
      title: 'Two winners',
      ask: {
        q: 'The list is 5, 9, 2, 9. Which positions does it print?',
        options: ['first 1, last 3', 'first 3, last 1', 'first 1, last 1'],
        answer: 0,
        why: 'With `>` a tie changes nothing, so the first 9 stays. With `>=` a tie moves on to the later 9.', miss: ['', 'It is the other way round: `>` is the one that ignores a tie.', '`>=` also moves when the two are equal.'],
      },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Counting the till',
          ask: 'The notes are 50, 20 and 100. Which sentence is true after every note?',
          work: ['The sentence: **total is the sum of the notes counted so far**.', 'No note yet: the sum of nothing is 0, so total starts at 0. True.', 'After 50 it is 50, after 20 it is 70. Still true.', 'After 100 it is 170, and no note is left.'],
          answer: '“total is the sum so far”. At the end that is the whole till, 170.',
        },
        {
          title: 'Is the shelf in order?',
          ask: 'The numbers on the books are 3, 5, 5, 9. Are they in order, small to large?',
          work: ['The sentence: **everything so far is in order**.', 'One book is always in order. True at the start.', 'Each pass compares a book with the one before it: 5 after 3, 5 after 5, 9 after 5.', 'None is smaller than the one before, so the sentence held to the end.'],
          answer: 'Yes. Had one been smaller, `break`: the answer is no, whatever comes later.',
        },
        {
          title: 'The largest comes first',
          ask: 'The list is 9, 4, 2. How often does best change?',
          algo: 'pl-loop-max',
          input: { a: '9 4 2' },
          answer: 'Never. The sentence was true from the first item, and every pass left it alone.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Largest, smallest, longest, cheapest', 'Keep the best so far and compare each new item with it.'],
        ['Totals and counts', '“total is the sum so far” is a sentence of the same kind.'],
        ['Finding faults in famous code', 'In 2015 researchers wrote such a sentence for the sort in Java’s library. It did not always hold: they had found a real bug.'],
      ],
      avoid: ['A loop that prints a fixed list needs no proof. Run it and look.'],
    },
    { t: 'breakit', id: 'from-zero', title: 'The warmest night', say: 'The nights were −8, −3 and −5 degrees. It should print −3.' },
    {
      t: 'recap',
      mistakes: [
        ['Testing with one easy list and calling it right.', 'It fails later, on a list you did not try.', 'Try one item, a tie, and the best item at either end.'],
        ['Forgetting that the list may be empty.', { any: 'An error: there is no first item.', c: 'A meaningless number: C reads past the list without a word.', cpp: 'A meaningless number or a crash: C++ does not check `a[0]`.', js: 'The answer is `undefined`.' }, 'Decide before the loop what the answer is for no items.'],
      ],
      points: [
        'Say what each variable means after a pass.',
        'True at the start, kept by each pass, so true at the end.',
        'Start best with a real item, not with a guess.',
        '`>` keeps the first of two equal items, `>=` the last.',
      ],
    },
    { t: 'arrange', id: 'smallest', title: 'The smallest', goal: 'Print the smallest of 31, 12, 74 and 55.' },
    {
      t: 'make',
      id: 'streak',
      title: 'The longest streak',
      task: 'The program has read your days: 1 means you practised, 0 means you did not. Print the length of your longest streak.',
      tests: [
        { input: '1 1 0 1 1 1 0\n', output: '3\n' },
        { input: '0 0\n', output: '0\n' },
        { input: '1 1 1 1\n', output: '4\n' },
        { input: '1 0 1 1\n', output: '2\n' },
      ],
      hints: ['Keep two numbers: the streak that ends today, and the best so far.', 'On a 1 the streak grows by 1. On a 0 it goes back to 0.', 'After every day, if the streak is longer than the best, it is the new best.'],
      slips: [
        { id: 'all-days', out: ['5\n', '0\n', '4\n', '3\n'], say: 'That counts every day you practised. What should happen to the count on a 0?' },
        { id: 'last-one', out: ['0\n', '0\n', '4\n', '2\n'], say: 'That is the streak on the last day. The longest one may have ended earlier.' },
      ],
    },
    {
      t: 'bridge',
      id: 'largest',
      title: 'The largest in another language',
      rows: [
        { id: 'built', name: 'Ready-made' },
        { id: 'lowest', name: 'The lowest number' },
      ],
    },
    { t: 'check', ids: ['lp-inv-start', 'lp-inv-max', 'lp-inv-tie', 'lp-inv-stop'] },
    {
      t: 'deeper',
      title: 'Does it always stop?',
      blocks: [
        {
          t: 'md',
          md: `The sentence shows the answer is right **if** the loop ends. To show that it ends, find a whole number that gets smaller on every pass and can't go below 0. For a counting loop, that is the number of items left.

Sometimes nobody knows one. This loop has stopped for every number anyone has tried, and no one has proved that it always will. It is the *Collatz problem*.`,
        },
        {
          t: 'lab',
          id: 'collatz',
          title: 'Even: halve it. Odd: 3n + 1.',
          stdin: '6\n',
          ask: { q: 'How many passes does it take from 6 down to 1?', options: ['3', '6', '8', 'It never gets there'], answer: 2, why: '6, 3, 10, 5, 16, 8, 4, 2, 1. Try 27: it takes 111.', miss: ['3 is odd, so the number goes up again.', 'There are eight arrows between the nine numbers.', '', 'It does: 16, 8, 4, 2, 1.'] },
        },
        {
          t: 'md',
          md: `A sentence like this is called a **loop invariant**. It is how hard loops get written. In *Programming Pearls*, Jon Bentley asked professional programmers for a binary search; most of them had a bug.`,
        },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for loops',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Jon Bentley, *Programming Pearls*, 2nd edition, column 4: writing correct programs.
- Brian Kernighan and Dennis Ritchie, *The C Programming Language*, 2nd edition, chapter 3: control flow.
- Edsger Dijkstra, *Why numbering should start at zero*, EWD 831, 1982.
- The official pages on loops: [Python](https://docs.python.org/3/tutorial/controlflow.html), [Java](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/for.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration), [C and C++](https://en.cppreference.com/w/cpp/language/for), [Go](https://go.dev/ref/spec#For_statements), [Rust](https://doc.rust-lang.org/book/ch03-05-control-flow.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [whileLoop, forLoop, forEach, breakContinue, invariants]
