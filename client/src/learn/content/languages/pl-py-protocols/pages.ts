import type { Page } from '@/learn/types'

/* Duck typing, abstract classes and protocols: the shared words. The Python is in in/python.ts. */

const duck: Page = {
  id: 'duck',
  title: 'What can you do?',
  summary: 'Any object with the right methods will do.',
  blocks: [
    { t: 'viz', algo: 'pl-py-pro-duck', caption: 'The class is never asked for.' },
    { t: 'syntax', id: 'duck', title: 'Just use it' },
    {
      t: 'lab',
      id: 'fake-file',
      title: 'print to anything',
      ask: {
        q: 'Ear is no file. What happens?',
        options: ['It prints 2', 'TypeError: not a file', 'hi is printed'],
        miss: ['', 'print asks only for a method write, and Ear has one.', 'The text goes to the Ear, not to the screen.'],
        answer: 0,
        why: 'print calls file.write twice, once for hi and once for the line break. Ear has kept both.',
      },
    },
    { t: 'breakit', id: 'too-strict', title: 'Only a list?', say: 'It should print 6 for the tuple.' },
    { t: 'arrange', id: 'loud', title: 'Something print can write to', goal: 'Loud stands in for a file and makes all letters big. It prints GOOD DAY.' },
    {
      t: 'make',
      id: 'exporters',
      title: 'Two ways to write it down',
      task: 'Write two classes, `Csv` and `Lines`, each with a method `write(rows)`. Csv joins each row with commas, Lines writes `name: mark`. The program does not know which one it has.',
      tests: [
        { input: 'csv\nasha 91\nom 70\n', output: 'asha,91\nom,70\n' },
        { input: 'lines\nasha 91\nom 70\n', output: 'asha: 91\nom: 70\n' },
      ],
      hints: ['No common parent is needed, only the same method name.', 'In Csv: `for row in rows: print(",".join(row))`.', 'In Lines: `for name, mark in rows:`.'],
      slips: [
        { id: 'same', out: ['asha,91\nom,70\n', 'asha,91\nom,70\n'], say: 'Both write commas. Lines should write a colon and a space.' },
        { id: 'first-only', out: ['asha,91\n', 'asha: 91\n'], say: 'Only the first row comes out. Go through all of them.' },
      ],
    },
    { t: 'check', ids: ['pr-du-what', 'pr-du-try', 'pr-du-known'] },
    {
      t: 'deeper',
      title: 'Asking first, or trying',
      blocks: [
        {
          t: 'md',
          md: `Two habits:

- **Look before you leap**: \`if hasattr(x, "speak"): x.speak()\`
- **Easier to ask forgiveness**: \`try: x.speak()\` and \`except AttributeError:\`

Python people prefer the second when it mostly works. But keep the try short: an AttributeError from somewhere deep inside speak would be swallowed, too.

Most of the time you need neither. Let the error come. It says clearly what is missing.

Read more: [duck-typing](https://docs.python.org/3/glossary.html#term-duck-typing) and [EAFP](https://docs.python.org/3/glossary.html#term-EAFP) in the glossary. Ramalho, *Fluent Python*, chapter 13. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

const abc: Page = {
  id: 'abc',
  title: 'A parent that makes demands',
  summary: 'Abstract classes find the missing method at once.',
  blocks: [
    { t: 'viz', algo: 'pl-py-pro-abc', caption: 'Give the child both methods, and see what changes.' },
    { t: 'syntax', id: 'abc', title: 'ABC and abstractmethod' },
    {
      t: 'lab',
      id: 'free',
      title: 'What you get for it',
      ask: {
        q: 'Bag writes two methods. Who has count?',
        options: ['It prints 2: from Sequence', 'AttributeError', 'It prints 0'],
        miss: ['', 'Sequence has written it for all its children.', 'It goes through the items and counts.'],
        answer: 0,
        why: 'Sequence demands __getitem__ and __len__, and gives count, index, in and reversed for them.',
      },
    },
    { t: 'breakit', id: 'typo', title: 'A circle with an area', say: 'It should print 12.' },
    { t: 'arrange', id: 'animal', title: 'Every pet has a sound', goal: 'Pet demands sound. Dog delivers it. It prints Woof True, and that there is no plain Pet.' },
    {
      t: 'make',
      id: 'payments',
      title: 'Payments with a fee',
      task: 'The abstract class `Payment` has a finished `total(n)`: n plus the fee. Write `Cash` with fee **0**, and `Card` with fee **2 percent**, rounded down, but **at least 1**.',
      tests: [
        { input: 'cash 500\ncard 500\ncard 20\n', output: '500\n510\n21\n' },
        { input: 'card 149\n', output: '151\n' },
      ],
      hints: ['Each child writes only `fee(self, n)`.', '2 percent, rounded down: `n * 2 // 100`.', '`max(1, …)` gives at least 1.'],
      slips: [
        { id: 'no-min', out: ['500\n510\n20\n', '151\n'], say: 'For 20 rupees the fee is 0. It should be at least 1.' },
        { id: 'all-pay', out: ['510\n510\n21\n', '151\n'], say: 'Whoever pays cash pays a fee, too. Cash has fee 0.' },
      ],
    },
    { t: 'check', ids: ['pr-ab-when', 'pr-ab-word', 'pr-ab-free'] },
    {
      t: 'deeper',
      title: 'The ready-made ones',
      blocks: [
        {
          t: 'md',
          md: `\`collections.abc\` has abstract classes for everything that behaves like a list, a dict or an iterator:

- \`isinstance(x, Iterable)\`: can I put it into a for loop?
- \`class Shelf(MutableMapping)\`: write five methods, and get update, pop, items and more.

Iterable, Sized and Hashable look at the methods only. A class is an Iterable if it has \`__iter__\`, whether it says so or not.

Write your own ABC when you build a frame that others fill in. For a small program it is mostly too much.

Read more: [abc](https://docs.python.org/3/library/abc.html), [collections.abc](https://docs.python.org/3/library/collections.abc.html). Ramalho, *Fluent Python*, chapter 13. Beazley and Jones, *Python Cookbook*, recipe 8.12.`,
        },
      ],
    },
  ],
}

const proto: Page = {
  id: 'protocol',
  title: 'Protocol: ducks, checked',
  summary: 'Say what you need. Classes just fit.',
  blocks: [
    { t: 'viz', algo: 'pl-py-pro-proto', caption: 'Change int to None and look at Door again.' },
    { t: 'syntax', id: 'proto', title: 'A list of what is needed' },
    {
      t: 'lab',
      id: 'no-parent',
      title: 'Does it know?',
      ask: {
        q: 'Dog never mentions Speaks. What is printed?',
        options: ['True False', 'False False', 'TypeError'],
        miss: ['', 'With runtime_checkable, only the method counts.', 'isinstance works, thanks to runtime_checkable.'],
        answer: 0,
        why: 'Dog has speak, so it counts as one that Speaks. An int has none.',
      },
    },
    { t: 'breakit', id: 'plain-isinstance', title: 'Is it one?', say: 'It should print True.' },
    {
      t: 'make',
      id: 'discounts',
      title: 'Discounts in a row',
      task: 'A discount is anything with `apply(price)`. Write `Percent(p)`, rounded down to whole rupees off, and `Minus(r)`, never below 0. They are applied **one after the other**.',
      tests: [
        { input: '200\npercent 10\nminus 50\n', output: '130\n' },
        { input: '200\nminus 50\npercent 10\n', output: '135\n' },
        { input: '30\nminus 50\n', output: '0\n' },
        { input: '99\npercent 10\n', output: '90\n' },
      ],
      hints: ['No parent is needed. Discount is only for the reader and the checker.', 'Percent: `return price - price * self.p // 100`.', 'Minus: `return max(0, price - self.r)`.'],
      slips: [
        { id: 'below-zero', out: ['130\n', '135\n', '-20\n', '90\n'], say: 'The shop pays the customer 20 rupees. Never below 0.' },
        { id: 'from-start', out: ['150\n', '180\n', '0\n', '90\n'], say: 'Only the last discount counts. Each one must go on from the price before it.' },
        { id: 'rounds-price', out: ['130\n', '135\n', '0\n', '89\n'], say: '10 percent of 99 is 9.9, so 9 rupees off: 90. Round the discount down, not the new price.' },
      ],
    },
    { t: 'check', ids: ['pr-pt-which', 'pr-pt-where', 'pr-pt-runtime'] },
    {
      t: 'deeper',
      title: 'What the checker says',
      blocks: [
        {
          t: 'md',
          md: `Give talk a Car without a speak, and mypy answers before the program runs:

\`\`\`
error: Argument 1 to "talk" has incompatible type "Car"; expected "Speaks"  [arg-type]
\`\`\`

Which one when?

| | |
|---|---|
| just call the method | small programs, tests |
| \`Protocol\` | you need a method from classes that are not yours |
| \`ABC\` | your own family of classes, with shared code |

Keep protocols small. One or two methods are the rule. Put them where they are **used**, not where the classes are.

Read more: [Protocols](https://typing.python.org/en/latest/spec/protocol.html), [PEP 544](https://peps.python.org/pep-0544/). Ramalho, *Fluent Python*, chapter 13. Percival and Gregory, *Architecture Patterns with Python*, chapter 3.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [duck, abc, proto]
