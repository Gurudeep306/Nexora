import type { Page } from '@/learn/types'

/*
 * if, else and switch (docs/languages/PLAN.md §5): one idea a page. What an
 * id is in the reader's language is in in/<language>.ts.
 */

const ifElse: Page = {
  id: 'if-else',
  title: 'if and else',
  summary: 'Ask a question, run one block or the other.',
  blocks: [
    { t: 'viz', algo: 'pl-if-gate', caption: 'One road runs, the other is skipped. Try 39.' },
    { t: 'syntax', id: 'if', title: 'An if and its else' },
    {
      t: 'lab',
      id: 'branch',
      title: 'Which lines run?',
      ask: { q: 'marks is 35. What does it print?', options: ['`fail`, then `needs 5 more`', '`pass`, then `done`', '`fail`, then `needs 5 more`, then `done`', '`pass`, then `fail`, then `done`'], answer: 2, miss: ['`done` stands after the if statement, so it runs too.', '35 is below 40, so the answer is no.', '', 'Only one of the two blocks can run.'], why: '35 is not at least 40, so only the else block runs, both lines of it. "done" stands after the if and always runs.' },
    },
    { t: 'breakit', id: 'block', title: 'No second try', say: 'marks is 72. Nobody has to try again.' },
    {
      t: 'make',
      id: 'result',
      title: 'How many more?',
      task: 'The input is the marks. For 40 or more print `pass`. Otherwise print how many are missing, like `needs 5 more`.',
      tests: [
        { input: '72\n', output: 'pass\n' },
        { input: '35\n', output: 'needs 5 more\n' },
        { input: '40\n', output: 'pass\n' },
        { input: '0\n', output: 'needs 40 more\n' },
      ],
      hints: ['The starter says nothing on a no. What runs on a no?', 'Add an else with one print in it.', 'What is missing is 40 - marks.'],
      slips: [
        { id: 'edge', out: ['pass\n', 'needs 5 more\n', 'needs 0 more\n', 'needs 40 more\n'], say: 'With 40 marks it says "needs 0 more". 40 is a pass already. Look at the question.' },
        { id: 'minus', out: ['pass\n', 'needs -5 more\n', 'pass\n', 'needs -40 more\n'], say: 'The number comes out below 0. Look at the order of the subtraction.' },
        { id: 'both', out: ['pass\nneeds -32 more\n', 'needs 5 more\n', 'pass\nneeds 0 more\n', 'needs 40 more\n'], say: 'It says "needs ... more" after a pass too. Which word makes a line run only on a no?' },
      ],
    },
    { t: 'bridge', id: 'if', rows: [{ id: 'question', name: 'The question' }, { id: 'block', name: 'The block' }, { id: 'what', name: 'A number as the question' }] },
    { t: 'arrange', id: 'price', title: 'Small children travel free', goal: 'The price is 20, and 0 for anyone under 5. Print it.', stdin: '5\n' },
    { t: 'check', ids: ['pi-if-run', 'pi-if-both', 'pi-if-twice'] },
    {
      t: 'deeper',
      title: 'The missing braces that broke the lock',
      blocks: [
        {
          t: 'md',
          md: `In 2014 Apple's code for checking secure websites had one line written twice under an if without braces. The second copy looked as if it belonged to the if. It did not: it always ran and skipped the last check, so a fake site could pass as a real one. It is known as "goto fail" (CVE-2014-1266).

Go and Rust make the braces compulsory, and in Python the indentation itself is the rule, so this can't happen there.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §3.2. Lutz, *Learning Python*, ch. 12. The Go specification, "If statements". The Rust Reference, "if expressions".`,
        },
      ],
    },
  ],
}

