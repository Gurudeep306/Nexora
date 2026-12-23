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
    { t: 'viz', algo: 'pl-loop-ring', caption: 'Test, body, update, and back to the test.' },
    { t: 'syntax', id: 'while', title: 'The parts of a while loop' },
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
    { t: 'breakit', id: 'no-update', title: 'Count down from 3', say: 'It should print 3, 2, 1, then `go!`.' },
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
    { t: 'viz', algo: 'pl-loop-for', caption: 'Always one question more than passes. Try 0.' },
    { t: 'syntax', id: 'for', title: 'The parts of a for loop' },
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
    { t: 'breakit', id: 'off-by-one', title: 'Add 1 to 5', say: 'It should print 15.' },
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
    { t: 'viz', algo: 'pl-loop-each', caption: 'Each pass hands you the next item.' },
    { t: 'syntax', id: 'list', title: 'A list, in one breath' },
    { t: 'syntax', id: 'each', title: 'The parts of the loop' },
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
    { t: 'breakit', id: 'position', title: 'Show the marks', say: 'It should print 72, 35 and 90.' },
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
    { t: 'viz', algo: 'pl-loop-jump', caption: 'A 0 is skipped. A negative number ends the loop.' },
    { t: 'syntax', id: 'jumps', title: 'Two small words' },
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
    { t: 'breakit', id: 'skipped-update', title: 'All but 2', say: 'It should print 0, 1, 3 and 4.' },
    { t: 'viz', algo: 'pl-loop-grid', caption: 'A loop inside a loop. break ends only the inner one.' },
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
    { t: 'viz', algo: 'pl-loop-max', caption: 'After every pass: **best is the largest so far**. At the end, "so far" is everything.' },
    { t: 'syntax', id: 'largest', title: 'Where the sentence becomes true' },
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
    { t: 'breakit', id: 'from-zero', title: 'The warmest night', say: 'The nights were −8, −3 and −5 degrees. It should print −3.' },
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
