import type { Page } from '@/learn/types'

/* Destructuring, spread and rest: the shared words. The JavaScript is in in/js.ts. */

const arrays: Page = {
  id: 'arrays',
  title: 'Apart, by place',
  summary: 'Square brackets on the left of the = hand out the items.',
  blocks: [
    { t: 'viz', algo: 'pl-js-des-array', caption: 'Try it with a single number.' },
    { t: 'syntax', id: 'places', title: 'Skip, default, rest' },
    {
      t: 'lab',
      id: 'swap',
      title: 'Two in one go',
      ask: {
        q: 'What is printed?',
        options: ['8 8', '8 3', '3 8'],
        miss: ['The right side is read completely before anything is written.', '', 'The names on the left are the other way round.'],
        answer: 1,
        why: 'First [b, a] is made from the old values: [8, 3]. Then a gets 8 and b gets 3.',
      },
    },
    { t: 'breakit', id: 'no-semicolon', title: 'Swap in a program without semicolons', say: 'It should print 2 1.' },
    {
      t: 'make',
      id: 'route',
      title: 'From, to, and over',
      task: 'A line names the stops of a bus. Print the first stop, the last one, and all in between, joined by `, `. If there is none in between, print `direct`.',
      tests: [
        { input: 'Pune Thane Nashik Dhule\n', output: 'Pune\nDhule\nThane, Nashik\n' },
        { input: 'Pune Mumbai\n', output: 'Pune\nMumbai\ndirect\n' },
      ],
      hints: ['`const [from, ...others] = stops` takes the first one off.', '...rest can only stand last. The last item needs another way: `others.pop()`.', 'What is left in others is what lies between.'],
      slips: [
        { id: 'last-too', out: ['Pune\nDhule\nThane, Nashik, Dhule\n', 'Pune\nMumbai\nMumbai\n'], say: 'The last stop is in the middle part as well. Take it off first.' },
        { id: 'second', out: ['Pune\nThane\nNashik, Dhule\n', 'Pune\nMumbai\ndirect\n'], say: 'Thane is only the second stop, not the last one.' },
        { id: 'no-direct', out: ['Pune\nDhule\nThane, Nashik\n', 'Pune\nMumbai\n\n'], say: 'Right for a long route. With two stops, the last line should say direct.' },
      ],
    },
    { t: 'check', ids: ['jsds-ar-skip', 'jsds-ar-default', 'jsds-ar-rest'] },
    {
      t: 'deeper',
      title: 'It works with more than arrays',
      blocks: [
        {
          t: 'md',
          md: `Square brackets on the left take anything you can walk over with \`for…of\`: \`const [c] = "Om"\` gives the first character, \`const [first] = set\` the first item of a set. JavaScript asks for only as many items as there are names, so it even works with an endless generator.

Skipping with empty commas is allowed, but hard to read. With more than one gap, take \`xs[3]\`.

You meet this most often with functions that give back a pair, and in \`for (const [key, value] of map)\`.

A line that begins with \`[\` or \`(\` is glued to the line before when that has no semicolon. That is why this course writes them all.

Read more: [Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 3. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4.`,
        },
      ],
    },
  ],
}

