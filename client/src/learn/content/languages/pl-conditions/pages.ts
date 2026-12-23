import type { Page } from '@/learn/types'

/*
 * Booleans and conditions (docs/languages/PLAN.md §5): one idea a page. What
 * an id is in the reader's language is in in/<language>.ts.
 */

const booleans: Page = {
  id: 'booleans',
  title: 'True and false',
  summary: 'A question whose answer is a value.',
  blocks: [
    { t: 'viz', algo: 'pl-cond-question', caption: 'Ask a question, keep the answer. Try 39 and 40.' },
    { t: 'syntax', id: 'store', title: 'Keep an answer' },
    {
      t: 'lab',
      id: 'store',
      title: 'Two questions about 72',
      ask: { q: 'What does it print?', options: ['`false`, then `true`', '`true`, then `false`', '`1`, then `0`', '`72`, then `72`'], answer: 1, miss: ['It is the other way round: 72 >= 40 is a yes.', '', 'That is how C prints them. Here they come out as words.', 'A comparison gives an answer, not the number.'], why: '72 is at least 40 but not above 90.' },
    },
    { t: 'breakit', id: 'spelling', title: 'Did they pass?', say: 'It should print that the answer is yes.' },
    {
      t: 'make',
      id: 'pass',
      title: 'Did they pass?',
      task: 'The input is the marks, 0 to 100. Print `yes` for 40 or more, otherwise `no`. The part that picks between the two words is written for you; the next stop explains it.',
      tests: [
        { input: '72\n', output: 'yes\n' },
        { input: '40\n', output: 'yes\n' },
        { input: '39\n', output: 'no\n' },
        { input: '0\n', output: 'no\n' },
        { input: '100\n', output: 'yes\n' },
      ],
      hints: ['Only the line that sets passed has to change.', 'passed can hold the answer to a question about marks.', 'The question is: marks >= 40.'],
      slips: [
        { id: 'edge', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'yes\n'], say: '40 itself should be a pass. Does your question let exactly 40 through?' },
        { id: 'reversed', out: ['no\n', 'no\n', 'yes\n', 'yes\n', 'no\n'], say: 'Every answer is the wrong way round. Your question asks who failed.' },
      ],
    },
    { t: 'bridge', id: 'store', rows: [{ id: 'name', name: 'Making the name' }, { id: 'prints', name: 'How true prints' }] },
    { t: 'arrange', id: 'bonus', title: 'Five bonus marks', goal: 'Add 5 to the marks. Then print `yes` for 40 or more, otherwise `no`.', stdin: '35\n' },
    { t: 'check', ids: ['pc-bool-store', 'pc-bool-count', 'pc-bool-later'] },
    {
      t: 'deeper',
      title: 'Why it is called a boolean',
      blocks: [
        {
          t: 'md',
          md: `George Boole showed in 1847 that true and false can be calculated with, like numbers. The type carries his name.

Some languages still treat the answers as numbers. In C a comparison *is* the number 1 or 0. Python's True and False are a kind of whole number, so \`True + True\` is 2, which is handy for counting. Java, Go and Rust keep the two apart.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §2.6. Ramalho, *Fluent Python*, ch. 1. Java Language Specification, §4.2.5. The Python Language Reference, "Comparisons".`,
        },
      ],
    },
  ],
}