const chains: Page = {
  id: 'chains',
  title: 'Chains of conditions',
  summary: 'Ask from the top, stop at the first yes.',
  blocks: [
    { t: 'viz', algo: 'pl-if-ladder', caption: 'The first yes wins. Try 95, 40 and 12.' },
    { t: 'syntax', id: 'chain', title: 'One more question' },
    {
      t: 'lab',
      id: 'order',
      title: 'The easiest question first',
      ask: { q: 'marks is 82. What does it print?', options: ['`B`', '`D`', '`D`, then `C`, then `B`', '`F`'], answer: 1, miss: ['82 is above 75, but that question is never reached.', '', 'One yes ends the chain. The rest is skipped.', '`F` needs a no from every question.'], why: 'The first yes wins, and 82 is at least 40. The questions below are never asked: start with the hardest one.' },
    },
    { t: 'breakit', id: 'separate', title: 'One mark, one grade', say: 'marks is 82, so it should print B and nothing else.' },
    { t: 'arrange', id: 'grades', title: 'Grades in order', goal: 'Print `B` from 75 up, `D` from 40 up, and `F` below that.', stdin: '40\n' },
    {
      t: 'make',
      id: 'fare',
      title: 'Bus fare',
      task: 'The input is an age. Print the fare: under 5 is `0`, under 18 is `10`, under 60 is `20`, and 60 or more is `10`.',
      tests: [
        { input: '3\n', output: '0\n' },
        { input: '5\n', output: '10\n' },
        { input: '17\n', output: '10\n' },
        { input: '18\n', output: '20\n' },
        { input: '60\n', output: '10\n' },
      ],
      hints: ['The starter knows two cases. There are four.', 'Put the new questions between the first block and the else.', 'After "under 5" said no, "under 18" already means 5 to 17.'],
      slips: [
        { id: 'order', out: ['20\n', '20\n', '20\n', '20\n', '10\n'], say: 'A child pays 20: "under 60" is asked first, and a child is under 60 too. Which question should come first?' },
        { id: 'apart', out: ['0\n10\n20\n', '10\n20\n', '10\n20\n', '20\n', '10\n'], say: 'It prints more than one fare. Separate ifs are all asked. How do you ask only after a no?' },
      ],
    },
    { t: 'bridge', id: 'chain', rows: [{ id: 'next', name: 'The next question' }, { id: 'last', name: 'The last resort' }] },
    { t: 'check', ids: ['pi-chain-first', 'pi-chain-order', 'pi-chain-dead'] },
    {
      t: 'deeper',
      title: 'No gaps, no surprises',
      blocks: [
        {
          t: 'md',
          md: `**Let the ranges touch.** After "at least 90" said no, "at least 75" already means 75 to 89. Writing both ends again is one more place to make a mistake.

**End with an else.** Without it, a value nobody thought of passes through in silence. Java and Rust go further: they refuse a variable that some path leaves without a value.

**Sources.** King, *C Programming: A Modern Approach*, §5.2. The Go specification, "If statements". Java Language Specification, ch. 16, "Definite Assignment".`,
        },
      ],
    },
  ],
}