const objects: Page = {
  id: 'objects',
  title: 'Apart, by name',
  summary: 'Curly brackets pick fields, whatever their order.',
  blocks: [
    { t: 'viz', algo: 'pl-js-des-object', caption: 'Then type null for the city. The default stays out.' },
    { t: 'syntax', id: 'names', title: 'Field, new name, default' },
    {
      t: 'lab',
      id: 'without',
      title: 'All but one',
      ask: {
        q: 'What is printed?',
        options: ['{ name: \'Om\', pin: 42 }', '{ name: \'Om\', age: 30 }', '{ pin: 42 }'],
        miss: ['pin has been taken out by name, and nobody took age.', '', 'That is the field taken out. rest has the others.'],
        answer: 1,
        why: 'rest gathers all fields that have not been named. This is the usual way to leave one out.',
      },
    },
    { t: 'breakit', id: 'renamed', title: 'The price of tea', say: 'It should print 20.' },
    { t: 'arrange', id: 'deep', title: 'Two levels down', goal: 'Take the name and the city out of the user, and print Asha Pune.' },
    {
      t: 'make',
      id: 'label',
      title: 'A label for a parcel',
      task: 'Each line is a parcel as JSON. Print `name, city` for each. The city lies inside `address`. No `city` there: print `Pune`. No `address` at all: `Pune`, too.',
      tests: [
        { input: '{"name":"Asha","address":{"city":"Goa"}}\n{"name":"Om","address":{}}\n{"name":"Ila"}\n', output: 'Asha, Goa\nOm, Pune\nIla, Pune\n' },
        { input: '{"address":{"zip":1,"city":"Agra"},"name":"Dev"}\n', output: 'Dev, Agra\n' },
      ],
      hints: ['`const { name, address } = parcel` gives the outer fields.', 'A default can be an empty object: `address = {}`.', 'All in one: `{ name, address: { city = "Pune" } = {} }`.'],
      slips: [
        { id: 'crash', out: [{ stops: 'undefined' }, 'Dev, Agra\n'], say: 'It stops at Ila: there is no address, so nothing can be taken out of it. Give address a default, too.' },
        { id: 'undefined', out: ['Asha, Goa\nOm, undefined\nIla, undefined\n', 'Dev, Agra\n'], say: 'Where there is no city, it says undefined. Write a default after the name city.' },
      ],
    },
    { t: 'check', ids: ['jsds-ob-null', 'jsds-ob-rename', 'jsds-ob-block'] },
    {
      t: 'deeper',
      title: 'Why age: years looks backwards',
      blocks: [
        {
          t: 'md',
          md: `The pattern mirrors an object. In \`{ age: 21 }\` the value stands right of the colon. In the pattern, too, the right side is **where the value goes**: \`{ age: years }\`. And \`{ age }\` is short for \`{ age: age }\`.

Defaults jump in for \`undefined\` only. Data from a server often says \`null\` for "nothing". For that, write \`city ?? "Pune"\` afterwards.

If the names exist already, put brackets around the whole line: \`({ a, b } = pair);\`. Otherwise the \`{\` would begin a block.

One or two levels are pleasant to read. For more, take it apart in two lines.

Read more: [Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring#object_destructuring) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 3. Simpson, *You Don't Know JS Yet: Get Started*.`,
        },
      ],
    },
  ],
}