const comparison: Page = {
  id: 'comparison',
  title: 'Comparing values',
  summary: 'Six ways to compare, and the edges of a range.',
  blocks: [
    { t: 'viz', algo: 'pl-cond-range', caption: 'A range has two ends, so it takes two questions. Try 2, 3 and 8.' },
    { t: 'syntax', id: 'six', title: 'Six questions about two values' },
    { t: 'syntax', id: 'range', title: 'From 3 to 7' },
    {
      t: 'lab',
      id: 'edges',
      title: 'Standing on the edge',
      ask: { q: 'x is 10. What do the three lines print?', options: ['`true`, then `true`, then `false`', '`false`, then `true`, then `true`', '`false`, then `true`, then `false`', '`false`, then `false`, then `true`'], answer: 2, miss: ['10 is not below 10. It stands right on the edge.', '`!=` asks whether they differ, and 10 is 10.', '', '`<=` includes the edge itself.'], why: '10 is not below 10, but it is "below or equal". And it is not different from 10.' },
    },
    { t: 'breakit', id: 'assign', title: 'Is x equal to 5?', say: 'x is 3, so the answer should be no.' },
    { t: 'arrange', id: 'range', title: 'All teenagers?', goal: 'The input is the youngest and the oldest age in a group. Print `yes` when everyone is 13 to 19, both included.', stdin: '13 19\n' },
    {
      t: 'make',
      id: 'digits',
      title: 'Two digits',
      task: 'The input is a number, 0 or more. Print `yes` when it has exactly two digits, otherwise `no`.',
      tests: [
        { input: '42\n', output: 'yes\n' },
        { input: '10\n', output: 'yes\n' },
        { input: '99\n', output: 'yes\n' },
        { input: '9\n', output: 'no\n' },
        { input: '100\n', output: 'no\n' },
      ],
      hints: ['The starter only looks at the lower end. Try 100 in your head.', 'The smallest number with two digits is 10. What is the biggest?', 'Two questions joined: at least 10, and at most 99.'],
      slips: [
        { id: 'ends', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: '10 and 99 have two digits as well. Do your two questions let the ends in?' },
        { id: 'or', out: ['yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n'], say: 'It says yes to every number. How many of your two questions have to be true?' },
      ],
    },
    { t: 'bridge', id: 'range', rows: [{ id: 'both', name: 'Both questions' }, { id: 'chain', name: 'Written as in maths' }, { id: 'equal', name: 'Are they equal?' }] },
    { t: 'check', ids: ['pc-cmp-edge', 'pc-cmp-opposite', 'pc-cmp-outside'] },
    {
      t: 'deeper',
      title: 'Equal text, and equal decimals',
      blocks: [
        {
          t: 'md',
          md: `**Text** is not always compared the way numbers are. C needs \`strcmp(a, b) == 0\` and Java needs \`a.equals(b)\`: there, \`==\` asks whether both are the *same piece* of text in memory. The other languages compare the letters.

**Decimals** are rarely exactly equal: \`0.1 + 0.2\` is a hair above \`0.3\`. Ask whether the difference is small instead.

**Sources.** Bloch, *Effective Java*, item 10. Bryant and O'Hallaron, *Computer Systems*, §2.4. cppreference, "Comparison operators". MDN, "Equality comparisons and sameness".`,
        },
      ],
    },
  ],
}

