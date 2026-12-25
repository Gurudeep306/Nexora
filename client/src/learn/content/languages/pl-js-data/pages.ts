import type { Page } from '@/learn/types'

/* JSON, dates and regular expressions: the shared words. The JavaScript is in in/js.ts. */

const json: Page = {
  id: 'json',
  title: 'What survives JSON',
  summary: 'Out as a text and back, and what gets lost on the way.',
  blocks: [
    {
      t: 'start',
      title: 'Send it as text',
      scene: 'You send a cake by post. Only what fits into the box arrives. The candles that were burning do not burn at the other end.',
      before: 'Before JSON, many programs exchanged XML, a format made for documents. JSON was first sent in 2001.',
      trouble: 'At first, pages read JSON by running it as code. That was unsafe. Since 2009 there is `JSON.parse`.',
      idea: 'Turn the data into **one text**, send it, and build **new data** from the text. Only simple kinds survive.',
      like: [
        ['parcel', 'Pack the box', '`JSON.stringify(o)`'],
        ['truck', 'The box on its way', 'the text'],
        ['opened', 'Unpack at the other end', '`JSON.parse(text)`'],
      ],
      but: 'Unlike with a cake, you still have the original. The other side gets a copy.',
      terms: [
        ['JSON', 'A way to write objects, lists, texts, numbers, true, false and null as one text.'],
        ['Parse', 'Read a text and build the value it describes.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-story-cake', caption: 'The cake arrives. Then pack music instead of the candle.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'Somebody far away should have the same thing as I have here.'],
        ['Can I send the thing itself?', 'No. My object lives in the memory of my program. The other program can’t reach in there.'],
        ['What can travel?', 'A row of characters. Every network and every file can carry a text.'],
        ['How do they know what the text means?', 'Both sides agree on how to write a list, a name, a number. Then the other side can build it again.'],
        ['Does everything fit into a text?', 'Only what the agreement has a way to write. A burning candle, or a function, has none.'],
        ['What is this agreement called?', '**JSON**. `JSON.stringify` writes the text, and `JSON.parse` builds new data from it.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-json', caption: 'Then try undefined, and a Set.' },
    { t: 'syntax', id: 'both-ways', title: 'Both ways' },
    {
      t: 'recipe',
      title: 'How to send data and get it back',
      steps: [
        ['Look for things JSON does not know: dates, Map, Set, functions.', 'They change or disappear, and no error says so.'],
        ['Turn those into something simple.', '`[...set]` is a list, and a list survives.'],
        ['Pack with `JSON.stringify`, unpack with `JSON.parse`.', 'Between the two there is only a text.'],
        ['Put `try` around the parsing.', 'A text from outside may be broken, and then `parse` throws an error.'],
        ['Build the special things again: `new Date(back.day)`.', 'JSON has no dates, so a text came back.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three items on their way',
      goal: 'What does JSON write for a value it does not know?',
      lab: 'in-a-list',
      rows: [
        { do: 'Take the first item, `undefined`. JSON has no such word. The place must stay, so it writes null.', now: { text: '[null' } },
        { do: 'Take 1. A number is written as it is.', now: { text: '[null,1' } },
        { do: 'Take NaN. JSON has no such number: null again.', now: { text: '[null,1,null]' } },
        { do: 'Print the text.', now: { text: '[null,1,null]' }, out: '[null,1,null]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A thermometer without a reading',
          ask: 'The field x is `NaN`. What comes back at the other end?',
          algo: 'pl-js-data-json',
          input: { x: 'NaN' },
          answer: '`null`. JSON has no word for NaN, and nobody warns you.',
        },
        {
          title: 'Two people, one flat',
          ask: 'Om and Ila share one object: `{ om: home, ila: home }`. Is it still one flat after JSON and back?',
          work: [
            '`stringify` writes the flat under om, and writes it again under ila.',
            'The text does not say that both were the same.',
            '`parse` builds a new object for each.',
          ],
          answer: 'No. There are two flats now, with equal contents: `back.om === back.ila` is false.',
        },
        {
          title: 'A Map of votes',
          ask: '`votes` is a Map with tea → 2. How do you get it to the other end?',
          work: [
            '`JSON.stringify(votes)` gives `{}`. The votes are lost.',
            '`[...votes]` is a list of pairs: `[["tea", 2]]`. A list survives.',
            'At the other end, `new Map(list)` builds the Map again.',
          ],
          answer: 'Send `[...votes]`, and make a `new Map` of what arrives.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Asking a server', 'Many web services answer with JSON. `await response.json()` parses it.'],
        ['`package.json`', 'The file that describes a Node project is JSON.'],
        ['Keeping something in the browser', '`localStorage` stores only texts, so objects go in as JSON.'],
      ],
      avoid: [
        'You only want a copy inside your program. `structuredClone` also keeps dates, Maps and Sets.',
      ],
    },
    { t: 'breakit', id: 'date-back', title: 'A trip comes back', say: 'It should print Goa, then 14.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing JSON by hand with single quotes or a comma at the end.', 'A SyntaxError from `JSON.parse`.', 'Double quotes only, no last comma. Better: let `stringify` write it.'],
        ['Reading `text.name` before parsing.', '`undefined`: it is still a text.', 'Parse first.'],
      ],
      points: [
        '`stringify` makes a text, `parse` makes new data.',
        'Objects, lists, texts, numbers, true, false and null survive.',
        'A date becomes a text. In an object, `undefined` and functions are left out.',
        'A Map or a Set becomes `{}`.',
      ],
    },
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
    {
      t: 'start',
      title: 'One month after 31 January',
      scene: 'The rent was paid on 31 January. The next is due “in one month”. There is no 31 February, so which day is it?',
      before: 'Without `Date`, you count days yourself: 28 or 30 or 31, and the leap years.',
      trouble: 'Each rule is easy to forget. JavaScript’s `Date` was copied from the first Java, and it brought traps of its own.',
      idea: 'A `Date` is **one moment**: a number of milliseconds since 1970. Days and months are only ways to read it.',
      like: [
        ['clock', 'One moment, the same for everybody', 'the number inside'],
        ['calendar', 'How a calendar names it', '`getUTCMonth()` and others'],
        ['pencil', 'Move it', '`setUTCDate(…)`'],
      ],
      terms: [
        ['UTC', 'The world’s common time, without summer time. India is 5 hours 30 minutes ahead.'],
        ['Millisecond', 'A thousandth of a second. One day has 86,400,000.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-story-rent', caption: 'Where does the day land? Then try 28.' },
    {
      t: 'reason',
      steps: [
        ['What does “in one month” mean?', 'The same day number, one page further in the calendar. From 5 January that is 5 February.'],
        ['What if that page has no such day?', 'February 2026 ends with 28. For the 31st, the calendar gives no answer.'],
        ['What would people do?', 'They agree on something, such as the last day of February. A program can’t agree. It needs a rule.'],
        ['What is simple enough for a rule?', 'Counting. Days follow each other with no gap, so go on counting past the end of the month.'],
        ['What should I keep, then, if days are easy to count but months are not?', 'One number that only grows: the time since a fixed start. Year, month and day are worked out from it.'],
        ['Who does this for me?', 'A **`Date`**. It holds one moment as a number and knows the calendar. A day too many rolls into the next month.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-month', caption: 'Then try 28 and 29.' },
    { t: 'syntax', id: 'make-read', title: 'Make one, read it' },
    {
      t: 'recipe',
      title: 'How to calculate with days',
      steps: [
        ['Write the date as `"2026-03-14"` when you make it.', 'This form means midnight in UTC, on every computer.'],
        ['Copy it before you change it: `new Date(day)`.', '`set…` changes the Date itself, for everyone who has it.'],
        ['Add days with `setUTCDate(getUTCDate() + 3)`.', 'If the month is over, it goes on in the next one by itself.'],
        ['Read and write with the UTC methods throughout.', 'If you mix them with local time, the day can be off by one.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Which month is number 3?',
      goal: 'Build a day from numbers and look at it as a text.',
      lab: 'which-month',
      rows: [
        { do: '`Date.UTC(2026, 3, 1)`: year, month, day. Months count from 0: January 0, February 1, March 2, April 3.' },
        { do: 'Make a Date of it, and then a text. In the text, months count from 1.', now: { text: '2026-04-01T00:00:00.000Z' } },
        { do: 'Cut off the first ten characters and print them.', now: { text: '2026-04-01T00:00:00.000Z' }, out: '2026-04-01' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two days later than the last',
          ask: 'Now start on 30 January 2026. Where does “one month later” end?',
          algo: 'pl-js-data-month',
          input: { d: '30' },
          answer: 'On 2 March: two days more than February has.',
        },
        {
          title: 'Days until the feast',
          ask: 'Today is 14 March 2026, the feast is on 2 April. How many days are left?',
          work: [
            'Subtract the two Dates. That gives milliseconds.',
            'One day has 86,400,000 of them, so divide by that.',
            'By hand: 17 days until 31 March, and 2 more.',
          ],
          answer: '19 days.',
        },
        {
          title: 'Day number 0',
          ask: 'What day is `new Date(Date.UTC(2026, 2, 0))`?',
          work: [
            'Month 2 is March. Its first day is 1.',
            'Day 0 is the day before the first.',
            'So it goes back into February.',
          ],
          answer: '28 February 2026. This is a short way to ask how long a month is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Loans and bookings', 'Due in 14 days: add to the day, and the month turns by itself.'],
        ['How long did it take?', 'Subtract two moments and you get milliseconds.'],
      ],
      avoid: [
        'Meetings in several countries. Summer time and zones need more care, and a library or the newer `Temporal`.',
        'Measuring speed: `performance.now()` is finer.',
      ],
    },
    { t: 'breakit', id: 'one-date', title: 'A week of holidays', say: 'It should print 2026-03-01 2026-03-08.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking `getUTCDay()` for the day of the month.', 'A number from 0 to 6.', 'That is the weekday. The day of the month is `getUTCDate()`.'],
        ['Printing `getUTCMonth()` as it is.', 'March appears as 2.', 'Add 1 for people.'],
      ],
      points: [
        'A Date is one moment, counted in milliseconds.',
        'Months go from 0 to 11, days from 1, weekdays from 0 for Sunday.',
        'Too large a day rolls on into the next month.',
        '`set…` changes the Date. Copy first.',
      ],
    },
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
    {
      t: 'start',
      title: 'Does it look right?',
      scene: 'A form asks for a PIN with exactly four digits. People type “12a4”, “123” or “12345”. The clerk sees at a glance that they are wrong.',
      before: 'Without patterns, you check the length and then each character in a loop.',
      trouble: 'For four digits that is fine. For a number plate, the loop is long and full of special cases.',
      idea: 'Draw the **shape** of the text in a few signs, and let JavaScript check whether a text fits.',
      like: [
        ['number', 'A digit', '`\\d`'],
        ['repeat', 'Exactly four of them', '`{4}`'],
        ['ruler', 'Nothing before, nothing after', '`^` and `$`'],
      ],
      terms: [
        ['Regular expression', 'A pattern for texts, written between two slashes: `/^\\d{4}$/`. Short: regex.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-story-pin', caption: 'Four boxes for four digits. Type 12345, then 123.' },
    {
      t: 'reason',
      steps: [
        ['How does the clerk see it at once?', 'They don’t read the number. They look at its shape: four signs, and each one a digit.'],
        ['Can I list all good PINs?', 'There are 10,000 of them. For number plates, there are far too many. But the shape fits on one line.'],
        ['What must I say about the shape?', 'Which kind of sign may stand at each place, and how many of them.'],
        ['Is that enough?', 'Not quite. In “12345” there are four digits in a row as well. I must also say: nothing before and nothing after.'],
        ['Do I want to write a loop for each shape?', 'No. The walking is always the same, and only the shape changes. So I write down the shape and leave the walking to JavaScript.'],
        ['What is such a written shape called?', 'A **regular expression**. For the PIN it is `/^\\d{4}$/`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-walk', caption: 'Then type a text with two numbers.' },
    { t: 'syntax', id: 'signs', title: 'The signs you need most' },
    {
      t: 'recipe',
      title: 'How to write a pattern',
      steps: [
        ['Write down two good examples and two bad ones.', 'You test the pattern with them at the end.'],
        ['Go through a good one from left to right, sign by sign.', 'Each piece gets its own part: `[A-Z]`, `\\d`, a space.'],
        ['Say how often: `{2}`, `+`, `?`.', 'Without that, each part stands for one character.'],
        ['Put `^` in front and `$` at the end.', 'Otherwise it is enough that a piece somewhere fits.'],
        ['Put a backslash before signs with a meaning, such as the dot.', 'A dot alone stands for any character.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Part of it, or all of it?',
      goal: 'Two patterns look at five digits.',
      lab: 'whole',
      rows: [
        { do: 'The text has five digits.', now: { code: '12345' } },
        { do: '`/\\d{4}/` looks for four digits anywhere. It finds 1234 and is content.', now: { code: '12345' }, out: 'true' },
        { do: '`/^\\d{4}$/` wants the start, four digits, and then the end. There is a 5 instead.', now: { code: '12345' }, out: 'false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A time of day',
          ask: 'Which of these fit `/^\\d{1,2}:\\d\\d$/`: 9:05, 21:30, 9:5 and 99:99?',
          work: [
            '9:05: one digit, a colon, two digits. It fits.',
            '21:30: two digits, a colon, two digits. It fits.',
            '9:5: only one digit after the colon. It doesn’t fit.',
            '99:99 has the right shape, so it fits. No clock shows it, though.',
          ],
          answer: 'The first two and 99:99. A pattern checks the shape, not the sense.',
        },
        {
          title: 'Two numbers in one text',
          ask: 'The text is `no 7 or 8`. What does `match(/\\d+/)` find?',
          algo: 'pl-js-data-walk',
          input: { s: 'no 7 or 8' },
          answer: 'The 7, at place 3. Without `g`, it stops at the first piece.',
        },
        {
          title: 'An empty field',
          ask: 'Nobody typed anything. What do `/^\\d*$/` and `/^\\d+$/` say to an empty text?',
          work: [
            '`*` means none or more. No digit is enough, so it fits.',
            '`+` means one or more. There is none, so it doesn’t fit.',
          ],
          answer: 'true and false. Ask yourself whether “nothing” should pass.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Forms on web pages', 'The `pattern` attribute of an input field takes such a pattern.'],
        ['Searching in an editor', 'Many editors can search by a pattern, not only by a word.'],
      ],
      avoid: [
        'Reading HTML: tags lie inside each other, and a pattern loses count. Use a real parser.',
        'Finding a fixed word: `text.includes("tea")` is clearer.',
      ],
    },
    { t: 'breakit', id: 'dot', title: 'Is it a price?', say: 'It should print true, then false.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking the result of `match` without a look.', 'A TypeError when nothing fits: `match` gives null.', 'Ask first, or write `?.[0]`.'],
        ['Writing `[A-z]` for all letters.', 'Signs such as `_` and `^` fit, too.', 'Write `[A-Za-z]`.'],
      ],
      points: [
        '`test` says yes or no, `match` gives the piece.',
        '`^` and `$` tie the pattern to both ends.',
        '`\\d` digit, `\\w` letter, digit or _, `.` any character.',
        '`+` one or more, `?` maybe, `{4}` exactly four.',
      ],
    },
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
    {
      t: 'start',
      title: 'Pick the parts out',
      scene: 'A ticket says 14-03. The machine must know which part is the day and which is the month, and print it the other way round.',
      before: 'Without groups, you cut the text with `split` and `slice` and count positions.',
      trouble: 'It works until a number has one digit less. Then every position after it is wrong.',
      idea: 'Put **round brackets** around the parts you need. The pattern keeps them for you, numbered from 1.',
      like: [
        ['ticket', 'The whole ticket', '`m[0]`'],
        ['scissors', 'The day, cut out', '`m[1]`'],
        ['swap', 'Written the other way round', '`"$2.$1"`'],
      ],
      terms: [
        ['Group', 'Round brackets in a pattern. What fits inside is kept.'],
        ['Flag', 'A letter after the last slash. `g` means: all of them, not only the first.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-story-ticket', caption: 'The dash divides the parts, not the position. Type 5-12.' },
    {
      t: 'reason',
      steps: [
        ['What do I have?', 'One text, 14-03. In it are two things that I need separately: the day and the month.'],
        ['Can I cut after two signs?', 'For 14-03, yes. For 5-12 the cut lands behind the dash, and both parts are wrong.'],
        ['What tells me where the day ends?', 'Not the position, but the shape: digits, then a dash, then digits.'],
        ['I have a pattern for the shape. What is missing?', 'It finds the whole ticket. I also want to know which piece of it was the day.'],
        ['How could I mark that in the pattern?', 'Put something around the part that stands for the day, and around the one for the month.'],
        ['How is it written?', 'With round brackets: `/(\\d+)-(\\d+)/`. Each pair is a **group**, and JavaScript keeps what fits inside.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-data-groups', caption: 'Then leave a digit out, and count again.' },
    { t: 'syntax', id: 'pieces', title: 'All pieces, and their parts' },
    {
      t: 'recipe',
      title: 'How to read and rewrite pieces',
      steps: [
        ['Write a pattern for one whole piece.', 'It should fit exactly what you look for.'],
        ['Put brackets around the parts you need.', 'They are numbered by their opening bracket, from left to right.'],
        ['Add `g` if there can be several.', 'Without it, only the first piece is found.'],
        ['To read, walk over `text.matchAll(re)`.', 'Each round gives one piece with all its groups.'],
        ['To rewrite, use `text.replace(re, "$2.$1")`.', '`$1` puts the first group into the new text.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same question, two answers',
      goal: 'With `g`, a pattern remembers its place. Follow it.',
      lab: 'remembers',
      rows: [
        { do: 'A new pattern begins at place 0.', now: { 're.lastIndex': '0' } },
        { do: 'Look in “cat” from place 0. The a stands at place 1. Remember 2.', now: { 're.lastIndex': '2' }, out: 'true' },
        { do: 'Look again, now from place 2. Only the t is left. Begin from 0 next time.', now: { 're.lastIndex': '0' }, out: 'false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Goals at home',
          ask: 'The results are `3:1 0:2 5:4`. The home team stands in front. How many goals did home teams score?',
          work: [
            'One result has the shape `/(\\d+):(\\d+)/`, and `g` finds all three.',
            'The first groups are 3, 0 and 5.',
            'They are texts, so make numbers of them before you add.',
          ],
          answer: '8 goals.',
        },
        {
          title: 'A stray sign',
          ask: 'The text is `k=9 = z=8`. How many pieces does the loop find?',
          algo: 'pl-js-data-groups',
          input: { s: 'k=9 = z=8' },
          answer: 'Two. The `=` in the middle has no letter before it, so it fits nowhere.',
        },
        {
          title: 'First name first',
          ask: 'What does `text.replace(/(\\w+), (\\w+)/, "$2 $1")` make of “Rao, Asha” and of “Rao Asha”?',
          work: [
            'In “Rao, Asha” the groups are Rao and Asha.',
            '`$2 $1` writes the second one first.',
            '“Rao Asha” has no comma, so nothing fits.',
          ],
          answer: '“Asha Rao”, and “Rao Asha” unchanged. A text that doesn’t fit comes back as it was.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading log files', 'Pick time and message out of each line.'],
        ['Changing many places at once', 'VS Code uses `$1` in its search and replace, too.'],
      ],
      avoid: [
        'The parts are divided by one fixed sign. `split(",")` is enough.',
      ],
    },
    { t: 'breakit', id: 'first-only', title: 'Slashes for dashes', say: 'It should print 2026/03/14.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `matchAll` with a pattern without `g`.', 'A TypeError.', 'Add the g.'],
        ['Expecting `replace` to change the text.', 'The old text is still there.', 'Texts never change. Keep the result: `text = text.replace(…)`.'],
      ],
      points: [
        'Brackets keep a part: `m[1]`, `m[2]`.',
        '`m[0]` is the whole piece.',
        '`g` finds all, and `matchAll` walks over them.',
        'In the new text, `$1` stands for the first group.',
      ],
    },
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
