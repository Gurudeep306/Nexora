import type { Page } from '@/learn/types'

/* Objects: the shared words. The JavaScript is in in/js.ts. */

const paths: Page = {
  id: 'paths',
  title: 'Fields, and paths to them',
  summary: 'Reading a field that may not be there, or whose name is in a variable.',
  blocks: [
    {
      t: 'start',
      title: 'An address without a floor',
      scene: 'A courier reads an address: town, street, house, floor. Some houses have no floor. A good courier notes “no floor” and goes on. A bad one gives up.',
      before: 'Without `?.`, you check each step yourself: `user && user.home && user.home.city`.',
      trouble: 'It gets long, and one forgotten check stops the whole program.',
      idea: 'Walk along the path field by field. Put **`?.`** where something may be missing: the answer is then `undefined`, not an error.',
      like: [
        ['route', 'Town, then street, then house', '`user.home.city`'],
        ['question', 'Is there a floor at all?', '`?.`'],
        ['note', 'The word to look up is on a note', '`user[key]`'],
      ],
      terms: [
        ['Object', 'Fields with names, kept together: `{ name: "Om", age: 30 }`.'],
        ['undefined', 'What you get when a field is not there.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-story-courier', caption: 'One line of the address is missing. Then let the street be missing.' },
    {
      t: 'reason',
      steps: [
        ['What does the courier do with an address?', 'Reads it from the large to the small: town, street, house, floor. Each line only makes sense inside the one before.'],
        ['What if the floor is missing?', 'Then there is no floor to read. The house is still there, so that is no reason to panic.'],
        ['What if the street is missing?', 'Then I need not ask for a house in it. A house in a street that isn’t there makes no sense.'],
        ['So what must be checked, and where?', 'At each step, before going on: is there anything here at all?'],
        ['Must I write that check by hand every time?', 'It would be the same words again and again. A short sign between two steps would do.'],
        ['What is that sign?', '**`?.`** means: go on if there is something, otherwise stop here with `undefined`. After it, `??` can name a reserve.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-path', caption: 'Then type null: not even a user.' },
    { t: 'syntax', id: 'reach', title: 'Ways to reach a field' },
    {
      t: 'recipe',
      title: 'How to read a field safely',
      steps: [
        ['If you know the name, write a dot: `user.name`.', 'It is the shortest, and the easiest to read.'],
        ['If the name is in a variable, write square brackets: `user[key]`.', 'After a dot, `key` itself would be the name.'],
        ['Where a step may be missing, write `?.`.', 'It stops there quietly. Without it, asking `undefined` for a field is an error.'],
        ['Add a reserve at the end: `?? "Pune"`.', 'So the rest of the program always has a value.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Dot or brackets?',
      goal: 'Both lines use the word key. Do they mean the same?',
      lab: 'dot-or-bracket',
      rows: [
        { do: 'The object has two fields. One of them is really called key.', now: { user: "name: 'Om', key: 'k7'" } },
        { do: 'The variable `key` holds the word name.', now: { user: "name: 'Om', key: 'k7'", key: 'name' } },
        { do: '`user.key` reads the field called key.', now: { key: 'name' }, out: 'k7' },
        { do: '`user[key]` first looks into the variable. So it reads the field name.', now: { key: 'name' }, out: 'Om' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A user without a home',
          ask: 'Now the user is `{}`. Where does the path stop, and what is printed?',
          algo: 'pl-js-obj-path',
          input: { u: '{}' },
          answer: 'It stops at `home`, and nobody asks for a city. The reserve is printed: none.',
        },
        {
          title: 'A name with a space',
          ask: 'A table gives you the object `{ "first name": "Ila" }`. How do you read the name?',
          work: [
            'After a dot, a name ends at the space. `row.first name` is a SyntaxError.',
            'In square brackets stands a text, and a text may have a space.',
          ],
          answer: '`row["first name"]`',
        },
        {
          title: 'The ground floor',
          ask: 'The floor is 0. What do `home.floor || "none"` and `home.floor ?? "none"` give?',
          work: [
            'The field is there, and its value is 0.',
            '`||` treats 0 like a no, and takes the reserve.',
            '`??` asks only whether there is a value.',
          ],
          answer: '“none” and 0. The courier needs the 0, so take `??`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Data from a server', 'A field may be missing for some users: `answer?.user?.city`.'],
        ['Counting by word', '`count[word]` uses the word itself as the name of a field.'],
      ],
      avoid: [
        'The field must be there. Without `?.` you see the error at once, in the right place.',
      ],
    },
    { t: 'breakit', id: 'count', title: 'Count the words', say: 'It should print { tea: 2, milk: 1 }.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `user.home.city` when there is no home.', 'TypeError: Cannot read properties of undefined.', '`user.home?.city`: the sign stands behind the part that may be missing.'],
        ['Mistyping a field: `user.nmae`.', 'No error, only `undefined`.', 'If a value is missing for no reason, check the spelling.'],
      ],
      points: [
        'Dot: the name is written there. Brackets: the name is looked up.',
        'A field that is not there gives `undefined`.',
        '`?.` stops as soon as something is missing.',
        '`Object.hasOwn(o, "age")` asks if a field exists.',
      ],
    },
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
    {
      t: 'start',
      title: 'A second key, or a second flat',
      scene: 'You give a friend a key to your flat. The friend paints the wall red. In your flat, the wall is red now. There is only one flat.',
      before: 'Without this idea, `const b = a` looks like a copy.',
      trouble: 'You change b, and a has changed as well. The mistake shows up much later, somewhere else.',
      idea: 'A variable holds only the **way to** an object. `=` copies the way. For a second object, you must **ask for a copy**.',
      like: [
        ['key', 'A second key', '`const b = a`'],
        ['house', 'A second flat, the same inside', '`{ ...a }`'],
        ['question', 'Is it the same flat?', '`a === b`'],
      ],
      terms: [
        ['Reference', 'The way to an object. Variables hold this, not the object itself.'],
        ['Identical', '`===` asks whether two ways lead to the same object.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-story-flat', caption: 'A second key, and one red wall for both. Then type flat.' },
    {
      t: 'reason',
      steps: [
        ['What does my friend get from me?', 'A key. With it, the friend comes into my flat, the very same one.'],
        ['Who sees the red wall?', 'Everybody who has a key, because the wall exists only once.'],
        ['How could the friend paint without changing mine?', 'Only in another flat. Somebody must build one that looks like mine.'],
        ['What does `=` do, then: a key, or a flat?', 'A key. The variable holds the way to the object, and `=` copies this way. Nothing is built.'],
        ['How do I ask for a second flat?', 'By making a new object and pouring the fields in: `{ ...a }`. If there are flats inside the flat, I need `structuredClone`.'],
        ['How can I tell which of the two I have?', 'Ask `a === b`. It is true only when both hold the same **reference**, the way to one and the same object.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-copies', caption: 'Then try a, and structuredClone(a).' },
    { t: 'syntax', id: 'ways', title: 'Copy and compare' },
    {
      t: 'recipe',
      title: 'How to copy, and how to compare',
      steps: [
        ['Ask if you need a copy at all.', 'If you only read, a second name is enough.'],
        ['Only fields of the first level change? Take `{ ...a }`.', 'It is quick, and deeper objects are shared.'],
        ['Something deeper changes? Take `structuredClone(a)`.', 'It copies every level.'],
        ['To compare, compare what matters: `a.id === b.id`.', '`===` on two objects says nothing about what is in them.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three names, how many objects?',
      goal: 'Compare a with b, and a with c.',
      lab: 'equal',
      rows: [
        { do: 'The first `{ }` makes an object.', now: { a: 'object 1' } },
        { do: 'The second `{ }` makes another one, with the same contents.', now: { a: 'object 1', b: 'object 2' } },
        { do: '`c = a` makes no object. It is a second way to the first.', now: { a: 'object 1', b: 'object 2', c: 'object 1' } },
        { do: 'Compare a and b: two objects.', now: { a: 'object 1', b: 'object 2', c: 'object 1' }, out: 'false' },
        { do: 'Compare a and c: the same one.', now: { a: 'object 1', b: 'object 2', c: 'object 1' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Only a second name',
          ask: 'Now `const b = a`, then `b.n = 2` and `b.box.k = 2`. What does `a` show?',
          algo: 'pl-js-obj-copies',
          input: { how: 'a' },
          answer: '2 and 2. There was only one object all the time.',
        },
        {
          title: 'The team for next week',
          ask: '`team` is Om and Ila. You write `const next = team` and `next.push("Raj")`. How many play this week?',
          work: [
            '`next` is a second name for the same array.',
            'The push puts Raj into this one array.',
            'So `team` has three as well.',
          ],
          answer: 'Three. With `const next = [...team]`, it would still be two.',
        },
        {
          title: 'Two empty boxes, two words',
          ask: 'What do `[] === []` and `"tea" === "tea"` give?',
          work: [
            'Each `[]` in the code makes a new array. They are two objects.',
            'Texts are no objects. They are compared letter by letter.',
          ],
          answer: 'false and true. Only objects are compared by which one they are.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'Old states stay as they were, so you can go back to them.'],
        ['Has it changed?', 'React compares old and new with a check like `===`. A new object says: something is different.'],
      ],
      avoid: [
        'The object holds functions. `structuredClone` refuses them with an error.',
      ],
    },
    { t: 'breakit', id: 'includes', title: 'Is it in the cart?', say: 'It should print true.' },
    {
      t: 'recap',
      mistakes: [
        ['Comparing with `{}`: `if (a === {})`.', 'Never true: `{}` in the code is always a new object.', 'Ask for the fields: `Object.keys(a).length === 0`.'],
        ['Thinking `const` protects an object.', 'Its fields can still change.', '`const` only fixes the name. `Object.freeze` locks the fields.'],
      ],
      points: [
        '`b = a`: one object, two names.',
        '`{ ...a }`: a new object, one level deep.',
        '`structuredClone(a)`: all levels.',
        '`===` asks: is it the very same object?',
      ],
    },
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
    {
      t: 'start',
      title: 'Do not write down your age',
      scene: 'A form asks for your birth date and your age. Next year the age is wrong, and the date is still right. One of them should not be stored.',
      before: 'Without methods, data and the functions for it stand apart, and a total is stored as one more field.',
      trouble: 'Somebody changes the items and forgets the total. Now the object contradicts itself.',
      idea: 'Put the function **into the object**. A **getter** works the value out each time, but reads like a field.',
      like: [
        ['calendar', 'The birth date, written down', 'a field'],
        ['calculator', 'The age, worked out when asked', '`get age()`'],
        ['hammer', 'Something the object does', 'a method: `add(x)`'],
      ],
      terms: [
        ['Method', 'A function in an object, called with round brackets.'],
        ['Getter', 'A function that runs when you read a field.'],
        ['Setter', 'A function that runs when you write to a field.'],
        ['this', 'In a method: the object before the dot.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-story-age', caption: 'Written down once, it is wrong a year later. Let more years pass.' },
    {
      t: 'reason',
      steps: [
        ['What is on the form?', 'A birth date and an age. The two say almost the same.'],
        ['Which of them changes by itself?', 'The age, every year. The birth date never does.'],
        ['What happens if I write both down?', 'One day they disagree, and nobody knows which one is right.'],
        ['Could I leave the age out?', 'Yes, because it can be worked out from the date and today. Nothing is lost.'],
        ['But who works it out?', 'Whoever asks. It would be a pity if each of them had to know how. Better the object knows it itself.'],
        ['How does an object know how to work something out?', 'It has a function as a field, a **method**. With `get` in front, it even reads like a plain field: a **getter**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-get', caption: 'Any width: fixed stays 8.' },
    { t: 'syntax', id: 'inside', title: 'Functions inside an object' },
    {
      t: 'recipe',
      title: 'Field, getter or method?',
      steps: [
        ['Store only what cannot be worked out from the rest.', 'Then two fields can never contradict each other.'],
        ['Use a getter for a value that can be worked out.', 'It is always up to date.'],
        ['Use a method for something that does work or needs an argument.', 'The brackets show the reader that something happens.'],
        ['Write `this.` before each field you use inside.', 'Without it, JavaScript looks for a variable of that name.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Writing to a getter',
      goal: 'Can d be set to 100?',
      lab: 'write-to-get',
      rows: [
        { do: 'The circle stores only r. There is no stored d.', now: { 'circle.r': '2' } },
        { do: '`circle.d = 100`: d has a getter but no setter. Nothing is stored.', now: { 'circle.r': '2' } },
        { do: 'Reading `circle.d` runs the getter: 2 times 2.', now: { 'circle.r': '2' }, out: '4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A much wider box',
          ask: 'The width goes from 4 to 10. What do `fixed` and `area` say?',
          algo: 'pl-js-obj-get',
          input: { n: '10' },
          answer: '8 and 20. The stored number stayed behind, the getter did not.',
        },
        {
          title: 'A total that is stored',
          ask: 'A cart has the prices 20 and 30, and a field `total: 50`. You push 10 into the prices. What does `total` say?',
          work: [
            '`push` changes the array and nothing else.',
            '`total` is a number that was written down before.',
            'A getter that adds up the prices would say 60.',
          ],
          answer: '50, and that is wrong. Write `get total()`.',
        },
        {
          title: 'A phone as an object',
          ask: 'A phone has an owner, a battery level, the minutes that are left, and it can call. What is what?',
          work: [
            'The owner can’t be worked out: a field. The battery level is measured: a field.',
            'The minutes follow from the level: a getter.',
            'Calling does something and needs a number: a method.',
          ],
          answer: 'Two fields, one getter, one method: `phone.owner`, `phone.level`, `phone.minutes`, `phone.call("112")`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The `size` of a Map', 'It is a getter: you read it without brackets, and it is always right.'],
        ['Checking on the way in', 'A setter can refuse a price below 0.'],
      ],
      avoid: [
        'The work is slow. A plain-looking field should not take seconds: write a method.',
      ],
    },
    { t: 'breakit', id: 'no-call', title: 'The sum of the cart', say: 'It should print 50.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling a getter: `cart.count()`.', 'TypeError: cart.count is not a function.', 'Read it without brackets: `cart.count`.'],
        ['Giving field and setter the same name: `set last(x) { this.last = x }`.', 'The setter calls itself until the stack is full.', 'Store it under another name.'],
      ],
      points: [
        'Store what cannot be worked out; compute the rest.',
        '`cart.add("tea")`: a method, with brackets.',
        '`cart.count`: a getter, without brackets.',
        'Without a `set`, writing changes nothing.',
      ],
    },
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
    {
      t: 'start',
      title: 'Read out the price list',
      scene: 'Prices hang on the wall: tea 10, rice 30, milk 50. Somebody asks what costs at most 30. You go through the list, line by line.',
      before: 'Without a list of the fields, you must know each name and write it yourself.',
      trouble: 'A new item comes, and your program does not see it.',
      idea: 'Turn the object into a **list of pairs**. Then all you know about arrays works. At the end, make an **object** again.',
      like: [
        ['list', 'Each line on the wall', '`[name, price]`'],
        ['filter', 'Keep what costs at most 30', '`filter`'],
        ['form', 'Write a new price list', '`Object.fromEntries`'],
      ],
      terms: [
        ['Entry', 'One field as a pair: `["tea", 10]`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-story-prices', caption: 'Line by line over the whole list. Then change the money.' },
    {
      t: 'reason',
      steps: [
        ['What do I have on the wall?', 'A list with a name and a price in each line. In my program, it is an object with a field for each name.'],
        ['How do I answer “what costs at most 30”?', 'Take the first line, look at its price, keep it or not. Then the next line.'],
        ['Can I take the “next line” of an object?', 'Not directly. An object answers when I give it a name. It has no first and no next.'],
        ['Could I write all the names into my program?', 'Until a new item comes. Then the program does not see it, and nobody notices.'],
        ['What has a first and a next?', 'An array. If I had all fields in an array, each with its name and its price, I could walk and filter.'],
        ['Who makes that array?', '**`Object.entries(o)`** gives a pair for each field. **`Object.fromEntries`** makes an object of the pairs again.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-obj-order', caption: 'Then write one key twice.' },
    { t: 'syntax', id: 'lists', title: 'From object to list and back' },
    {
      t: 'recipe',
      title: 'From object to object',
      steps: [
        ['Make a list: `Object.entries(o)`.', 'A plain object is no list, so it has no `filter` and no `map`.'],
        ['Choose or change the pairs.', '`([name, price]) => …` takes each pair apart.'],
        ['Build the object again: `Object.fromEntries(pairs)`.', 'Pairs are good for working, an object is good for looking up.'],
        ['Need only names or only values? `Object.keys` or `Object.values`.', 'Less to take apart.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'What does freeze lock?',
      goal: 'A frozen object holds another object.',
      lab: 'frozen',
      rows: [
        { do: '`a` has a number and an arrow to box.', now: { 'a.n': '1', 'box.k': '1' } },
        { do: '`freeze` locks the fields of a: neither n nor the arrow can be replaced.', now: { 'a.n': '1', 'box.k': '1' } },
        { do: '`a.n = 5` does nothing. In strict mode, it would be an error.', now: { 'a.n': '1', 'box.k': '1' } },
        { do: '`a.box.k = 5` changes box. That object is not frozen.', now: { 'a.n': '1', 'box.k': '5' } },
        { do: 'Print both.', now: { 'a.n': '1', 'box.k': '5' }, out: '1 5' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The same key again',
          ask: 'The keys are written in this order: k, 5, k, 1. How are they listed?',
          algo: 'pl-js-obj-order',
          input: { ks: 'k 5 k 1' },
          answer: '1, 5, k. Whole numbers go first, and the second k changes only the value.',
        },
        {
          title: 'Who has this number?',
          ask: 'A phone book is `{ om: 12, ila: 34 }`. You want to look up by number. How do you turn it round?',
          work: [
            '`Object.entries(book)` gives the pairs om, 12 and ila, 34.',
            '`map(([name, no]) => [no, name])` swaps each pair.',
            '`Object.fromEntries` makes an object of them.',
          ],
          answer: '`{ 12: "om", 34: "ila" }`, so `byNumber[34]` is `"ila"`.',
        },
        {
          title: 'Two at the same price',
          ask: 'Turn `{ tea: 10, milk: 10 }` round in the same way. What do you get?',
          work: [
            'The pairs are 10, tea and 10, milk.',
            'An object can have the key 10 only once.',
            'The later pair wins.',
          ],
          answer: '`{ 10: "milk" }`. The tea is lost. Turn round only what is there once.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Tables from data', 'Each entry becomes a row: name on the left, value on the right.'],
        ['Changing all values', 'Map over the entries: every price 10 percent up.'],
      ],
      avoid: [
        'Keys come and go all the time while the program runs. A `Map` is made for that and can be walked over directly.',
      ],
    },
    { t: 'breakit', id: 'walk', title: 'Add up the prices', say: 'It should print 50.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `o.length` of an object.', '`undefined`.', '`Object.keys(o).length`.'],
        ['Relying on the order when names are whole numbers.', 'They come first, from small to large.', 'If the order matters, use a Map or an array.'],
      ],
      points: [
        '`keys`, `values`, `entries`: three lists from one object.',
        '`fromEntries` goes back.',
        'If a key comes twice, the later pair wins.',
        '`freeze` locks one level.',
      ],
    },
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