const logic: Page = {
  id: 'logic',
  title: 'And, or, not',
  summary: 'Small questions joined into bigger ones.',
  blocks: [
    { t: 'viz', algo: 'pl-cond-leap', caption: 'Every fourth year is a leap year, but a century only every 400 years. Try 2000 and 2024.' },
    { t: 'syntax', id: 'logic', title: 'Free at the weekend, unless there is an exam' },
    {
      t: 'lab',
      id: 'not',
      title: 'What does not hold on to?',
      ask: { q: 'It is neither raining nor cold. What does it print?', options: ['`false`, then `true`', '`true`, then `true`', '`false`, then `false`', '`true`, then `false`'], answer: 0, miss: ['', 'Without brackets, `!` flips rain only. Then && still needs cold.', '`!` flips the whole answer in the second line, from false to true.', 'The two lines are the wrong way round.'], why: '! grabs only what touches it. Without brackets it flips rain alone; with them, the whole answer.' },
    },
    { t: 'breakit', id: 'either', title: 'Saturday or Sunday', say: 'Day 6 is Saturday and 7 is Sunday. Today is day 2.' },
    {
      t: 'make',
      id: 'leap',
      title: 'Leap year',
      task: 'The input is a year. Print `yes` for a leap year, otherwise `no`: it divides by 4, except centuries, which must divide by 400.',
      tests: [
        { input: '2024\n', output: 'yes\n' },
        { input: '1900\n', output: 'no\n' },
        { input: '2000\n', output: 'yes\n' },
        { input: '2023\n', output: 'no\n' },
        { input: '2100\n', output: 'no\n' },
      ],
      hints: ['The starter says yes to 1900. Which question would stop it?', 'A century divides by 100. So: divides by 4 and does not divide by 100.', '2000 still has to pass: add "or divides by 400" around the pair.'],
      slips: [
        { id: 'four', out: ['yes\n', 'yes\n', 'yes\n', 'no\n', 'yes\n'], say: 'Right for most years, but 1900 was not a leap year. Centuries need a question of their own.' },
        { id: 'century', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'Now no century is a leap year, but 2000 was one. What is special about it?' },
      ],
    },
    { t: 'bridge', id: 'logic', rows: [{ id: 'and', name: 'And: both' }, { id: 'or', name: 'Or: at least one' }, { id: 'not', name: 'Not: the opposite' }] },
    { t: 'check', ids: ['pc-log-prec', 'pc-log-leap', 'pc-log-demorgan'] },
    {
      t: 'deeper',
      title: 'Turning a condition inside out',
      blocks: [
        { t: 'viz', algo: 'pl-cond-demorgan', caption: 'Moving a not inside brackets swaps and with or. Try law 2 as well.' },
        {
          t: 'md',
          md: `These are **De Morgan's laws**. "Not (from 3 to 7)" becomes "below 3 or above 7".

**What binds first:** and always goes before or, and both wait for the comparisons. Only not differs. In Python it waits for the comparison, so \`not x > 5\` flips the answer. In the other languages it goes first, so \`!x > 5\` asks about a flipped x. Java and Go refuse that; C, C++, JavaScript and Rust quietly answer something else. Write \`!(x > 5)\`. When and and or meet on one line, write the brackets anyway.

A single \`&\` or \`|\` is a different operator: it works on the bits of numbers and always runs both sides.

**Sources.** King, *C Programming: A Modern Approach*, §5.1. The Python Language Reference, "Operator precedence". The Go specification, "Logical operators". The Rust Reference, "Lazy boolean operators".`,
        },
      ],
    },
  ],
}

const shortCircuit: Page = {
  id: 'short-circuit',
  title: 'Short-circuiting',
  summary: 'The right side sometimes never runs.',
  blocks: [
    { t: 'viz', algo: 'pl-cond-short', caption: 'With x at 0, the right side goes dark. Try 5 to wake it up.' },
    { t: 'syntax', id: 'guard', title: 'A guard and what it guards' },
    {
      t: 'lab',
      id: 'guard',
      title: 'Is it safe?',
      ask: { q: 'What happens when it runs?', options: ['`true`, then `still running`', '`false`, then `still running`', 'it crashes: division by zero'], answer: 1, miss: ['x is 0, so the first question already says no.', '', 'It would, with the sides swapped. The guard goes first.'], why: 'x != 0 is false, so && already knows the answer. The division never runs.' },
    },
    { t: 'breakit', id: 'order', title: 'Is 10 / x at least 2?', stdin: '0\n' },
    {
      t: 'make',
      id: 'average',
      title: 'A safe average',
      task: 'The input is a total and a count. Print `yes` when the average (total divided by count) is 40 or more. With a count of 0, print `no`.',
      tests: [
        { input: '240 3\n', output: 'yes\n' },
        { input: '119 3\n', output: 'no\n' },
        { input: '100 0\n', output: 'no\n' },
        { input: '0 5\n', output: 'no\n' },
        { input: '40 1\n', output: 'yes\n' },
      ],
      hints: ['Which input makes the division go wrong?', 'Ask about count before you divide by it.', 'Put "count is not 0, and" in front of the question that is there.'],
      slips: [
        { id: 'above', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'An average of exactly 40 is enough. Does your question let it through?' },
        { id: 'zero', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'yes\n'], say: 'A count of 0 gives yes here. With nobody to count there is no average, so the answer should be no.' },
        { id: 'late', langs: ['python', 'java', 'go', 'rust'], out: ['yes\n', 'no\n', { stops: { python: 'ZeroDivisionError', java: 'ArithmeticException', go: 'divide by zero', rust: 'divide by zero' } }, 'no\n', 'yes\n'], say: 'A count of 0 stops the program: it still divides by 0. Which side of your condition runs first?' },
      ],
    },
    { t: 'bridge', id: 'guard', rows: [{ id: 'stop', name: 'Stops when settled' }, { id: 'fallback', name: 'A value to fall back on' }] },
    { t: 'check', ids: ['pc-sc-skip', 'pc-sc-or', 'pc-sc-guard'] },
    {
      t: 'deeper',
      title: 'Work that may not happen',
      blocks: [
        {
          t: 'md',
          md: `Since the right side may be skipped, never put work there that must happen. In "ready and save the file", nothing is saved when ready is false. Do the work first, keep its answer, then ask.

**Sources.** The C17 standard, §6.5.13 and §6.5.14. Java Language Specification, §15.23 and §15.24. Flanagan, *JavaScript: The Definitive Guide*, §4.10. The Python Language Reference, "Boolean operations".`,
        },
      ],
    },
  ],
}

