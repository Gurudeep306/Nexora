import type { Page } from '@/learn/types'

/* JSON, dates and regular expressions: the shared words. The JavaScript is in in/js.ts. */

const json: Page = {
  id: 'json',
  title: 'What survives JSON',
  summary: 'Out as a text and back, and what gets lost on the way.',
  blocks: [
    { t: 'viz', algo: 'pl-js-data-json', caption: 'Then try undefined, and a Set.' },
    { t: 'syntax', id: 'both-ways', title: 'Both ways' },
    {
      t: 'lab',
      id: 'in-a-list',
      title: 'The same values, in a list',
      ask: {
        q: 'What is printed?',
        options: ['[1]', '[null,1,null]', '[1,null]'],
        miss: ['If items were left out, all others would move to other places.', '', 'The first place would be lost, and the 1 would move.'],
        answer: 1,
        why: 'A field can be left out, but an item cannot: the places must stay. So null is written.',
      },
    },
    { t: 'breakit', id: 'date-back', title: 'A trip comes back', say: 'It should print Goa, then 14.' },
    { t: 'arrange', id: 'safe', title: 'Is it JSON at all?', goal: 'A function that gives the value, or null for a broken text. It prints 2 null.' },
    {
      t: 'make',
      id: 'lines',
      title: 'One line is broken',
      task: 'Each line should be JSON with a `name` and a list `marks`. Print the name and the sum of the marks. If a line is not JSON, print `line 2 is not JSON` with its number, counted from 1, and go on.',
      tests: [
        { input: '{"name":"Asha","marks":[7,8]}\n{"name":"Om",marks:[5]}\n{"marks":[],"name":"Ila"}\n', output: 'Asha 15\nline 2 is not JSON\nIla 0\n' },
        { input: '{"name":"Dev","marks":[10]}\n', output: 'Dev 10\n' },
      ],
      hints: ['`try { … } catch { … }` around the parse, inside the loop.', '`lines.entries()` gives the index as well.', 'The sum of an empty list needs a start: `reduce((a, b) => a + b, 0)`.'],
      slips: [
        { id: 'crash', out: [{ stops: 'SyntaxError' }, 'Dev 10\n'], say: 'One bad line stops everything. Catch the error where the line is read.' },
        { id: 'zero', out: ['Asha 15\nline 1 is not JSON\nIla 0\n', 'Dev 10\n'], say: 'It is the second line. People count lines from 1, the index starts at 0.' },
        { id: 'gives-up', out: ['Asha 15\nline 2 is not JSON\n', 'Dev 10\n'], say: 'Ila is good, but never read. After a bad line, go on with the next one.' },
      ],
    },
    { t: 'check', ids: ['jsda-js-quotes', 'jsda-js-left-out', 'jsda-js-copy'] },
    {
      t: 'deeper',
      title: 'Decide yourself what is written',
      blocks: [
        {
          t: 'md',
          md: `An object can say how it wants to be written: if it has a method \`toJSON\`, its result is used. That is how a Date turns into a text.

The second argument of \`JSON.stringify\` picks fields, \`["name", "city"]\`, or changes values with a function. \`JSON.parse\` takes such a function, too: a good place to turn texts back into dates.

An object that contains itself cannot be written: *TypeError: Converting circular structure to JSON*. And \`2n\`, a BigInt, is refused as well.

Large ids are a trap. \`JSON.parse("9007199254740993")\` gives \`9007199254740992\`, since numbers have only 53 exact bits. Servers send such ids as texts.

Read more: [JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 11. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4.`,
        },
      ],
    },
  ],
}

