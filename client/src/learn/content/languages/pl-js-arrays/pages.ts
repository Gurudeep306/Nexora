import type { Page } from '@/learn/types'

/* Array methods: the shared words. The JavaScript is in in/js.ts. */

const change: Page = {
  id: 'change',
  title: 'Does it change the array?',
  summary: 'Some methods give a new array. Others change the one you have.',
  blocks: [
    { t: 'viz', algo: 'pl-js-arr-cut', caption: 'Now type splice, and look at xs.' },
    { t: 'syntax', id: 'pairs', title: 'Two families' },
    {
      t: 'lab',
      id: 'same',
      title: 'Turned round',
      ask: {
        q: 'What is printed?',
        options: ['[ 1, 2, 3 ]', '[ 3, 2, 1, 9 ]', '[ 3, 2, 1 ]'],
        miss: ['reverse changes the array it is called on.', '', 'The 9 went into the same array, because b is a.'],
        answer: 1,
        why: 'reverse turns a itself round and hands back a, not a copy. So a and b are one array.',
      },
    },
    { t: 'breakit', id: 'shelves', title: 'Tea on the first shelf', say: "It should print [ [ 'tea' ], [], [] ]." },
    {
      t: 'make',
      id: 'without',
      title: 'Take one out, politely',
      task: 'Write `without(xs, i)`: a **new** array without the item at place i. The old array must stay as it is. The program prints the new one, then the old one.',
      tests: [
        { input: '3 8 5\n1\n', output: '3 5\n3 8 5\n' },
        { input: '7 7 2 9\n0\n', output: '7 2 9\n7 7 2 9\n' },
        { input: '4 6\n1\n', output: '4\n4 6\n' },
      ],
      hints: ['`splice` changes the array. Which method does the same on a copy?', '`xs.toSpliced(i, 1)` gives a copy with one item less.', 'By hand: everything before i, and everything after it, in a new array.'],
      slips: [
        { id: 'in-place', out: ['3 5\n3 5\n', '7 2 9\n7 2 9\n', '4\n4\n'], say: 'The new array is right, but the old one lost the item, too. splice changes xs itself.' },
        { id: 'the-cut', out: ['8\n3 5\n', '7\n7 2 9\n', '6\n4\n'], say: 'You print the item that was taken out. splice hands back what it removed.' },
        { id: 'by-value', out: ['3 5\n3 8 5\n', '2 9\n7 7 2 9\n', '4\n4 6\n'], say: 'With two equal numbers, both are gone. Go by the place, not by the value.' },
      ],
    },
    { t: 'check', ids: ['jsar-ch-which', 'jsar-ch-back', 'jsar-ch-neg'] },
    {
      t: 'deeper',
      title: 'Which one should you take?',
      blocks: [
        {
          t: 'md',
          md: `If an array was given to you, by a caller or by a library, take a copying method. Whoever gave it to you may still use it. Inside your own function, on an array you have just made, \`push\` and \`sort\` are fine, and faster.

\`toSorted\`, \`toReversed\`, \`toSpliced\` and \`with\` are from 2023. In older code you see \`[...xs].sort()\`: copy first, then change the copy.

All of these copy **one level**. Objects inside are shared by both arrays.

An array can have holes: \`Array(3)\` has the length 3 and no items, and \`map\` skips holes. That is why \`Array.from({ length: 3 }, …)\` is used to fill one.

Read more: [Copying methods and mutating methods](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#copying_methods_and_mutating_methods) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 7. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4.`,
        },
      ],
    },
  ],
}

