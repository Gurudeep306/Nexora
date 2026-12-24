import type { Page } from '@/learn/types'

/* Objects: the shared words. The JavaScript is in in/js.ts. */

const paths: Page = {
  id: 'paths',
  title: 'Fields, and paths to them',
  summary: 'Reading a field that may not be there, or whose name is in a variable.',
  blocks: [
    { t: 'viz', algo: 'pl-js-obj-path', caption: 'Then type null: not even a user.' },
    { t: 'syntax', id: 'reach', title: 'Ways to reach a field' },
    {
      t: 'lab',
      id: 'dot-or-bracket',
      title: 'Dot or bracket?',
      ask: {
        q: 'What is printed?',
        options: ['Om Om', 'k7 Om', 'k7 k7'],
        miss: ['After a dot stands the name itself. There is a field called key.', '', 'In brackets, the variable is looked up first. It holds "name".'],
        answer: 1,
        why: 'user.key is the field key. user[key] is the field whose name stands in the variable key.',
      },
    },
    { t: 'breakit', id: 'count', title: 'Count the words', say: 'It should print { tea: 2, milk: 1 }.' },
    {
      t: 'make',
      id: 'get',
      title: 'Follow a path',
      task: 'The first line is an object as JSON. Each other line is a path, such as `home.city`. Print the value at its end, or `-` if the path leads nowhere.',
      tests: [
        { input: '{"name":"Asha","home":{"city":"Goa","floor":0}}\nhome.city\nhome.floor\nwork.city\nname\n', output: 'Goa\n0\n-\nAsha\n' },
        { input: '{"a":{"b":{"c":true}}}\na.b.c\na.x.c\n', output: 'true\n-\n' },
      ],
      hints: ['`path.split(".")` gives the steps.', 'Begin with the object, and go one step in each round: `now = now?.[step]`.', '`now ?? "-"` at the end.'],
      slips: [
        { id: 'crash', out: [{ stops: 'TypeError' }, { stops: 'TypeError' }], say: 'A path may end early. Then nothing is there to be asked for the next step. Which sign stops quietly?' },
        { id: 'floor', out: ['Goa\n-\n-\nAsha\n', 'true\n-\n'], say: 'The floor is 0, and that is a real value. || throws it away.' },
        { id: 'in-one', out: ['-\n-\n-\nAsha\n', '-\n-\n'], say: 'There is no field with the name "home.city". Go step by step.' },
      ],
    },
    { t: 'check', ids: ['jsob-pa-computed', 'jsob-pa-stops', 'jsob-pa-in'] },
    {
      t: 'deeper',
      title: 'undefined, or not there?',
      blocks: [
        {
          t: 'md',
          md: `A field that is missing and a field that holds \`undefined\` look the same when read. \`Object.hasOwn(o, "x")\` tells them apart. \`"x" in o\` does so, too, but says yes for inherited ones: \`"toString" in {}\` is true.

\`?.\` works for calls as well: \`onDone?.()\` calls it only if it is there. Use it where something may really be missing. If a user must have a home, let it fail: the error shows you where the data is wrong.

Names of fields are always texts (or symbols). \`o[1]\` and \`o["1"]\` are the same field.

Read more: [Optional chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 6. Simpson, *You Don't Know JS Yet: Objects & Classes*.`,
        },
      ],
    },
  ],
}