const spread: Page = {
  id: 'spread',
  title: 'Together with three dots',
  summary: 'Copy, add and replace, without touching the original.',
  blocks: [
    { t: 'viz', algo: 'pl-js-des-spread', caption: 'Then let base come last. My size is gone.' },
    { t: 'syntax', id: 'dots', title: 'A new one from old ones' },
    {
      t: 'lab',
      id: 'one-level',
      title: 'How deep does it copy?',
      ask: {
        q: 'What is printed?',
        options: ['tea 1', 'tea 2', 'cake 2'],
        miss: ['The tags are shared: they lie one level deeper.', '', 'The name lies in the outer object, and b has its own one.'],
        answer: 1,
        why: 'The dots copy one level. name is separate, but both objects point to the same tags.',
      },
    },
    { t: 'breakit', id: 'order', title: 'One year older', say: 'It should print { name: \'Om\', age: 31 }.' },
    {
      t: 'make',
      id: 'cart',
      title: 'A cart that is never changed',
      task: 'Write `add(cart, name)`: a **new** array in which this item has one more in `qty`. If it is not there, it comes at the end with 1. Neither the old array nor the objects in it may change.',
      tests: [
        { input: 'tea\n', output: 'tea 2, milk 1\nbefore: tea 1, milk 1\n' },
        { input: 'rice\n', output: 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n' },
      ],
      hints: ['Is it there? `cart.some((x) => x.name === name)`.', 'New item: `[...cart, { name, qty: 1 }]`.', 'One more: `map`, and for the right one `{ ...item, qty: item.qty + 1 }`.'],
      slips: [
        { id: 'shared', out: ['tea 2, milk 1\nbefore: tea 2, milk 1\n', 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n'], say: 'The old cart says 2 as well. A new array still points to the old objects: copy the item, too.' },
        { id: 'twice', out: ['tea 1, milk 1, tea 1\nbefore: tea 1, milk 1\n', 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n'], say: 'Tea stands there twice. If the item is there already, raise its number.' },
        { id: 'order', out: ['tea 1, milk 1\nbefore: tea 1, milk 1\n', 'tea 1, milk 1, rice 1\nbefore: tea 1, milk 1\n'], say: 'The number of tea has not changed. Is the new qty written before the old one is poured in?' },
      ],
    },
    { t: 'check', ids: ['jsds-sp-last', 'jsds-sp-string', 'jsds-sp-deep'] },
    {
      t: 'deeper',
      title: 'Why not simply change it?',
      blocks: [
        {
          t: 'md',
          md: `React and similar libraries ask "is it the same object as before?" to find out whether something must be drawn again. If you change the old object, the answer is yes, and nothing happens. A new object says: look here.

It also makes "undo" easy, because the old state is still there.

The price: each \`...\` copies all fields or items. Inside a loop over a large list, that adds up. There, change an object that is all your own.

\`{ ...null }\` is \`{}\`, without an error. \`[...null]\` is an error, because null cannot be walked over. So \`{ ...(vip && { gift: true }) }\` adds a field only when vip is true.

Read more: [Spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) on MDN, [Updating objects in state](https://react.dev/learn/updating-objects-in-state) in the React docs. Flanagan, *JavaScript: The Definitive Guide*, chapter 6.`,
        },
      ],
    },
  ],
}

const functions: Page = {
  id: 'functions',
  title: 'In the brackets of a function',
  summary: 'Any number of arguments, or named ones with defaults.',
  blocks: [
    { t: 'viz', algo: 'pl-js-des-rest', caption: 'One array goes out, and another one arrives.' },
    { t: 'syntax', id: 'options', title: 'Arguments with names' },
    {
      t: 'lab',
      id: 'defaults',
      title: 'What did the caller leave out?',
      ask: {
        q: 'What is printed first?',
        options: ['tea small true', 'tea undefined true', 'tea small false'],
        miss: ['', 'size has a default, and the caller did not give it.', 'hot is true unless the caller says otherwise.'],
        answer: 0,
        why: 'Both have a default, so an empty object is enough. The second call names only what is different.',
      },
    },
    { t: 'breakit', id: 'largest', title: 'The largest number', say: 'It should print 9.' },
    { t: 'arrange', id: 'tagged', title: 'First one, then the others', goal: 'Print the title, then how many tags came with it: Holi 3.' },
    {
      t: 'make',
      id: 'line',
      title: 'Draw a line',
      task: 'Write `line(length, { char, ends })`, which gives a line of `char`, with `ends` once on each side. Without them: `-` for char, and nothing for ends. `line(5)` alone must work, too.',
      tests: [
        { input: '5\n', output: '-----\n=====\n|-----|\n+*****+\n' },
        { input: '2\n', output: '--\n==\n|--|\n+**+\n' },
      ],
      hints: ['Defaults stand inside the pattern: `{ char = "-", ends = "" }`.', 'For a call without options, the whole pattern needs one: `= {}`.', '`char.repeat(length)` draws the middle.'],
      slips: [
        { id: 'no-empty', out: [{ stops: 'undefined' }, { stops: 'undefined' }], say: 'line(5) stops with an error: no options came, and there is nothing to take apart. Give the whole pattern = {}.' },
        { id: 'inside', out: ['-----\n=====\n|---|\n+***+\n', '--\n==\n||\n++\n'], say: 'With ends, the middle is too short. length counts only the middle part.' },
      ],
    },
    { t: 'check', ids: ['jsds-fu-dots', 'jsds-fu-last', 'jsds-fu-named'] },
    {
      t: 'deeper',
      title: 'What stood there before: arguments',
      blocks: [
        {
          t: 'md',
          md: `Older code uses \`arguments\`, which every function has except arrow functions. It looks like an array, but has no \`map\` and no \`filter\`. \`...rest\` is a real array, and it stands in the first line, where a reader sees it.

An object as last parameter pays off from about three arguments on, and always for true and false: \`draw(5, true, false)\` says nothing to the reader, \`draw(5, { filled: true })\` does.

Defaults are worked out at **each call**, not once. So \`(list = [])\` gives every call its own new array. In Python the same line shares one list.

Spreading a very long array into a call can fail: each item becomes an argument, and there is a limit. For the largest of a million numbers, use a loop or reduce.

Read more: [Rest parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters) and [Default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 8. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [arrays, objects, spread, functions]
