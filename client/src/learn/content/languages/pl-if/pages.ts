import type { Page } from '@/learn/types'

/*
 * if, else and switch (docs/languages/PLAN.md §5): one idea a page. What an
 * id is in the reader's language is in in/<language>.ts.
 */

const ifElse: Page = {
  id: 'if-else',
  title: 'if and else',
  summary: 'Ask a question, and run one block or the other.',
  minutes: 6,
  blocks: [
    { t: 'viz', algo: 'pl-if-gate', caption: 'One road runs, the other is skipped. Try 39.' },
    { t: 'syntax', id: 'if', title: 'An if and its else' },
    { t: 'bridge', id: 'if', rows: [{ id: 'question', name: 'The question' }, { id: 'block', name: 'The block' }, { id: 'what', name: 'A number as the question' }] },
    {
      t: 'lab',
      id: 'branch',
      title: 'Which lines run?',
      ask: { q: 'marks is 35. What does it print?', options: ['`fail`, then `needs 5 more`', '`pass`, then `done`', '`fail`, then `needs 5 more`, then `done`', '`pass`, then `fail`, then `done`'], answer: 2, why: '35 is not at least 40, so only the else block runs, both lines of it. "done" stands after the if and always runs.' },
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
    },
    { t: 'arrange', id: 'price', title: 'Small children travel free', goal: 'The price is 20, and 0 for anyone under 5. Print it.', stdin: '5\n' },
    { t: 'check', ids: ['pi-if-run', 'pi-if-both', 'pi-if-twice'] },
    {
      t: 'deeper',
      title: 'The missing braces that broke the lock',
      blocks: [
        {
          t: 'md',
          md: `In 2014 Apple's code for checking secure websites had one line written twice under an if without braces. The second copy looked as if it belonged to the if. It did not: it always ran and skipped the last check, so a fake site could pass as a real one. It is known as "goto fail" (CVE-2014-1266).

That is why Go and Rust make the braces compulsory, and why Python made the indentation itself the rule.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §3.2. Lutz, *Learning Python*, ch. 12. The Go specification, "If statements". The Rust Reference, "if expressions".`,
        },
      ],
    },
  ],
}

const chains: Page = {
  id: 'chains',
  title: 'Chains of conditions',
  summary: 'More than two cases: ask from the top, and stop at the first yes.',
  minutes: 7,
  blocks: [
    { t: 'viz', algo: 'pl-if-ladder', caption: 'The first yes wins. Try 95, 40 and 12.' },
    { t: 'syntax', id: 'chain', title: 'One more question' },
    { t: 'bridge', id: 'chain', rows: [{ id: 'next', name: 'The next question' }, { id: 'last', name: 'The last resort' }] },
    {
      t: 'lab',
      id: 'order',
      title: 'The easiest question first',
      ask: { q: 'marks is 82. What does it print?', options: ['`B`', '`D`', '`D`, then `C`, then `B`', '`F`'], answer: 1, why: 'The first yes wins, and 82 is at least 40. The questions below are never asked: start with the hardest one.' },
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
    },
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
  summary: 'One value, many cases: jump straight to the right one.',
  minutes: 7,
  blocks: [
    { t: 'viz', algo: 'pl-if-jump', caption: 'No asking from the top: it jumps. Try 1, 2 and 5.' },
    { t: 'syntax', id: 'case', title: 'One case' },
    { t: 'bridge', id: 'switch', rows: [{ id: 'word', name: 'The first line' }, { id: 'many', name: 'Two values, one case' }, { id: 'end', name: 'Where a case ends' }, { id: 'other', name: 'Every other value' }] },
    {
      t: 'lab',
      id: 'days',
      title: 'Two days, one block',
      ask: { q: 'day is 6. What does it print?', options: ['`weekend`', '`weekday`', '`weekend`, then `weekday`', 'nothing at all'], answer: 0, why: '6 and 7 share one block, and only that block runs.' },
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
    },
    { t: 'check', ids: ['pi-sw-when', 'pi-sw-other', 'pi-sw-range'] },
    {
      t: 'deeper',
      title: 'Running on, on purpose',
      blocks: [
        {
          t: 'md',
          md: `In C, C++ and JavaScript a case runs on until a break. It lets several cases share a block, and it is also a well-known source of bugs. C++ can mark it as meant with \`[[fallthrough]];\`, and Go has the word \`fallthrough\` for the rare time you want it.

Newer designs dropped the habit: Java's arrow cases, Python's match (3.10) and Rust's match never run on. Python and Rust can also match shapes, not only values.

**Sources.** Van der Linden, *Expert C Programming*, ch. 2. Java Language Specification, §14.11. PEP 636, "Structural Pattern Matching: Tutorial". The Go specification, "Switch statements".`,
        },
      ],
    },
  ],
}

const ternary: Page = {
  id: 'ternary',
  title: 'Choosing a value',
  summary: 'When the two roads differ only in a value, one line is enough.',
  minutes: 5,
  blocks: [
    { t: 'viz', algo: 'pl-if-choose', caption: 'Watch the line shrink to one value. Try a at 20.' },
    { t: 'syntax', id: 'choose', title: 'Item or items?' },
    { t: 'bridge', id: 'choose', rows: [{ id: 'pick', name: 'Pick a value' }] },
    {
      t: 'lab',
      id: 'plural',
      title: 'None of them',
      ask: { q: 'count is 0. What does it print?', options: ['`0 item`', '`1 item`', '`0 items`', '`items`'], answer: 2, why: 'The question is "is it exactly 1?". 0 is not, so the second value is chosen.' },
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
    },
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
  summary: 'A question behind a question, and how to keep it easy to read.',
  minutes: 6,
  blocks: [
    { t: 'viz', algo: 'pl-if-nested', caption: 'Three endings, one path. Try ticket 0, then age 18.' },
    { t: 'syntax', id: 'both', title: 'Two ifs in one' },
    { t: 'bridge', id: 'nested', rows: [{ id: 'flat', name: 'Both in one question' }, { id: 'belongs', name: 'Which if owns the else?' }] },
    {
      t: 'lab',
      id: 'nested',
      title: 'At the door',
      ask: { q: 'There is a ticket, and age is 12. What does it print?', options: ['`come in`', '`too young`', '`buy a ticket`', '`too young`, then `buy a ticket`'], answer: 1, why: 'There is a ticket, so the outer else is out. Inside, 12 is not at least 18.' },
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
    },
    { t: 'check', ids: ['pi-clear-flat', 'pi-clear-paths', 'pi-clear-return'] },
    {
      t: 'deeper',
      title: 'Keeping it flat',
      blocks: [
        {
          t: 'md',
          md: `Every level of nesting is one more thing to hold in your head. Two ways out:

- **Join the questions** with and, when the inner if has no else.
- **Send the special cases away first**: no ticket, done; too young, done; and the normal case stands last, not indented at all. A chain does this, and so does leaving a function early, which comes two stops from here.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §3.2, on the else that belongs to the nearest if. Bodner, *Learning Go*, ch. 4. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [ifElse, chains, switchMatch, ternary, clearBranches]