const copies: Page = {
  id: 'copies',
  title: 'The same one, or one like it',
  summary: 'What = copies, what the dots copy, and what === asks.',
  blocks: [
    { t: 'viz', algo: 'pl-js-obj-copies', caption: 'Then try a, and structuredClone(a).' },
    { t: 'syntax', id: 'ways', title: 'Copy and compare' },
    {
      t: 'lab',
      id: 'equal',
      title: 'Are they equal?',
      ask: {
        q: 'What is printed?',
        options: ['true true', 'false true', 'false false'],
        miss: ['a and b look alike, but they are two objects.', '', 'c and a are two names for one object.'],
        answer: 1,
        why: '=== asks whether both arrows lead to the same object. What is inside does not matter.',
      },
    },
    { t: 'breakit', id: 'includes', title: 'Is it in the cart?', say: 'It should print true.' },
    {
      t: 'make',
      id: 'alike',
      title: 'Same contents?',
      task: 'Each line is a list of two values as JSON. Print `same` if they have the same contents, at every level, otherwise `different`. The order of the fields does not matter.',
      tests: [
        { input: '[{"a":1,"b":{"c":2}},{"b":{"c":2},"a":1}]\n[{"a":1},{"a":1,"b":2}]\n[{"a":{"c":1}},{"a":{"c":2}}]\n[{"x":5},{"x":5}]\n', output: 'same\ndifferent\ndifferent\nsame\n' },
        { input: '[{"a":[1,2]},{"a":[1,2]}]\n[{"a":{}},{"a":null}]\n', output: 'same\ndifferent\n' },
      ],
      hints: ['First the easy case: if `a === b`, they are the same.', 'If one of them is no object, or is null, they differ.', 'Same number of keys, and for every key the two values are alike: call the function again.'],
      slips: [
        { id: 'arrows', out: ['different\ndifferent\ndifferent\ndifferent\n', 'different\ndifferent\n'], say: '=== says "different" for any two objects. Look at the fields.' },
        { id: 'text', out: ['different\ndifferent\ndifferent\nsame\n', 'same\ndifferent\n'], say: 'As texts, the first two differ, only because their fields stand in another order.' },
        { id: 'more', out: ['same\nsame\ndifferent\nsame\n', 'same\ndifferent\n'], say: 'In line 2, the second object has a field more. Compare the number of keys as well.' },
        { id: 'null', out: ['same\ndifferent\ndifferent\nsame\n', { stops: 'TypeError' }], say: 'typeof null is "object", but it has no keys to list. Ask for null first.' },
      ],
    },
    { t: 'check', ids: ['jsob-co-const', 'jsob-co-clone', 'jsob-co-param'] },
    {
      t: 'deeper',
      title: 'What structuredClone cannot copy',
      blocks: [
        {
          t: 'md',
          md: `\`structuredClone\` copies dates, Maps, Sets and even objects that contain themselves. Functions it refuses with a *DataCloneError*, and an object made from a class comes back as a plain object, without its methods.

Most of the time you do not need a deep copy at all. Copy only the levels on the way to what you change: \`{ ...user, home: { ...user.home, city: "Goa" } }\`.

There is no built-in "same contents?". Tests use \`assert.deepStrictEqual\` from Node, or a library.

A parameter is one more name for the same object, just like \`=\`. So a function that writes into its parameter changes the caller's object.

Read more: [structuredClone](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 6. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/04_data.html), chapter 4, with the exercise "Deep comparison".`,
        },
      ],
    },
  ],
}