const switchMatch: Page = {
  id: 'switch',
  title: 'switch and match',
  summary: 'One value, many cases: run the one that fits.',
  blocks: [
    { t: 'viz', algo: 'pl-if-jump', caption: 'Watch how it finds its case. Try 1, 2 and 5.' },
    { t: 'syntax', id: 'case', title: 'One case' },
    {
      t: 'lab',
      id: 'days',
      title: 'Two days, one block',
      ask: { q: 'day is 6. What does it print?', options: ['`weekend`', '`weekday`', '`weekend`, then `weekday`', 'nothing at all'], answer: 0, miss: ['', '6 is on the list, so the case for the rest is not used.', 'Only one block runs.', '6 is on the list, so its block runs.'], why: '6 and 7 share one block, and only that block runs.' },
    },
    { t: 'breakit', id: 'stop', title: 'One place, one line' },
    {
      t: 'make',
      id: 'days',
      title: 'What kind of day?',
      task: 'The input is a day number. Print `weekday` for 1 to 5, `weekend` for 6 and 7, and `no such day` for anything else.',
      tests: [
        { input: '3\n', output: 'weekday\n' },
        { input: '6\n', output: 'weekend\n' },
        { input: '7\n', output: 'weekend\n' },
        { input: '9\n', output: 'no such day\n' },
        { input: '0\n', output: 'no such day\n' },
      ],
      hints: ['The starter sends 6 and 9 to the same place.', 'The last case should be for days that do not exist, so weekdays need a case of their own.', 'One case can hold 1 to 5 together, and another 6 and 7.'],
      slips: [
        { id: 'six', out: ['weekday\n', 'weekday\n', 'weekend\n', 'no such day\n', 'no such day\n'], say: 'Day 6 came out as a weekday. Which day does it belong with?' },
        { id: 'below', out: ['weekday\n', 'weekend\n', 'weekend\n', 'no such day\n', 'weekday\n'], say: 'Day 0 came out as a weekday. A question like "below 6" has no lower end.' },
      ],
    },
    { t: 'bridge', id: 'switch', rows: [{ id: 'word', name: 'The first line' }, { id: 'many', name: 'Two values, one case' }, { id: 'end', name: 'Where a case ends' }, { id: 'other', name: 'Every other value' }] },
    { t: 'check', ids: ['pi-sw-when', 'pi-sw-other', 'pi-sw-range'] },
    {
      t: 'deeper',
      title: 'Running on, on purpose',
      blocks: [
        {
          t: 'md',
          md: `In C, C++ and JavaScript a case runs on until a break. It lets several cases share a block, and it is also a well-known source of bugs. C++ can mark it as meant with \`[[fallthrough]];\`, and Go has the word \`fallthrough\` for the rare time you want it.

**Jump or ask?** C, C++ and Java go straight to the case. JavaScript, Go, Python and Rust try the cases from the top, and the first that fits wins. With plain numbers you never notice.

Newer designs dropped the running on: Java's arrow cases, Python's match (3.10) and Rust's match never run on. Java's older form, \`case 1:\` with a colon, still does. Python and Rust can also match shapes, not only values.

**Sources.** Van der Linden, *Expert C Programming*, ch. 2. Java Language Specification, §14.11. PEP 636, "Structural Pattern Matching: Tutorial". The Go specification, "Switch statements".`,
        },
      ],
    },
  ],
}

const ternary: Page = {
  id: 'ternary',
  title: 'Choosing a value',
  summary: 'Two values, one question, one line.',
  blocks: [
    { t: 'viz', algo: 'pl-if-choose', caption: 'Watch the line shrink to one value. Try a at 20.' },
    { t: 'syntax', id: 'choose', title: 'Item or items?' },
    {
      t: 'lab',
      id: 'plural',
      title: 'None of them',
      ask: { q: 'count is 0. What does it print?', options: ['`0 item`', '`1 item`', '`0 items`', '`items`'], answer: 2, miss: ['`item` is for exactly 1. 0 is not 1.', 'Nothing changes count.', '', 'The number is printed as well.'], why: 'The question is "is it exactly 1?". 0 is not, so the second value is chosen.' },
    },
    { t: 'breakit', id: 'half', title: 'A single item' },
    {
      t: 'make',
      id: 'bigger',
      title: 'The bigger one',
      task: 'The input is two numbers. Print the bigger one.',
      tests: [
        { input: '7 12\n', output: '12\n' },
        { input: '12 7\n', output: '12\n' },
        { input: '5 5\n', output: '5\n' },
        { input: '-3 -8\n', output: '-3\n' },
      ],
      hints: ['The starter always takes a. When is that wrong?', 'Ask whether a is above b.', 'On a yes take a, otherwise take b.'],
      slips: [
        { id: 'smaller', out: ['7\n', '7\n', '5\n', '-8\n'], say: 'That is the smaller one. When your question says yes, which of the two do you take?' },
        { id: 'zero', out: ['7\n', '12\n', '5\n', '-8\n'], say: 'You get a whenever a is above 0. Which two numbers should be compared?' },
        { id: 'tie', out: ['12\n', '12\n', '', '-3\n'], say: '5 and 5 print nothing: neither is above the other. What should happen when the answer is no?' },
      ],
    },
    { t: 'bridge', id: 'choose', rows: [{ id: 'pick', name: 'Pick a value' }] },
    { t: 'check', ids: ['pi-tern-value', 'pi-tern-fit', 'pi-tern-same'] },
    {
      t: 'deeper',
      title: 'Only one side is worked out',
      blocks: [
        {
          t: 'md',
          md: `The value that isn't picked is never worked out. So "0 if count is 0, otherwise total divided by count" is a safe average.

In C, C++ and Java the two values are brought to one type first: \`true ? 1 : 2.0\` prints \`1.0\` in Java. Rust insists that both already have the same type.

One choice in a line reads well. Two or more read better as a chain. Go left the short form out for that reason.

**Sources.** Java Language Specification, §15.25. The Go FAQ, "Why does Go not have the ?: operator?". Slatkin, *Effective Python*, on conditional expressions. The Rust Reference, "if expressions".`,
        },
      ],
    },
  ],
}