const dates: Page = {
  id: 'dates',
  title: 'Days, months and their traps',
  summary: 'A Date is one moment. Its months count from 0.',
  blocks: [
    { t: 'viz', algo: 'pl-js-data-month', caption: 'Then try 28 and 29.' },
    { t: 'syntax', id: 'make-read', title: 'Make one, read it' },
    {
      t: 'lab',
      id: 'which-month',
      title: 'Month number 3',
      ask: {
        q: 'What is printed?',
        options: ['2026-03-01', '2026-04-01', '2026-03-31'],
        miss: ['0 is January. Count on to 3.', '', 'The day is a 1, and days count from 1.'],
        answer: 1,
        why: 'January is 0, so 3 is April. In a text such as "2026-04-01" the months count from 1.',
      },
    },
    { t: 'breakit', id: 'one-date', title: 'A week of holidays', say: 'It should print 2026-03-01 2026-03-08.' },
    {
      t: 'make',
      id: 'due',
      title: 'Bring the book back',
      task: 'You get a day and a number of days, such as `2026-02-27 3`. Print the day on which the book is due, and its weekday: `2026-03-02 Mon`.',
      tests: [
        { input: '2026-02-27 3\n', output: '2026-03-02 Mon\n' },
        { input: '2026-12-31 1\n', output: '2027-01-01 Fri\n' },
      ],
      hints: ['`setUTCDate(getUTCDate() + n)` counts over the end of a month by itself.', '`getUTCDay()` gives 0 for Sunday, 1 for Monday.', '`toISOString().slice(0, 10)` is the day as a text.'],
      slips: [
        { id: 'text', out: ['2026-10-31 Sat\n', '2027-10-07 Thu\n'], say: 'Far too late. The number came as a text, and 27 + "3" is "273".' },
        { id: 'monday-first', out: ['2026-03-02 Tue\n', '2027-01-01 Sat\n'], say: 'The day is right, the weekday is one ahead. Which weekday has number 0?' },
        { id: 'month-day', out: ['2026-03-02 Tue\n', '2027-01-01 Mon\n'], say: 'The weekday comes from getUTCDay. getUTCDate is the day in the month.' },
      ],
    },
    { t: 'check', ids: ['jsda-da-month', 'jsda-da-minus', 'jsda-da-names'] },
    {
      t: 'deeper',
      title: 'The day before, and other surprises',
      blocks: [
        {
          t: 'md',
          md: `A Date is only a number: milliseconds since 1 January 1970, UTC. Which day that is depends on where you ask. \`new Date("2026-03-14")\` means midnight in UTC. Someone in New York who prints it with \`getDate()\` sees the 13th.

So decide for one of two ways. For days without a time, such as birthdays, use the UTC methods everywhere, as on this page. For moments, such as "the train leaves", store \`toISOString()\` and show it with:

\`d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })\`

A day does not always have 24 hours: in countries with summer time, one has 23 and one has 25. Add days with \`setUTCDate\`, not with 86,400,000 milliseconds to a local date.

\`Temporal\` is the new, better design, with separate types for days, times and moments. Look up whether your browsers have it already.

Read more: [Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) and [Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 11. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/09_regexp.html), chapter 9.`,
        },
      ],
    },
  ],
}

const patterns: Page = {
  id: 'patterns',
  title: 'A pattern for a text',
  summary: 'Describe what it should look like, and let JavaScript look.',
  blocks: [
    { t: 'viz', algo: 'pl-js-data-walk', caption: 'Then type a text with two numbers.' },
    { t: 'syntax', id: 'signs', title: 'The signs you need most' },
    {
      t: 'lab',
      id: 'whole',
      title: 'Somewhere in it, or all of it?',
      ask: {
        q: 'What is printed?',
        options: ['true true', 'false false', 'true false'],
        miss: ['^ and $ allow nothing before and nothing after.', 'The first pattern only asks: are there four digits somewhere?', ''],
        answer: 2,
        why: 'Without ^ and $, a piece is enough. 12345 contains four digits, but it is not four digits.',
      },
    },
    { t: 'breakit', id: 'dot', title: 'Is it a price?', say: 'It should print true, then false.' },
    {
      t: 'make',
      id: 'plates',
      title: 'Number plates',
      task: 'Print `ok` or `no` for each line. A plate has two capital letters, two digits, one or two capital letters and four digits, with one space between them: `KA 05 MH 1234`.',
      tests: [
        { input: 'KA 05 MH 1234\nDL 01 C 0007\nKA 05 MH 12345\nka 05 mh 1234\n', output: 'ok\nok\nno\nno\n' },
        { input: 'KA 05 1234\nGJ 1 AB 1234\nTN 22 AA 9999\n', output: 'no\nno\nok\n' },
      ],
      hints: ['`[A-Z]{2}` is two capital letters.', '`{1,2}` means one or two of them.', 'Nothing before, nothing after: `^` and `$`.'],
      slips: [
        { id: 'piece', out: ['ok\nok\nok\nno\n', 'no\nno\nok\n'], say: 'Plate three has five digits at the end. The pattern found a piece in it. Tie it to the start and the end.' },
        { id: 'two', out: ['ok\nno\nno\nno\n', 'no\nno\nok\n'], say: 'DL 01 C 0007 is a good plate: one letter in the middle is allowed.' },
        { id: 'small', out: ['ok\nok\nno\nok\n', 'no\nno\nok\n'], say: 'The last plate has small letters. Only capital ones count.' },
      ],
    },
    { t: 'check', ids: ['jsda-pa-plus', 'jsda-pa-ends', 'jsda-pa-match'] },
    {
      t: 'deeper',
      title: 'When a pattern is the wrong tool',
      blocks: [
        {
          t: 'md',
          md: `For a fixed text, \`includes\`, \`startsWith\` and \`split\` are easier to read. For JSON and HTML, use a real reader: brackets inside brackets are beyond a pattern.

\`+\` and \`*\` are **greedy**: they take all they can get. In \`"<b>a</b>"\`, \`/<.+>/\` finds the whole text. With a question mark, \`/<.+?>/\`, it is as little as possible.

Patterns with a repeat inside a repeat, such as \`/^(a+)+$/\`, can need ages for a text that almost fits. That has brought down real websites. Keep patterns simple when strangers write the text.

A pattern made from a variable needs \`new RegExp(word, "i")\`. In that text, each backslash is written twice.

Read more: [Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/09_regexp.html), chapter 9. Friedl, *Mastering Regular Expressions*. Flanagan, *JavaScript: The Definitive Guide*, chapter 11.`,
        },
      ],
    },
  ],
}

