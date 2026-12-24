import type { Page } from '@/learn/types'

/* Prototypes: the shared words. The JavaScript is in in/js.ts. */

const chain: Page = {
  id: 'chain',
  title: 'Every object has one behind it',
  summary: 'What an object does not have itself, it finds in its prototype.',
  blocks: [
    {
      t: 'start',
      title: 'Ask a colleague, who asks the boss',
      scene: 'A visitor asks a clerk about the opening hours. The clerk does not know, and asks a colleague, who asks the boss. If nobody knows, the visitor hears “no idea”.',
      before: 'Without this, every object needs its own copy of all it can do.',
      trouble: 'A thousand lists would carry a thousand copies of `map`, and a change would have to reach them all.',
      idea: 'Behind each object stands another one, its **prototype**. What the object lacks is looked for there, then **behind that one**, up to the end.',
      like: [
        ['person', 'The clerk who is asked', 'the object itself'],
        ['people', 'The colleague behind', 'its prototype'],
        ['cross', 'Nobody left to ask', '`null`: the answer is `undefined`'],
      ],
      terms: [
        ['Prototype', 'The object behind an object. Missing fields are looked for there.'],
        ['Prototype chain', 'An object, its prototype, the prototype of that one, and so on until `null`.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-chain', caption: 'Then try wings, all the way to the end.' },
    { t: 'syntax', id: 'behind', title: 'Look behind an object' },
    {
      t: 'recipe',
      title: 'How a field is found',
      steps: [
        ['Look into the object itself.', 'What it has of its own always wins.'],
        ['Not there? Go to its prototype and look again.', 'The search takes the nearest one that has the field.'],
        ['Go on until something is found, or until `null`.', '`null` is the end. Then the answer is `undefined`.'],
        ['Want to know where it was? `Object.hasOwn(cat, "legs")`.', 'It asks only the object itself, while `in` asks the whole chain.'],
      ],
    },
    {
      t: 'lab',
      id: 'later',
      title: 'Changed afterwards',
      ask: {
        q: 'What is printed?',
        options: ['4', '3', 'undefined'],
        miss: ['Nothing was copied into cat. The lookup happens now.', '', 'cat has no legs, but the next object has.'],
        answer: 1,
        why: 'cat keeps no copy. It looks into animal each time, and there stands a 3 now.',
      },
    },
    {
      t: 'worked',
      title: 'A change behind the cat',
      goal: 'The cat has no legs of its own. Then animal changes.',
      lab: 'later',
      rows: [
        { do: '`animal` has 4 legs.', now: { animal: 'legs: 4' } },
        { do: '`cat` is empty, with `animal` behind it. Nothing is copied.', now: { animal: 'legs: 4', cat: '(empty)' } },
        { do: '`animal` gets another number.', now: { animal: 'legs: 3', cat: '(empty)' } },
        { do: 'Read `cat.legs`: not in cat, so look in animal, now.', now: { animal: 'legs: 3', cat: '(empty)' }, out: '3' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every method you use', '`[1, 2].map` is not in your array. It is found in the object behind it.'],
        ['Classes', 'The methods of a class stand once, in a prototype.'],
      ],
      avoid: [
        'You only want to share a few values between objects. A normal variable or an argument is easier to follow.',
      ],
    },
    { t: 'breakit', id: 'for-in', title: 'Only its own fields', say: 'It should print name, and nothing else.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking the prototype was copied when the object was made.', 'A later change to it shows up in all objects.', 'There is only an arrow to it. Copy with `{ ...animal }` if you need a copy.'],
        ['Testing for a field with `"toString" in obj`.', 'True for nearly every object.', 'Use `Object.hasOwn(obj, name)`.'],
      ],
      points: [
        'Every object has a prototype or `null` behind it.',
        'Reading climbs until the field is found.',
        'Nothing found gives `undefined`, not an error.',
        '`in` asks the chain, `Object.hasOwn` only the object.',
      ],
    },
    {
      t: 'make',
      id: 'find',
      title: 'How far away is it?',
      task: 'For each word, print how many steps up the chain the field is found: 0 for the object `c` itself, 1 for the next one. Print `-` if nobody has it. Use `Object.hasOwn` and `Object.getPrototypeOf`.',
      tests: [
        { input: 'z y x w\n', output: 'z 0\ny 1\nx 2\nw -\n' },
        { input: 'toString z\n', output: 'toString 3\nz 0\n' },
      ],
      hints: ['A loop: `for (let now = o; now !== null; now = Object.getPrototypeOf(now))`.', '`Object.hasOwn(now, key)` asks this object only.', 'Count the rounds, and return the number as soon as it is found.'],
      slips: [
        { id: 'in', out: ['z 0\ny 0\nx 0\nw -\n', 'toString 0\nz 0\n'], say: 'Everything is found at once: `in` climbs the chain by itself. Ask only the object at hand.' },
        { id: 'null', out: [{ stops: 'TypeError' }, 'toString 3\nz 0\n'], say: 'Nobody has w. The chain ends with null, and null cannot be asked. Stop there.' },
        { id: 'one', out: ['z 1\ny 2\nx 3\nw -\n', 'toString 4\nz 1\n'], say: 'Each number is one too high. The object itself is step 0.' },
      ],
    },
    { t: 'check', ids: ['jspr-ch-end', 'jspr-ch-own', 'jspr-ch-get'] },
    {
      t: 'deeper',
      title: 'A word with two meanings',
      blocks: [
        {
          t: 'md',
          md: `The object behind an object is **its prototype**. You read it with \`Object.getPrototypeOf(o)\`. In old code you will see \`o.__proto__\`.

The field \`F.prototype\` of a function is something else: it is the object that will stand behind everything made with \`new F()\`. More on that two pages on.

In Java and C++, an object gets its methods from its class, and that is fixed. Here it is just a chain of living objects, which you can look at and even change while the program runs.

Engines are fast with this: they remember where a field was found. \`Object.setPrototypeOf\`, which changes the arrow later, makes them forget, and everything slows down. Set it once, when the object is made.

Read more: [Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6. Flanagan, *JavaScript: The Definitive Guide*, chapter 6. Simpson, *You Don't Know JS Yet: Objects & Classes*.`,
        },
      ],
    },
  ],
}

const write: Page = {
  id: 'write',
  title: 'Reading climbs, writing stays',
  summary: 'An assignment never changes the prototype. A push can.',
  blocks: [
    {
      t: 'start',
      title: 'Your note over the notice',
      scene: 'A notice on the wall says: lunch at 1. You stick your own note over it at your desk: lunch at 2. The notice still says 1 for everybody else.',
      before: 'Without this rule, writing to one object would change all that share its prototype.',
      trouble: 'One cat loses a leg, and suddenly all cats have three.',
      idea: '**Reading climbs** the chain. **Writing stays** with the object itself and hides what is behind.',
      like: [
        ['loud', 'The notice for everybody', 'the field in the prototype'],
        ['note', 'Your note over it', '`b.n = 5`'],
        ['undo', 'Take your note away', '`delete b.n`'],
      ],
      but: 'If you scribble on the notice itself, all see it. That is what `push` does to a shared list.',
      terms: [
        ['To hide', 'A field of the object covers one of the same name behind it.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-write', caption: 'Then push into the list. Now a sees it, too.' },
    { t: 'syntax', id: 'hide', title: 'Hide it, and show it again' },
    {
      t: 'recipe',
      title: 'Read or write?',
      steps: [
        ['Is there an `=` right after the field? Then you write.', 'The field is made in the object itself.'],
        ['Is something called on the field, such as `b.list.push(5)`? Then you read first.', 'The list is found in the prototype and changed there, for all.'],
        ['For a list, assign a new one: `b.list = [...b.list, 5]`.', 'That is an `=`, so it stays with b.'],
        ['Better still: give each object its own list when it is made.', 'Then nothing is shared by accident.'],
      ],
    },
    {
      t: 'lab',
      id: 'uncover',
      title: 'Taken away again',
      ask: {
        q: 'What is printed?',
        options: ['2 undefined', '2 1', '2 2'],
        miss: ['Only the field of b is gone. The search goes on.', '', 'delete has removed the 2.'],
        answer: 1,
        why: 'delete works on b only. Then the n of base can be seen again.',
      },
    },
    {
      t: 'worked',
      title: 'Cover it, and take the cover away',
      goal: 'Which n does b show, before and after `delete`?',
      lab: 'uncover',
      rows: [
        { do: '`base` has n, and `b` is empty in front of it.', now: { 'base.n': '1', b: '(empty)' } },
        { do: '`b.n = 2` makes a field in b. It hides the 1.', now: { 'base.n': '1', b: 'n: 2' } },
        { do: 'Read `b.n`: found in b.', now: { 'base.n': '1', b: 'n: 2', before: '2' } },
        { do: '`delete b.n` removes the field of b only.', now: { 'base.n': '1', b: '(empty)', before: '2' } },
        { do: 'Read `b.n` again: now the search reaches base.', now: { 'base.n': '1', b: '(empty)', before: '2' }, out: '2 1' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Defaults', 'All settings stand in one object. Each user’s object in front holds only what differs.'],
        ['Names inside names', 'The task below keeps the variables of nested blocks this way.'],
      ],
      avoid: [
        'Lists and objects as shared defaults. One `push`, and everybody has it.',
      ],
    },
    { t: 'breakit', id: 'shared', title: 'Two carts', say: 'It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Raising a number that is behind: `b.n += 1`.', 'b gets its own n. The one in base is as before.', 'It reads from base and writes to b. For a shared count, write `base.n += 1`.'],
        ['Deleting a field that only the prototype has.', '`delete b.n` does nothing, and `b.n` still answers.', '`delete` works on the object itself only.'],
      ],
      points: [
        'Reading climbs, writing stays.',
        'A field of its own hides the one behind.',
        '`push` on a shared list changes it for all.',
        '`delete` uncovers what is behind.',
      ],
    },
    { t: 'arrange', id: 'defaults', title: 'Back to the default', goal: 'Set a size of your own, then return to the default. It prints 14 false.' },
    {
      t: 'make',
      id: 'scopes',
      title: 'Names inside names',
      task: '`let x 5` gives a name a value, `get x` prints it, or `-`. After `open`, new values hide the outer ones. `close` brings those back. Use `Object.create` for each `open`.',
      tests: [
        { input: 'let x 1\nopen\nlet x 2\nget x\nclose\nget x\nget y\n', output: '2\n1\n-\n' },
        { input: 'let a 5\nopen\nget a\nget toString\n', output: '5\n-\n' },
      ],
      hints: ['open: `now = Object.create(now)`. let: `now[name] = value`.', 'close: `now = Object.getPrototypeOf(now)`.', 'Where does toString come from? `Object.create(null)` has nothing behind it.'],
      slips: [
        { id: 'plain', out: ['2\n1\n-\n', '5\n[Function: toString]\n'], say: 'Nobody has set toString. It comes from Object.prototype. Begin with an object that has nothing behind it.' },
        { id: 'stays', out: ['2\n2\n-\n', '5\n-\n'], say: 'After close, x is still 2. Go back to the object behind.' },
        { id: 'alone', out: [{ stops: 'TypeError' }, '-\n-\n'], say: 'The new object has nothing behind it, so outer names are lost. Create it with the current one as prototype.' },
      ],
    },
    { t: 'check', ids: ['jspr-wr-hide', 'jspr-wr-count', 'jspr-wr-which'] },
    {
      t: 'deeper',
      title: 'What belongs into a prototype?',
      blocks: [
        {
          t: 'md',
          md: `**Methods** belong there: they are the same for all, and nobody changes them. **Values** that change belong into each object itself. A list or an object in a prototype is shared by all, which is hardly ever what you want.

\`b.n += 1\` is two things: it reads n, perhaps far up the chain, and writes the result into b. After it, b has its own n.

Two exceptions to "writing stays": if the prototype has a **setter** of that name, the setter runs. And if the field up there is frozen or read-only, the write is refused, although b has no such field.

The chain of the last exercise is no toy: this is how the names of nested blocks can be kept in a small interpreter.

Read more: [Object.create](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create) on MDN. Simpson, *You Don't Know JS Yet: Objects & Classes*. Flanagan, *JavaScript: The Definitive Guide*, chapter 6.`,
        },
      ],
    },
  ],
}

const made: Page = {
  id: 'made',
  title: 'What new really does',
  summary: 'Four small steps, and none of them is magic.',
  blocks: [
    {
      t: 'start',
      title: 'A cutter for biscuits',
      scene: 'You make forty biscuits. You do not shape each one by hand. You press the cutter forty times, and only the topping is different.',
      before: 'Without `new`, you make an empty object, set its prototype, fill it and return it, each time by hand.',
      trouble: 'Four steps are easy to mix up. Without the prototype, the methods are missing.',
      idea: '`new Cup(200)` does **four steps**: make an object, link it to `Cup.prototype`, run `Cup` with it as `this`, give it back.',
      like: [
        ['stamp', 'The cutter', 'the function `Cup`'],
        ['cup', 'One finished piece', '`new Cup(200)`'],
        ['book', 'The instructions that belong to all', '`Cup.prototype`'],
      ],
      terms: [
        ['Constructor', 'A function that fills a new object. You call it with `new`, and it starts with a capital letter.'],
        ['Instance', 'An object that a constructor has made.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-new', caption: 'Follow the arrow called proto.' },
    { t: 'syntax', id: 'with-new', title: 'A function that builds' },
    {
      t: 'recipe',
      title: 'The four steps of new',
      steps: [
        ['Make an empty object.', 'There must be something to fill.'],
        ['Put `Cup.prototype` behind it.', 'So it finds the methods that all cups share.'],
        ['Run `Cup` with the new object as `this`.', '`this.size = size` fills this very cup.'],
        ['Give the object back.', '`Cup` needs no `return`. The result is what you store.'],
      ],
    },
    {
      t: 'lab',
      id: 'keys',
      title: 'What does it have itself?',
      ask: {
        q: 'What is printed?',
        options: ['[ \'size\', \'full\' ] true', '[ \'size\' ] true', '[ \'size\' ] false'],
        miss: ['full lies in Cup.prototype. keys lists only its own fields.', '', 'Both find the same function in the same place.'],
        answer: 1,
        why: 'Only size lies in the cup. The method is there once, and both cups find the same one.',
      },
    },
    {
      t: 'worked',
      title: 'What lies in the cup?',
      goal: 'Two cups, one method.',
      lab: 'keys',
      rows: [
        { do: '`Cup.prototype` holds the method full.', now: { 'Cup.prototype': 'full' } },
        { do: 'Make a. Its own field is size.', now: { 'Cup.prototype': 'full', a: 'size: 200' } },
        { do: 'Make b in the same way.', now: { 'Cup.prototype': 'full', a: 'size: 200', b: 'size: 300' } },
        { do: 'List what lies in a itself. The method is not there.', now: { a: 'size: 200', b: 'size: 300' }, out: "[ 'size' ]" },
        { do: 'Both find `full` in the same place, so it is the same function.', now: { a: 'size: 200', b: 'size: 300' }, out: 'true' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading older code', 'Before 2015 there was no `class`. Constructors looked like this.'],
        ['Understanding `class`', 'A class does these same steps for you.'],
      ],
      avoid: [
        'In new code. Write `class`: it is shorter, and it refuses a call without `new`.',
      ],
    },
    { t: 'breakit', id: 'no-new', title: 'One cup, please', say: 'It should print 200.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing a method into the constructor: `this.full = function …`.', 'Each cup carries its own copy of the function.', 'Put it into `Cup.prototype` once.'],
        ['Replacing `Cup.prototype` after cups were made.', 'Old cups still have the old one behind them.', 'Set it up before the first `new`.'],
      ],
      points: [
        '`new` makes, links, fills and returns.',
        'Fields lie in the object, methods in the prototype.',
        'A capital letter says: call me with `new`.',
        '`class` does the same, more safely.',
      ],
    },
    {
      t: 'make',
      id: 'build',
      title: 'Your own new',
      task: 'Write `build(F, ...args)`. It does what `new F(...args)` does, without the word `new`: an object with the right prototype, F called with it as `this`, and the object given back.',
      tests: [
        { input: '3 4\n', output: '7\ntrue\n' },
        { input: '10 -4\n', output: '6\ntrue\n' },
      ],
      hints: ['`Object.create(F.prototype)` does the first two steps.', '`F.call(o, ...args)` does the third one.', 'Then return the object.'],
      slips: [
        { id: 'plain', out: [{ stops: 'is not a function' }, { stops: 'is not a function' }], say: 'The object is there, but it has no sum. The arrow to F.prototype is not set.' },
        { id: 'bare', out: ['NaN\ntrue\n', 'NaN\ntrue\n'], say: 'x and y did not get into the object. F must be called with the object as this.' },
        { id: 'gone', out: [{ stops: 'Cannot read properties of undefined' }, { stops: 'Cannot read properties of undefined' }], say: 'Your function gives nothing back. F returns nothing, so return the object yourself.' },
      ],
    },
    { t: 'check', ids: ['jspr-ne-order', 'jspr-ne-where', 'jspr-ne-in-body'] },
    {
      t: 'deeper',
      title: 'Functions with a capital letter',
      blocks: [
        {
          t: 'md',
          md: `Before 2015, this was how classes were written, and you will meet it in old code and in books. The capital letter is only a habit. It says: call me with \`new\`.

If you leave \`new\` out, the function runs like any other: \`this\` is not a new object, and nothing comes back. A \`class\` is safer, because calling it without \`new\` is an error.

If the function returns an object, \`new\` gives you that one instead. Other return values are ignored.

Each \`F.prototype\` has a field \`constructor\` that leads back to F. That is why \`c.constructor.name\` says "Cup". If you replace the whole prototype object, this field is lost.

Read more: [new](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 9. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

const builtin: Page = {
  id: 'builtin',
  title: 'The chains you use every day',
  summary: 'Where map, get and toString come from, and what instanceof asks.',
  blocks: [
    {
      t: 'start',
      title: 'Everybody knows how',
      scene: 'In a workshop, a new helper is told: “Everything you need is in the big manual on the shelf.” Nobody gives each helper an own manual.',
      before: 'Without the built-in chains, you import `map` or `toString` for every kind of value.',
      trouble: 'You would have to know where each one lives, and pass the value in each time.',
      idea: 'Lists, texts, functions and errors have **prototypes, too**. Their methods stand there once, for all of them.',
      like: [
        ['book', 'The manual on the shelf', '`Array.prototype`'],
        ['person', 'A helper without an own manual', 'your array'],
        ['library', 'One more shelf behind it, for all', '`Object.prototype`'],
      ],
      terms: [
        ['instanceof', 'Asks if the prototype of a class stands somewhere in the chain of an object.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-pro-builtin', caption: 'Then try an array, and a function.' },
    { t: 'syntax', id: 'asks', title: 'Ask what a value is' },
    {
      t: 'recipe',
      title: 'How to ask what something is',
      steps: [
        ['For a text, a number or true and false: `typeof x`.', 'They are no objects, so `instanceof` says false.'],
        ['For a list: `Array.isArray(x)`.', '`typeof` only says object.'],
        ['For an error or an object of your class: `x instanceof Error`.', 'It finds the lower classes as well.'],
        ['For “can it do this?”: look for the method.', 'Often that is all you need to know.'],
      ],
    },
    {
      t: 'lab',
      id: 'instance',
      title: 'One value, two questions',
      ask: {
        q: 'What is printed?',
        options: ['true false', 'false true', 'true true'],
        miss: ['Object.prototype stands at the end of this chain as well.', 'Error.prototype stands right behind TypeError.prototype.', ''],
        answer: 2,
        why: 'instanceof walks the whole chain, and both are in it.',
      },
    },
    {
      t: 'worked',
      title: 'Is a TypeError an Error?',
      goal: '`instanceof` walks along the chain.',
      lab: 'instance',
      rows: [
        { do: 'The chain of e: TypeError.prototype, Error.prototype, Object.prototype, null.' },
        { do: 'Is `Error.prototype` in it? Yes, in second place.', now: { a: 'true' } },
        { do: 'Is `Object.prototype` in it? Yes, in third place.', now: { a: 'true', b: 'true' } },
        { do: 'Print a.', now: { a: 'true', b: 'true' }, out: 'true' },
        { do: 'Print b.', now: { a: 'true', b: 'true' }, out: 'true' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sorting out errors', '`catch (e)`, then `if (e instanceof TypeError)`.'],
        ['Finding documentation', '`Array.prototype.map` is the full name you see in manuals.'],
      ],
      avoid: [
        'Adding methods of your own to `Array.prototype`. An old library did that with `flatten`, so JavaScript’s own method had to be called `flat`.',
      ],
    },
    { t: 'breakit', id: 'words', title: 'Counting unusual words', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `"hi" instanceof String`.', '`false`: a text is no object.', '`typeof x === "string"`.'],
        ['Asking `typeof null`.', '`"object"`, for historical reasons.', '`x === null`.'],
      ],
      points: [
        'Array, Function and Error have prototypes with their methods.',
        'Behind nearly all of them stands `Object.prototype`.',
        '`instanceof` searches the whole chain.',
        'Never add methods to the built-in prototypes.',
      ],
    },
    { t: 'arrange', id: 'pure', title: 'Really empty', goal: 'Compare an empty object with one that has nothing behind it: true false.' },
    {
      t: 'make',
      id: 'is-a',
      title: 'Your own instanceof',
      task: 'Write `isA(o, F)`: true if `F.prototype` is found anywhere in the chain behind `o`. Do not use `instanceof`. Each line names a value and a kind.',
      tests: [
        { input: 'list Array\nlist Object\nlist Map\nproblem Error\n', output: 'yes\nyes\nno\nyes\n' },
        { input: 'bare Object\nmap Map\n', output: 'no\nyes\n' },
      ],
      hints: ['Start with `let p = Object.getPrototypeOf(o)`.', 'As long as p is not null: is it `F.prototype`? If not, go on to the next one.', 'After the loop: nobody was it, so false.'],
      slips: [
        { id: 'one-step', out: ['yes\nno\nno\nno\n', 'no\nyes\n'], say: 'Only the first prototype was looked at. Object and Error stand further up.' },
        { id: 'null', out: [{ stops: 'TypeError' }, { stops: 'TypeError' }], say: 'If nothing fits, the walk arrives at null, and null has no prototype. End the loop there.' },
      ],
    },
    { t: 'check', ids: ['jspr-bu-map', 'jspr-bu-text', 'jspr-bu-extend'] },
    {
      t: 'deeper',
      title: 'Do not add to them',
      blocks: [
        {
          t: 'md',
          md: `\`Array.prototype.last = function () { … }\` works: all lists have it at once. That is just the trouble. Another library, or a future version of JavaScript, may use the same name for something else. JavaScript got \`flat\` and not \`flatten\` because an old library had taken that name in this way. Write a function instead.

\`instanceof\` can surprise you: a list from another window (an iframe) hangs on **that** window's Array. So \`Array.isArray(x)\` is the right question for lists.

For texts and numbers, use \`typeof\`. They are no objects. For \`"om".length\`, JavaScript looks into \`String.prototype\` all the same.

If strangers choose the names of your fields, a plain object is risky: \`"__proto__"\` can reach the prototype. Use a \`Map\`, or \`Object.create(null)\`.

Read more: [instanceof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof) and [Prototype pollution](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 9. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [chain, write, made, builtin]