const clearBranches: Page = {
  id: 'clear-branches',
  title: 'Ifs inside ifs',
  summary: 'A question behind a question.',
  blocks: [
    { t: 'viz', algo: 'pl-if-nested', caption: 'Three endings, one path. Try ticket 0, then age 18.' },
    { t: 'syntax', id: 'both', title: 'Two ifs in one' },
    {
      t: 'lab',
      id: 'nested',
      title: 'At the door',
      ask: { q: 'There is a ticket, and age is 12. What does it print?', options: ['`come in`', '`too young`', '`buy a ticket`', '`too young`, then `buy a ticket`'], answer: 1, miss: ['The ticket is fine, but 12 is below 18.', '', 'That belongs to the outer question, and its answer was yes.', 'The two elses belong to different questions. Only one is reached.'], why: 'There is a ticket, so the outer else is out. Inside, 12 is not at least 18.' },
    },
    { t: 'breakit', id: 'dangling', title: 'Turned away', say: 'Someone with a ticket is told to buy one.' },
    {
      t: 'make',
      id: 'door',
      title: 'The doorkeeper',
      task: 'The input is ticket (1 or 0) and age. Print `buy a ticket` without a ticket, `too young` under 18, otherwise `come in`.',
      tests: [
        { input: '1 20\n', output: 'come in\n' },
        { input: '1 12\n', output: 'too young\n' },
        { input: '0 30\n', output: 'buy a ticket\n' },
        { input: '0 12\n', output: 'buy a ticket\n' },
        { input: '1 18\n', output: 'come in\n' },
      ],
      hints: ['The starter tells a child with a ticket to buy one.', 'Ask about the ticket first. Ask about the age only when there is one.', 'Put a whole if and else inside the yes block of the first if.'],
      slips: [
        { id: 'age', out: ['come in\n', 'too young\n', 'buy a ticket\n', 'too young\n', 'come in\n'], say: 'A child without a ticket hears "too young". Which question has to come first?' },
        { id: 'edge', out: ['come in\n', 'too young\n', 'buy a ticket\n', 'buy a ticket\n', 'too young\n'], say: '18 is old enough: only under 18 is too young. Look at the age question.' },
      ],
    },
    { t: 'bridge', id: 'nested', rows: [{ id: 'flat', name: 'Both in one question' }, { id: 'belongs', name: 'Which if owns the else?' }] },
    { t: 'check', ids: ['pi-clear-flat', 'pi-clear-paths', 'pi-clear-return'] },
    {
      t: 'deeper',
      title: 'Keeping it flat',
      blocks: [
        {
          t: 'md',
          md: `Every level of nesting is one more thing to hold in your head. Two ways out:

- **Join the questions** with and, when the inner if has no else.
- **Send the special cases away first**: no ticket, done; too young, done; and the normal case stands last, not indented at all. A chain does this, and so does leaving a function early, which Functions shows.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §3.2, on the else that belongs to the nearest if. Bodner, *Learning Go*, ch. 4. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [ifElse, chains, switchMatch, ternary, clearBranches]
