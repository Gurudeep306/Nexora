import type { Page } from '@/learn/types'

/* Array methods: the shared words. The JavaScript is in in/js.ts. */

const change: Page = {
  id: 'change',
  title: 'Does it change the array?',
  summary: 'Some methods give a new array. Others change the one you have.',
  blocks: [
    {
      t: 'opening',
      title: 'What this track is for',
      points: [
        ['page', 'Why JavaScript was made', 'In May 1995, Brendan Eich built the first version at Netscape in ten days. A few lines of it should bring a web page to life.'],
        ['hand', 'What a page has to do', 'It waits for a click, a key, an answer from far away. It must not stand still while it waits.'],
        ['people', 'Where it runs today', 'In every browser, and with Node on servers and on your own computer, too.'],
        ['bulb', 'What you know already', 'Variables, loops, functions, lists and maps work as on the shared path. Here they get their JavaScript tools.'],
        ['fork', 'What is different here', 'Objects without a class, a word `this` that changes its meaning, and work that finishes later.'],
      ],
      stops: [
        ['Array methods', 'You can change, sort, search and sum a list, and know whether the old one stays.'],
        ['Map, Set and WeakMap', 'You can look things up by any key, and compare two groups.'],
        ['Spread, rest and destructuring', 'You can take values apart and put them together in one line.'],
        ['JSON, dates and regular expressions', 'You can send data, count days and check what somebody typed.'],
        ['Objects', 'You can read, copy and list objects without surprises.'],
        ['this', 'You can say which object a function is working for.'],
        ['Prototypes', 'You know where a method is found when the object does not have it.'],
        ['Classes', 'You can make many objects from one plan and protect what is inside.'],
        ['== and ===', 'You know when JavaScript changes a value by itself, and how to prevent it.'],
        ['The event loop', 'You can say in which order things run, and why a page freezes.'],
        ['Promises, async and await', 'You can write work that takes time, line by line.'],
        ['Modules', 'You can split a program into files that find each other.'],
      ],
    },
    {
      t: 'start',
      title: 'A copy, or the one you have',
      scene: 'A family keeps one shopping list on the fridge. You tear off two lines to shop for them. Now those two are missing for everybody else.',
      before: 'Without knowing which methods change the array, you call one and hope.',
      trouble: 'Another part of the program reads the same array, and suddenly its items are gone or in another order.',
      idea: 'Before you call a method, ask one thing: does it **change this array**, or **give me a new one**?',
      like: [
        ['scissors', 'Tear two lines off the list', '`splice` changes the array'],
        ['copy', 'Copy two lines onto a new sheet', '`slice` gives a new array'],
        ['people', 'Others read the same list', 'two names for one array'],
      ],
      terms: [
        ['Array', 'JavaScript’s list: items in a row, counted from 0.'],
        ['Method', 'A function that belongs to a value. You call it with a dot: `xs.push(4)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-story-fridge', caption: 'One list for the whole family. Then type copy instead of tear.' },
    {
      t: 'reason',
      steps: [
        ['What do I need from the list?', 'Two of its lines, in my hand, so that I can shop for them.'],
        ['Who else reads this list?', 'The whole family. There is one sheet, and everybody looks at that one.'],
        ['What if I tear the two lines off?', 'I have them, and nobody else does. The next person never learns that they were on the list.'],
        ['What if I copy them onto a new sheet?', 'I have my two lines, and the fridge still shows all five. It costs a moment of writing.'],
        ['So which way is right?', 'It depends on one thing: does anybody else read this sheet? If it is only mine, tearing is quicker.'],
        ['What must I know about a method, then?', 'Whether it tears or copies. Every array method is one of the two: it **changes the array**, or it **gives you a new one**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-cut', caption: 'Now type splice, and look at xs.' },
    { t: 'syntax', id: 'pairs', title: 'Two families' },
    {
      t: 'recipe',
      title: 'How to choose the method',
      steps: [
        ['Ask who else uses this array.', 'If somebody does, a change surprises them.'],
        ['If it is only yours, take a method that changes it.', '`push`, `splice` and `sort` make no copy, so there is less work.'],
        ['If others see it, take one that copies.', '`slice`, `toSpliced` and `with` leave the old array as it was.'],
        ['Keep what the method gives back.', 'A copy that nobody keeps is lost, and the old array looks unchanged.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'One array with two names',
      goal: 'Follow the program above: how many arrays are there?',
      lab: 'same',
      rows: [
        { do: 'Make one array. `a` points to it.', now: { a: '[1, 2, 3]' } },
        { do: '`reverse` turns this array round and hands the same one back. So `b` points to it, too.', now: { a: '[3, 2, 1]', b: '[3, 2, 1]' } },
        { do: 'Push 9 through `b`. There is only one array, so `a` sees the 9 as well.', now: { a: '[3, 2, 1, 9]', b: '[3, 2, 1, 9]' } },
        { do: 'Print `a`.', now: { a: '[3, 2, 1, 9]', b: '[3, 2, 1, 9]' }, out: '[ 3, 2, 1, 9 ]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two waiting numbers are called',
          ask: 'Now with `splice` and five numbers: 6, 2, 9, 4, 7. What is left in xs?',
          algo: 'pl-js-arr-cut',
          input: { m: 'splice', xs: '6 2 9 4 7' },
          answer: '6, 4 and 7. The two that were called have left the array.',
        },
        {
          title: 'Monday’s seats, Tuesday’s seats',
          ask: 'Monday’s plan is Ana, Raj, Sam. On Tuesday, Om sits in Sam’s place. Both plans must stay. What do you write?',
          work: [
            '`const tuesday = monday` makes no second plan, only a second name.',
            'So `tuesday[2] = "Om"` would change Monday’s plan, too.',
            '`monday.with(2, "Om")` gives a new array: Ana, Raj, Om.',
            'Monday’s plan still says Ana, Raj, Sam.',
          ],
          answer: '`const tuesday = monday.with(2, "Om")`',
        },
        {
          title: 'More than there is',
          ask: 'Three buses: 5, 6, 7. What does `buses.slice(1, 9)` give?',
          work: [
            'It wants the places 1 to 8.',
            'Only the places 1 and 2 exist.',
            '`slice` takes what is there. It does not complain.',
          ],
          answer: '`[ 6, 7 ]`, and no error. `buses.slice(5)` gives an empty array.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A list on a web page', 'React asks for a new array when a list changes. It treats the old one as read-only.'],
        ['Undo', 'Keep the old array, and going back means showing it again.'],
      ],
      avoid: [
        'You fill a long array of your own in a loop. A copy in every pass copies all items again and again: use `push`.',
      ],
    },
    { t: 'breakit', id: 'shelves', title: 'Tea on the first shelf', say: "It should print [ [ 'tea' ], [], [] ]." },
    {
      t: 'recap',
      mistakes: [
        ['Taking `slice` for `splice`.', 'Nothing is removed from the array.', 'One letter more changes everything: `splice` cuts, `slice` copies.'],
        ['Writing `xs = xs.push(4)`.', '`xs` is a number now.', '`push` gives the new length. Write only `xs.push(4)`.'],
      ],
      points: [
        '`push`, `splice`, `sort` and `reverse` change the array.',
        '`slice`, `toSpliced`, `toSorted`, `with` and `[...xs]` give a new one.',
        '`const b = a` makes no copy.',
        'A copy goes one level deep.',
      ],
    },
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
    {
      t: 'start',
      title: 'Order needs a rule',
      scene: 'House numbers 9, 10 and 1 are filed in a drawer the way words are: letter by letter. Now 10 stands before 9, and the postman walks back and forth.',
      before: 'Without a rule, `sort` turns every item into a text and compares the texts.',
      trouble: '“10” begins with a 1, so it comes before “9”. No error tells you.',
      idea: 'Give `sort` a small function that compares **two items** and says which one goes first.',
      like: [
        ['house', 'Two house numbers held side by side', '`a` and `b`'],
        ['scale', 'Which one is smaller?', '`a - b`'],
        ['ordered', 'The finished row', 'the sorted array'],
      ],
      terms: [
        ['Comparing function', 'Gets two items. Below 0: the first goes first. Above 0: the second. 0: equal.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-story-houses', caption: 'Put 7, 8 and 9 in: then even the letter rule is right.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'The houses in the order in which they stand in the street: 1, 9, 10.'],
        ['How were they filed?', 'Like words: first sign against first sign. “10” begins with 1, and 1 comes before 9.'],
        ['Is that way wrong?', 'Not for words. A dictionary does exactly this. The drawer can’t know that these signs mean numbers.'],
        ['Who does know it?', 'I do. So I have to say how two of them are compared.'],
        ['Do I need a rule for the whole row?', 'No. If I can say for any two which one goes first, the whole row can be put in order.'],
        ['How short can my answer be?', 'One number: below 0 means the first goes first. For numbers, `a - b` says just that. This small rule is a **comparing function**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-sort', caption: 'Compare as number, and the same three end differently.' },
    { t: 'syntax', id: 'rules', title: 'The rule is a function' },
    {
      t: 'recipe',
      title: 'How to write the rule',
      steps: [
        ['Decide what the order depends on.', 'A number, a word or a mark each need their own comparison.'],
        ['For numbers, give back `a - b`.', 'It is below 0 exactly when `a` is the smaller one.'],
        ['For words, give back `a.localeCompare(b)`.', 'It answers with the same three signs, and follows the alphabet.'],
        ['Join a second rule with `||`.', 'It is asked only when the first says 0, which means equal.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two rules at work',
      goal: 'Sort by mark, the highest first. Equal marks go by name.',
      lab: 'two-rules',
      rows: [
        { do: 'Zoya and Ravi: 75 - 90 is below 0, so Zoya goes before Ravi.' },
        { do: 'Ravi and Asha: 90 - 75 is above 0, so Asha goes before Ravi.' },
        { do: 'Zoya and Asha: 90 - 90 is 0. The second rule is asked, and “Asha” comes before “Zoya”.' },
        { do: 'Print the names in the new order.', out: 'Asha\nZoya\nRavi' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three prices, no rule',
          ask: 'The prices are 25, 3 and 100. In which order does `sort()` put them?',
          algo: 'pl-js-arr-sort',
          input: { by: 'text', xs: '25 3 100' },
          answer: '100, 25, 3: just the wrong way round. As texts, 1 comes before 2, and 2 before 3.',
        },
        {
          title: 'A class list',
          ask: 'The names are raj, Zoya and Asha. What do `sort()` and `localeCompare` make of them?',
          work: [
            'Without a rule, all capital letters come before all small ones: Asha, Zoya, raj.',
            '`localeCompare` looks at the letters first, as a person would.',
            'Then a comes before r, and r before z.',
          ],
          answer: '`sort()` gives Asha, Zoya, raj. With `localeCompare` it is Asha, raj, Zoya.',
        },
        {
          title: 'Two films of the same length',
          ask: 'The film Sea lasts 120 minutes, Fog 95 and Ice 120. Sort them by length. Which comes second?',
          work: [
            '95 is the smallest, so Fog goes first.',
            'Sea and Ice: 120 - 120 is 0, so the rule calls them equal.',
            'Equal items keep the order they had, and Sea stood before Ice.',
          ],
          answer: 'Sea. The order is Fog, Sea, Ice.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Tables you can sort', 'A click on a heading sorts the same rows by another rule.'],
        ['Rankings', 'The highest score first; equal scores by name.'],
      ],
      avoid: [
        'You want only the largest number. One walk through the array is enough; `sort` compares far more.',
        'The old order still matters. Use `toSorted`, which leaves it alone.',
      ],
    },
    { t: 'breakit', id: 'truth', title: 'Three numbers', say: 'It should print [ 1, 2, 3 ].' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `sort()` on numbers without a rule.', '1, 10, 9.', 'Always give numbers `(a, b) => a - b`.'],
        ['Writing `b - a` by accident.', 'Everything stands the wrong way round.', '`a - b` is upwards, `b - a` is downwards.'],
      ],
      points: [
        'Without a rule, items are compared as texts.',
        'The rule gives a number: below 0, 0 or above 0.',
        '`||` adds a second rule for equal items.',
        '`sort` changes the array; `toSorted` gives a new one.',
      ],
    },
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
    {
      t: 'start',
      title: 'One question to every item',
      scene: 'Forty guests are coming to dinner. Is anybody allergic to nuts? You go down the list and stop at the first yes. The cook knows enough.',
      before: 'Without these methods you write a loop, a variable for the answer and a `break`, every time.',
      trouble: 'Forget the `break` and it goes on too long. Set the variable in the wrong place and the answer is wrong.',
      idea: 'Say only the **question**. The method walks through the items and **stops as soon as the answer is sure**.',
      like: [
        ['question', 'Is anybody allergic?', '`some`'],
        ['checklist', 'Has everybody paid?', '`every`'],
        ['search', 'Who is the first without a seat?', '`find`'],
      ],
      terms: [
        ['Test function', 'A small function that gets one item and answers true or false.'],
        ['undefined', 'JavaScript’s word for “there is no value here”.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-story-guests', caption: 'One question for each guest. Put the allergy at 0: nobody has one.' },
    {
      t: 'reason',
      steps: [
        ['What does the cook want to know?', 'Only yes or no. Not who it is, and not how many.'],
        ['What do I ask each guest?', 'The same question every time: are you allergic to nuts?'],
        ['Must I ask all forty?', 'No. After the first yes, no other answer can change the result.'],
        ['When am I sure of a no?', 'Only after the last guest. Anyone I have not asked could be the one.'],
        ['What if I ask whether everybody has paid?', 'Then it is turned round. The first no settles it, and a yes is sure only at the end.'],
        ['What is left for me to write?', 'Only the question. Walking and stopping are the same each time, so a method does them: **`some`**, **`every`** or **`find`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-ask', caption: 'Try every, then find. When does each one stop?' },
    { t: 'syntax', id: 'search', title: 'What do you want to know?' },
    {
      t: 'recipe',
      title: 'How to pick the right one',
      steps: [
        ['Say what you want back.', 'Yes or no, the item, its place, or all that fit: each has its own method.'],
        ['For yes or no, take `some` or `every`.', '`some` stops at the first yes, `every` at the first no.'],
        ['For the item, take `find`; for its place, `findIndex`.', 'Both stop at the first one that fits.'],
        ['Think of “nobody”.', '`find` then gives `undefined` and `findIndex` gives -1. Your next line must be ready for it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'An array with nobody in it',
      goal: 'Ask both questions of an empty array.',
      lab: 'empty',
      rows: [
        { do: 'The array has no items, so no question will be asked.', now: { xs: '[]' } },
        { do: '`every` looks for a no. There is none, so its answer is true.', now: { xs: '[]' } },
        { do: '`some` looks for a yes. There is none, so its answer is false.', now: { xs: '[]' } },
        { do: 'Print both.', now: { xs: '[]' }, out: 'true false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The first bus with a seat',
          ask: 'Four buses have 0, 0, 3 and 12 free seats. What do `find` and `findIndex` give for “more than 0”?',
          work: [
            '0: no. The next 0: no.',
            '3: yes. Both stop here.',
            'The bus with 12 seats is never asked.',
          ],
          answer: '`find` gives 3, the seats. `findIndex` gives 2, the place.',
        },
        {
          title: 'Did everybody pass?',
          ask: 'The marks are 6, 9, 5 and 8. Does `every` stop early when it asks for “above 4”?',
          algo: 'pl-js-arr-ask',
          input: { m: 'every', xs: '6 9 5 8', k: '4' },
          answer: 'No. No mark says no, so all four are asked. The answer is `true`.',
        },
        {
          title: 'A zero that was found',
          ask: 'The stock is 5, 0, 8. You write `const gone = stock.find((n) => n < 1)`, then `if (gone)`. What goes wrong?',
          work: [
            '5: no. 0: yes, so `find` gives 0.',
            '`if (0)` counts as no, although something was found.',
            'The sign for “not found” is `undefined`, not 0.',
          ],
          answer: 'The sold-out item is missed. Ask `gone !== undefined`, or use `some`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Checking a form', '`every` asks if all fields are filled; `find` gives the first empty one.'],
        ['Looking up a record', '`find` gives the student with this number.'],
      ],
      avoid: [
        'You need all that fit, not the first: that is `filter`.',
        'You look up by key thousands of times. A `Map` finds it without walking.',
      ],
    },
    { t: 'breakit', id: 'each', title: 'The first one above 4', say: 'It should print 7.' },
    {
      t: 'recap',
      mistakes: [
        ['Using the result of `find` at once.', 'A TypeError, when nobody fits.', 'Check for `undefined` first, or write `?.`'],
        ['Writing `if (xs.findIndex(f))`.', 'Place 0 counts as no, and -1 as yes.', 'Compare: `!== -1`. Or ask with `some`.'],
      ],
      points: [
        '`some`: at least one. `every`: no exception.',
        '`find`: the item or `undefined`. `findIndex`: the place or -1.',
        'All four stop as soon as they can.',
        'For an empty array, `every` is true and `some` is false.',
      ],
    },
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
    {
      t: 'start',
      title: 'Many in, one out',
      scene: 'A shopkeeper adds up a long bill. One number is kept in mind; each line changes it. After the last line, that number is the answer.',
      before: 'Without `reduce` you declare a variable, walk through the array and change the variable in each pass.',
      trouble: 'For a sum that is fine. In the middle of a chain such as `filter` and `map`, a loop breaks the chain.',
      idea: 'Say how **one more item** changes the result so far, and what you **start** with. `reduce` does the walking.',
      like: [
        ['bulb', 'The number kept in mind', '`sum`'],
        ['receipt', 'The next line of the bill', '`x`'],
        ['flag', 'Nothing added up yet', 'the start value `0`'],
      ],
      terms: [
        ['Start value', 'What the result is before the first item: 0 for a sum, `{}` for counting.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-story-bill', caption: 'Only one number is kept in mind, however long the bill is.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'Many lines on a bill, and one number at the end.'],
        ['Must I keep all the lines in mind?', 'No. After each line, one number says everything I need about the lines so far.'],
        ['What happens at each line?', 'The old number and the new line go in, and a new number comes out. It is the same small step every time.'],
        ['What do I have in mind before the first line?', '0, because nothing is added up yet. For a bill with no lines, 0 is right as well.'],
        ['Must it be a number?', 'No. To know how much each customer spent, I would carry a small table from line to line.'],
        ['What do I have to say, then?', 'The small step, and what to begin with. Carrying one result from item to item is what **`reduce`** does.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-arr-reduce', caption: 'sum is an object here. Each turn gets it and hands it on.' },
    { t: 'syntax', id: 'groups', title: 'Bring together, or flatten' },
    {
      t: 'recipe',
      title: 'How to build a reduce',
      steps: [
        ['Decide what the result is: a number, an object, a Map?', 'It is the same kind of thing at every turn.'],
        ['Write the start value, right for an empty array.', 'With no items, `reduce` gives back exactly this value.'],
        ['Write the function: result so far and one item go in.', 'It works for the first item and for the last.'],
        ['Give the new result back.', 'The next turn gets what you return. Without a return it gets `undefined`.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Pieces of pieces',
      goal: 'Cut two lines into words, once with `map` and once with `flatMap`.',
      lab: 'flat',
      rows: [
        { do: 'Two lines, and `cut` makes an array of words from one line.' },
        { do: '`map` keeps one result for each line: two arrays in an array.', now: { a: "[['a', 'b'], ['tea']]" } },
        { do: '`flatMap` opens each result and puts the words in one row.', now: { b: "['a', 'b', 'tea']" } },
        { do: '`a` has two items.', out: '2' },
        { do: '`b` has three.', out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The wettest day',
          ask: 'It rained 12, 30 and 7 mm. Find the largest number with `reduce`. What is carried along?',
          work: [
            'Carry the largest so far. Begin with 0: rain is never less.',
            '12 is more than 0, so carry 12.',
            '30 is more than 12, so carry 30.',
            '7 is less than 30. Carry 30 on.',
          ],
          answer: '30. The step is `(most, mm) => Math.max(most, mm)`.',
        },
        {
          title: 'Two customers',
          ask: 'The sales are ana 20, raj 5, ana 10, raj 30. What is in the object at the end?',
          algo: 'pl-js-arr-reduce',
          input: { s: 'ana 20 raj 5 ana 10 raj 30' },
          answer: '`{ ana: 30, raj: 35 }`. Each turn changes one name and hands the object on.',
        },
        {
          title: 'A box in a box',
          ask: 'How many items has `[[1, 2], [3, [4]]].flat()`?',
          work: [
            '`flat` opens the outer boxes: 1 and 2 come out of the first.',
            '3 and `[4]` come out of the second.',
            '`[4]` was one level deeper, so it stays shut.',
          ],
          answer: 'Four: 1, 2, 3 and `[4]`. `flat(2)` opens that one, too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Totals', 'The sum of a cart, or the longest name of a list.'],
        ['Groups', '`Object.groupBy` sorts orders by town in one line.'],
      ],
      avoid: [
        'The function in `reduce` needs several lines and an `if`. A plain `for…of` loop is easier to read.',
      ],
    },
    { t: 'breakit', id: 'no-start', title: 'The whole bill', say: 'It should print 70.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `return` when the function has braces.', 'The result is `undefined` or `NaN`.', 'Write `return`, or leave the braces out.'],
        ['Calling `reduce` on an empty array without a start value.', 'TypeError: Reduce of empty array with no initial value.', 'Always give a start value.'],
      ],
      points: [
        '`reduce` carries one result from item to item.',
        'The start value is the answer for an empty array.',
        '`Object.groupBy` makes groups, `flat` takes out one level.',
        '`flatMap` is `map`, then `flat`.',
      ],
    },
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