const sort: Page = {
  id: 'sort',
  title: 'sort needs a rule',
  summary: 'Without one, 10 comes before 9.',
  blocks: [
    { t: 'viz', algo: 'pl-js-arr-sort', caption: 'Compare as number, and the same three end differently.' },
    { t: 'syntax', id: 'rules', title: 'The rule is a function' },
    {
      t: 'lab',
      id: 'two-rules',
      title: 'First by mark, then by name',
      ask: {
        q: 'Who is printed first?',
        options: ['Zoya', 'Asha', 'Ravi'],
        miss: ['She has the same mark as Asha. Then the name decides.', '', 'b.mark - a.mark puts the higher marks first.'],
        answer: 1,
        why: 'If the marks are equal, the first part is 0, and 0 || … goes on to the names.',
      },
    },
    { t: 'breakit', id: 'truth', title: 'Three numbers', say: 'It should print [ 1, 2, 3 ].' },
    { t: 'arrange', id: 'by-length', title: 'Short words first', goal: 'Sort by length, and words of the same length by alphabet. It prints an to sun kite.' },
    {
      t: 'make',
      id: 'versions',
      title: 'Which version is newer?',
      task: 'Sort version numbers from old to new. In `1.10`, the 10 is a number of its own, so 1.10 is **newer** than 1.9.',
      tests: [
        { input: '1.10 1.9 1.2\n', output: '1.2 1.9 1.10\n' },
        { input: '1.10 1.1 2.0 1.2\n', output: '1.1 1.2 1.10 2.0\n' },
      ],
      hints: ['Cut each version at the point, and make numbers of both parts.', 'Compare the first parts. If they are equal, compare the second ones.', '`(a, b) => a[0] - b[0] || a[1] - b[1]` for pairs of numbers.'],
      slips: [
        { id: 'as-text', out: ['1.10 1.2 1.9\n', '1.1 1.10 1.2 2.0\n'], say: '1.10 stands before 1.2, as in a dictionary. Compare the parts as numbers.' },
        { id: 'one-number', out: ['1.10 1.2 1.9\n', '1.10 1.1 1.2 2.0\n'], say: 'As one number, 1.10 is the same as 1.1. Cut it at the point first.' },
        { id: 'first-part', out: ['1.10 1.9 1.2\n', '1.10 1.1 1.2 2.0\n'], say: 'Only the part before the point was compared. What if those are equal?' },
      ],
    },
    { t: 'check', ids: ['jsar-so-default', 'jsar-so-sign', 'jsar-so-back'] },
    {
      t: 'deeper',
      title: 'What sort promises',
      blocks: [
        {
          t: 'md',
          md: `Since 2019, \`sort\` must be **stable**: items for which the rule gives 0 keep their old order. So you can sort by name first and then by mark, and people with the same mark stay in order of name.

The rule must not contradict itself. If a comes before b and b before c, then a must come before c. \`() => Math.random() - 0.5\` breaks this, and is no fair way to shuffle.

\`undefined\` always goes to the end, and the rule is never asked about it.

For words that people read, use \`a.localeCompare(b)\`. A plain comparison puts all capitals before all small letters, and é after z. With \`{ numeric: true }\` it can even sort file2 before file10.

Read more: [Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 7. Simpson, *You Don't Know JS Yet: Types & Grammar*.`,
        },
      ],
    },
  ],
}

const ask: Page = {
  id: 'ask',
  title: 'Ask the items',
  summary: 'some, every, find: a question to each item, and no more than needed.',
  blocks: [
    { t: 'viz', algo: 'pl-js-arr-ask', caption: 'Try every, then find. When does each one stop?' },
    { t: 'syntax', id: 'search', title: 'What do you want to know?' },
    {
      t: 'lab',
      id: 'empty',
      title: 'Nobody there',
      ask: {
        q: 'The array is empty. What is printed?',
        options: ['true false', 'false false', 'false true'],
        miss: ['', 'No item says no, so nothing speaks against every.', 'some needs at least one yes.'],
        answer: 0,
        why: 'every looks for a no, some for a yes. In an empty array neither is found.',
      },
    },
    { t: 'breakit', id: 'each', title: 'The first one above 4', say: 'It should print 7.' },
    {
      t: 'make',
      id: 'rising',
      title: 'Where does it stop rising?',
      task: 'Print the **place** of the first number that is not larger than the one before it. If there is none, print `rising`.',
      tests: [
        { input: '1 3 5\n', output: 'rising\n' },
        { input: '1 4 4 2\n', output: '2\n' },
        { input: '5 2 9\n', output: '1\n' },
      ],
      hints: ['The question function also gets the place: `(x, i) => …`.', '`findIndex` gives the place, or −1.', 'The item at place 0 has nothing before it, so it never counts.'],
      slips: [
        { id: 'equal-ok', out: ['rising\n', '3\n', '1\n'], say: 'Two equal numbers in a row are not rising either. Look at your comparison.' },
        { id: 'the-number', out: ['rising\n', '4\n', '2\n'], say: 'That is the number itself. The task asks for its place.' },
        { id: 'minus-one', out: ['-1\n', '2\n', '1\n'], say: 'findIndex says −1 when there is none. Print rising then.' },
      ],
    },
    { t: 'check', ids: ['jsar-as-find', 'jsar-as-match', 'jsar-as-zero'] },
    {
      t: 'deeper',
      title: 'Why not just a loop?',
      blocks: [
        {
          t: 'md',
          md: `A \`for…of\` loop can do all of this. The name of the method tells the reader what the loop is for before they have read its body. That is the gain, not speed.

When you need \`break\`, \`continue\` or \`await\` in the middle, take the loop. \`forEach\` can do none of the three. It has few uses left.

\`indexOf\` and \`includes\` compare as === does, with one difference: \`[NaN].includes(NaN)\` is true, while \`indexOf\` never finds NaN.

\`find\` gives \`undefined\` when nothing fits. If the array may hold \`undefined\` itself, use \`findIndex\` or \`some\`.

Read more: [Iterative methods](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#iterative_methods) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/05_higher_order.html), chapter 5. Flanagan, *JavaScript: The Definitive Guide*, chapter 7.`,
        },
      ],
    },
  ],
}