const groups: Page = {
  id: 'groups',
  title: 'Pick out and replace',
  summary: 'Brackets keep pieces of what fits, for reading and for rewriting.',
  blocks: [
    { t: 'viz', algo: 'pl-js-data-groups', caption: 'Then leave a digit out, and count again.' },
    { t: 'syntax', id: 'pieces', title: 'All pieces, and their parts' },
    {
      t: 'lab',
      id: 'remembers',
      title: 'Asked twice',
      ask: {
        q: 'What is printed?',
        options: ['true true', 'true false', 'false true'],
        miss: ['That would be so without the g.', '', 'The first question starts at place 0 and finds the a.'],
        answer: 1,
        why: 'With g, the pattern remembers where it stopped. The second question starts behind the a.',
      },
    },
    { t: 'breakit', id: 'first-only', title: 'Slashes for dashes', say: 'It should print 2026/03/14.' },
    { t: 'arrange', id: 'turned', title: 'Turn the date around', goal: 'Turn 2026-03-14 into 14.03.2026.' },
    {
      t: 'make',
      id: 'hide',
      title: 'Hide the phone numbers',
      task: 'In each line, replace the first six digits of every phone number by `******`. A phone number has exactly ten digits. Leave all other numbers as they are.',
      tests: [
        { input: 'Call 9876543210 or 9123456789\nPin 411001\n', output: 'Call ******3210 or ******6789\nPin 411001\n' },
        { input: 'Room 12, 9000000001\n', output: 'Room 12, ******0001\n' },
      ],
      hints: [String.raw`Six digits, then four in brackets: ${'`'}\d{6}(\d{4})${'`'}.`, '`$1` in the new text is what the first bracket held.', String.raw`${'`'}\b${'`'} at both ends means: here the number begins, here it ends. And g for all of them.`],
      slips: [
        { id: 'one', out: ['Call ******3210 or 9123456789\nPin 411001\n', 'Room 12, ******0001\n'], say: 'Only the first number is hidden. One letter after the pattern asks for all of them.' },
        { id: 'any', out: ['Call ******3210 or ******6789\nPin ******1001\n', 'Room 12, ******0001\n'], say: 'The pin has six digits, not ten, and must stay. Count the digits exactly.' },
        { id: 'whole', out: ['Call ****** or ******\nPin 411001\n', 'Room 12, ******\n'], say: 'The last four digits should be seen. Put them back with $1.' },
      ],
    },
    { t: 'check', ids: ['jsda-gr-zero', 'jsda-gr-named', 'jsda-gr-order'] },
    {
      t: 'deeper',
      title: 'Names, and a function as the new text',
      blocks: [
        {
          t: 'md',
          md: String.raw`Counting brackets gets tiring. With ${'`'}(?<year>\d{4})${'`'} a group gets a name, and you read ${'`'}m.groups.year${'`'}.

The new text can be worked out by a function: ${'`'}text.replace(/\d+/g, (n) => n * 2)${'`'} doubles every number.

Brackets without a wish to keep something are written ${'`'}(?:…)${'`'}. And ${'`'}(?=…)${'`'} looks ahead: it must follow, but it does not belong to the piece.

The memory of a pattern with g is its field ${'`'}lastIndex${'`'}. It bites when such a pattern stands outside a function and is used with ${'`'}test${'`'} again and again: every second answer is wrong. For ${'`'}test${'`'}, leave the g away.

Read more: [Groups](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Groups_and_backreferences) and [lastIndex](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/lastIndex) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/09_regexp.html), chapter 9. Flanagan, *JavaScript: The Definitive Guide*, chapter 11.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [json, dates, patterns, groups]