const methods: Page = {
  id: 'methods',
  title: 'Fields that do something',
  summary: 'Methods are called. Getters are read, and run all the same.',
  blocks: [
    { t: 'viz', algo: 'pl-js-obj-get', caption: 'Any width: fixed stays 8.' },
    { t: 'syntax', id: 'inside', title: 'Functions inside an object' },
    {
      t: 'lab',
      id: 'write-to-get',
      title: 'Writing to a getter',
      ask: {
        q: 'What is printed?',
        options: ['100', '4', 'An error'],
        miss: ['There is no place where a 100 could be kept.', '', 'Only in strict mode. Here the write is ignored.'],
        answer: 1,
        why: 'd has a get but no set. The write does nothing, and reading works it out again.',
      },
    },
    { t: 'breakit', id: 'no-call', title: 'The sum of the cart', say: 'It should print 50.' },
    { t: 'arrange', id: 'warm', title: 'Always up to date', goal: 'A room with its warmth in °C and a getter f for °F. It prints 212.' },
    {
      t: 'make',
      id: 'timer',
      title: 'A timer with two faces',
      task: 'The object `timer` keeps only `seconds`. Give it a `get text()` that says `1:05` for 65 seconds, and a `set text(value)` that takes such a text. The rest of the program is there.',
      tests: [
        { input: '+ 65\n+ 5\n= 2:30\n+ 40\n', output: '1:05\n1:10\n2:30\n3:10\n' },
        { input: '= 0:59\n+ 1\n', output: '0:59\n1:00\n' },
      ],
      hints: ['Minutes: `Math.floor(this.seconds / 60)`. The rest: `% 60`.', '`String(s).padStart(2, "0")` makes 5 into 05.', 'In set: `value.split(":").map(Number)` gives two numbers.'],
      slips: [
        { id: 'one-digit', out: ['1:5\n1:10\n2:30\n3:10\n', '0:59\n1:0\n'], say: '5 seconds are written 05. Fill up to two places.' },
        { id: 'glued', out: ['1:05\n1:10\n200:30\n20050:40\n', '0:59\n9:51\n'], say: 'After = the time is far off. The parts of the text are still texts, and + glues them.' },
        { id: 'only-get', out: ['1:05\n1:10\n1:10\n1:50\n', '0:00\n0:01\n'], say: 'The = lines do nothing: without a set, writing is ignored.' },
      ],
    },
    { t: 'check', ids: ['jsob-me-brackets', 'jsob-me-when', 'jsob-me-short'] },
    {
      t: 'deeper',
      title: 'When a getter is a good idea',
      blocks: [
        {
          t: 'md',
          md: `A getter fits when something can be worked out from the other fields: the area of a box, the full name. It cannot go out of date, because it is stored nowhere.

Whoever reads \`box.area\` expects it to be quick, and to change nothing. If it takes long, or asks a server, make it a method, so that the round brackets give a warning.

A setter is a good place to check a value before it is stored. Be careful with the names: a \`set age(v)\` that writes \`this.age = v\` calls itself, over and over. Store it under another name.

\`this\` in these functions is the object before the dot. The next chapter is all about it.

Read more: [getter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get) and [setter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 6. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

const listed: Page = {
  id: 'listed',
  title: 'All fields, one by one',
  summary: 'Object to list, list to object, and an object that is locked.',
  blocks: [
    { t: 'viz', algo: 'pl-js-obj-order', caption: 'Then write one key twice.' },
    { t: 'syntax', id: 'lists', title: 'From object to list and back' },
    {
      t: 'lab',
      id: 'frozen',
      title: 'How deep is the ice?',
      ask: {
        q: 'What is printed?',
        options: ['1 1', '1 5', '5 5'],
        miss: ['The box is another object. Nobody has frozen it.', '', 'n lies in the frozen object, so the 5 is not written.'],
        answer: 1,
        why: 'freeze locks the fields of one object. The field box cannot be replaced, but what it points to can change.',
      },
    },
    { t: 'breakit', id: 'walk', title: 'Add up the prices', say: 'It should print 50.' },
    { t: 'arrange', id: 'raise', title: 'Every price, two more', goal: 'A new object with all prices 2 higher: { tea: 12, cake: 42 }.' },
    {
      t: 'make',
      id: 'cheap',
      title: 'What can I afford?',
      task: 'The first line holds prices as JSON, the second your money. Print, as JSON, an object with only the things that cost **at most** that much. Then print the name of the cheapest.',
      tests: [
        { input: '{"rice":30,"tea":20,"cake":45}\n30\n', output: '{"rice":30,"tea":20}\ntea\n' },
        { input: '{"pen":5,"book":90}\n80\n', output: '{"pen":5}\npen\n' },
      ],
      hints: ['`Object.entries(prices)` gives pairs `[name, price]`, and pairs can be filtered.', '`Object.fromEntries(pairs)` makes an object again.', 'For the cheapest: `toSorted((a, b) => a[1] - b[1])`, then the first pair.'],
      slips: [
        { id: 'pairs', out: ['[["rice",30],["tea",20]]\ntea\n', '[["pen",5]]\npen\n'], say: 'The right things, but still as pairs. Make an object out of them.' },
        { id: 'less', out: ['{"tea":20}\ntea\n', '{"pen":5}\npen\n'], say: 'Rice costs 30, and you have 30. At most means it counts, too.' },
        { id: 'first', out: ['{"rice":30,"tea":20}\nrice\n', '{"pen":5}\npen\n'], say: 'Rice only stands first. Tea is cheaper.' },
      ],
    },
    { t: 'check', ids: ['jsob-li-size', 'jsob-li-const', 'jsob-li-match'] },
    {
      t: 'deeper',
      title: 'Object, array or Map?',
      blocks: [
        {
          t: 'md',
          md: `Take an **object** when you know the names of the fields while writing: a user, a price tag. Take a **Map** when keys come and go: words of a text, ids. It keeps the order you wrote, knows its size, and takes any key.

\`for (const key in o)\` also lists inherited fields. \`Object.keys\` and its sisters give only the object's own ones, and are the safer choice.

In strict mode, and so in every module and class, writing to a frozen object is an error: *Cannot assign to read only property 'n' of object*. That helps: you see at once who tried.

\`const\` locks the **name**, \`Object.freeze\` locks the **object**. They have nothing to do with each other.

Read more: [Object.entries](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries) and [Object.freeze](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 6. Simpson, *You Don't Know JS Yet: Objects & Classes*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [paths, copies, methods, listed]