const reduce: Page = {
  id: 'reduce',
  title: 'Many become one',
  summary: 'reduce builds any single result: a sum, an object, a map.',
  blocks: [
    { t: 'viz', algo: 'pl-js-arr-reduce', caption: 'sum is an object here. Each turn gets it and hands it on.' },
    { t: 'syntax', id: 'groups', title: 'Bring together, or flatten' },
    {
      t: 'lab',
      id: 'flat',
      title: 'Words of two lines',
      ask: {
        q: 'What is printed?',
        options: ['2 2', '3 3', '2 3'],
        miss: ['flatMap takes the inner arrays apart.', 'map gives one item for each line.', ''],
        answer: 2,
        why: 'map gives two arrays of words. flatMap puts their words into one array.',
      },
    },
    { t: 'breakit', id: 'no-start', title: 'The whole bill', say: 'It should print 70.' },
    { t: 'arrange', id: 'longest', title: 'The longest word', goal: 'Go through the words once and keep the longest so far. It prints mango.' },
    {
      t: 'make',
      id: 'who-owes',
      title: 'Who has paid how much?',
      task: 'Each line has a name and an amount. Print one line for each person with **all** their amounts together, the highest first.',
      tests: [
        { input: 'asha 40\nravi 90\nasha 60\n', output: 'asha 100\nravi 90\n' },
        { input: 'om 5\nzoya 30\nom 10\nom 20\n', output: 'om 35\nzoya 30\n' },
      ],
      hints: ['Start with an empty object, and add each amount under its name.', 'The amounts come in as texts. `Number(…)` makes numbers of them.', '`Object.entries(sum)` gives pairs. Sort them by the second part.'],
      slips: [
        { id: 'last-only', out: ['ravi 90\nasha 60\n', 'zoya 30\nom 20\n'], say: 'Only the last amount of each person is left. Add to what is there.' },
        { id: 'joined', out: ['asha 4060\nravi 90\n', 'om 51020\nzoya 30\n'], say: 'The amounts were joined as texts. Make numbers of them before adding.' },
        { id: 'unsorted', out: ['ravi 90\nasha 100\n', 'zoya 30\nom 35\n'], say: 'The sums are right, but the smallest stands first. Turn the rule round.' },
      ],
    },
    { t: 'check', ids: ['jsar-re-order', 'jsar-re-start', 'jsar-re-group'] },
    {
      t: 'deeper',
      title: 'When reduce is too clever',
      blocks: [
        {
          t: 'md',
          md: `Anything a loop builds, \`reduce\` can build. That does not make it easier to read. For a sum or a maximum it is fine. If the function in it has five lines, a \`for…of\` loop is kinder to the next reader.

\`Object.groupBy(xs, f)\` is newer (2024) and does the most common case by itself. \`Map.groupBy\` does the same with a Map, so that the keys may be objects.

Do not write \`({ ...sum, [name]: n })\` in a reduce. It copies the whole object at every turn. The object is yours, so change it.

\`reduceRight\` goes from the end to the front.

Read more: [reduce](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce) and [Object.groupBy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/05_higher_order.html), chapter 5. Flanagan, *JavaScript: The Definitive Guide*, chapter 7.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [change, sort, ask, reduce]