const truthiness: Page = {
  id: 'truthiness',
  title: 'What counts as true',
  summary: 'Numbers, text and lists as conditions.',
  blocks: [
    { t: 'viz', algo: 'pl-cond-truthy', caption: 'Guess each one before you press next.' },
    { t: 'syntax', id: 'empty', title: 'Did they type anything?' },
    {
      t: 'lab',
      id: 'truthy',
      title: 'True or false?',
      ask: { q: 'What does it print?', options: ['`false`, then `false`', '`true`, then `true`', '`true`, then `false`', 'it does not compile'], answer: 2, miss: ['`-1` is not 0, and != 0 asks just that.', 'The name has no characters in it, so it is empty.', '', 'Both lines ask a question, and a question is what it wants.'], why: 'Each line asks a real question: -1 is not 0, and the name is empty.' },
    },
    { t: 'breakit', id: 'truthy', title: 'Yes or no?' },
    {
      t: 'make',
      id: 'left',
      title: 'Tickets left',
      task: 'The input is how many tickets are left. When too many were sold it is below 0. Print `yes` when at least one is left, otherwise `no`.',
      tests: [
        { input: '3\n', output: 'yes\n' },
        { input: '1\n', output: 'yes\n' },
        { input: '0\n', output: 'no\n' },
        { input: '-2\n', output: 'no\n' },
      ],
      hints: ['The starter asks "is it anything but 0?". For which input is that wrong?', '-2 is not 0, but nobody can buy a ticket.', 'Say it as it is meant: is it above 0?'],
      slips: [
        { id: 'none', out: ['yes\n', 'yes\n', 'yes\n', 'no\n'], say: '0 tickets left is not "at least one", but your question lets 0 through.' },
        { id: 'two', out: ['yes\n', 'no\n', 'no\n', 'no\n'], say: '1 ticket left is enough. Which number does your question start from?' },
        { id: 'minus', out: ['yes\n', 'yes\n', 'no\n', 'yes\n'], say: '-2 gets a yes. It is not 0, but is there a ticket to buy?' },
      ],
    },
    { t: 'bridge', id: 'empty', rows: [{ id: 'number', name: 'A number as a condition' }, { id: 'text', name: 'Is there any text?' }, { id: 'list', name: 'An empty list' }] },
    { t: 'check', ids: ['pc-truth-say', 'pc-truth-space', 'pc-truth-word'] },
    {
      t: 'deeper',
      title: 'The full lists',
      blocks: [
        {
          t: 'md',
          md: `**Counts as false**

- **C, C++**: zero of any number type, and a pointer to nothing.
- **Python**: False, None, zero, and anything empty (text, list, tuple, dictionary, set).
- **JavaScript**: false, 0, -0, 0n, NaN, empty text, null and undefined. Nothing else.
- **Java, Go, Rust**: only false. Other types are refused, which turns a slip like \`x = 5\` for \`x == 5\` into an error you see at once.

**Sources.** The Python Library Reference, "Truth value testing". MDN, "Falsy". Stroustrup, *The C++ Programming Language*, §6.2.2. Klabnik and Nichols, *The Rust Programming Language*, ch. 3.5.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [booleans, comparison, logic, shortCircuit, truthiness]
