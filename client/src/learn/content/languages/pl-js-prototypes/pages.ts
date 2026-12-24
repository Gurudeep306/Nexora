import type { Page } from '@/learn/types'

/* Prototypes: the shared words. The JavaScript is in in/js.ts. */

const chain: Page = {
  id: 'chain',
  title: 'Every object has one behind it',
  summary: 'What an object does not have itself, it finds in its prototype.',
  blocks: [
    { t: 'viz', algo: 'pl-js-pro-chain', caption: 'Then try wings, all the way to the end.' },
    { t: 'syntax', id: 'behind', title: 'Look behind an object' },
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
    { t: 'breakit', id: 'for-in', title: 'Only its own fields', say: 'It should print name, and nothing else.' },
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
    { t: 'viz', algo: 'pl-js-pro-write', caption: 'Then push into the list. Now a sees it, too.' },
    { t: 'syntax', id: 'hide', title: 'Hide it, and show it again' },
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
    { t: 'breakit', id: 'shared', title: 'Two carts', say: 'It should print 0.' },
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
    { t: 'viz', algo: 'pl-js-pro-new', caption: 'Follow the arrow called proto.' },
    { t: 'syntax', id: 'constructor', title: 'A function that builds' },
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
    { t: 'breakit', id: 'no-new', title: 'One cup, please', say: 'It should print 200.' },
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
    { t: 'viz', algo: 'pl-js-pro-builtin', caption: 'Then try an array, and a function.' },
    { t: 'syntax', id: 'asks', title: 'Ask what a value is' },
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
    { t: 'breakit', id: 'words', title: 'Counting unusual words', say: 'It should print 1.' },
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
