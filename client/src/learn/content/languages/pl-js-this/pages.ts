import type { Page } from '@/learn/types'

/* this: the shared words. The JavaScript is in in/js.ts. */

const dot: Page = {
  id: 'dot',
  title: 'The object before the dot',
  summary: 'this is decided by the call, each time anew.',
  blocks: [
    { t: 'viz', algo: 'pl-js-this-dot', caption: 'Then call a.hi(). The function is the same.' },
    { t: 'syntax', id: 'kinds', title: 'Look at the call' },
    {
      t: 'lab',
      id: 'last-dot',
      title: 'Two dots',
      ask: {
        q: 'What is printed?',
        options: ['Pune', 'Goa', 'An error'],
        miss: ['Pune belongs to the outer object. Look at the last dot.', '', 'All fields on the way are there.'],
        answer: 1,
        why: 'Only the object right before the last dot counts. That is trip.stop, and its city is Goa.',
      },
    },
    { t: 'breakit', id: 'no-this', title: 'Two teas', say: 'It should print 20.' },
    {
      t: 'make',
      id: 'chain',
      title: 'One call after the other',
      task: 'Write the methods `start`, `add` and `times` of `calc`. They change `value`, and they can be written in a row: `calc.start(3).add(4).times(2).value` is 14. `start` sets the value.',
      tests: [
        { input: '3 4\n', output: '14\n12\n' },
        { input: '1 5\n', output: '12\n5\n' },
      ],
      hints: ['`this.value` is the number that changes.', 'What must `add` give back, so that `.times` finds something before its dot?', '`return this;` at the end of each method.'],
      slips: [
        { id: 'nothing', out: [{ stops: 'Cannot read properties of undefined' }, { stops: 'Cannot read properties of undefined' }], say: 'The first method gives nothing back, so the second one has nothing before its dot.' },
        { id: 'number', out: [{ stops: 'is not a function' }, { stops: 'is not a function' }], say: 'A number comes back, and a number has no method add. Give the object back.' },
        { id: 'goes-on', out: ['14\n54\n', '12\n17\n'], say: 'The second row begins with the old value. start should set it, not add to it.' },
      ],
    },
    { t: 'check', ids: ['jsth-do-moved', 'jsth-do-param', 'jsth-do-return'] },
    {
      t: 'deeper',
      title: 'A hidden parameter',
      blocks: [
        {
          t: 'md',
          md: `Think of \`this\` as one more parameter that every normal function has. \`a.hi()\` passes a. In Python the same parameter is written down, as \`self\`.

In C++ and Java, \`this\` always means the object the method belongs to. In JavaScript a function belongs to nobody: it lies in a field, and other objects may point to it, too.

Unlike there, you cannot leave \`this.\` out. A bare \`price\` is looked for among the variables, never among the fields.

Outside of all functions, \`this\` means something else in every kind of file: the window in a page's script, undefined in a module. Do not use it there.

Read more: [this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this) on MDN. Simpson, *You Don't Know JS Yet: Objects & Classes*, chapter 4. Flanagan, *JavaScript: The Definitive Guide*, chapter 8. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

const lost: Page = {
  id: 'lost',
  title: 'How this gets lost',
  summary: 'Hand a method to somebody else, and its object stays behind.',
  blocks: [
    { t: 'viz', algo: 'pl-js-this-lost', caption: 'Then call box.show(). Now there is a dot.' },
    { t: 'syntax', id: 'cures', title: 'Handing on a method' },
    {
      t: 'lab',
      id: 'strict',
      title: 'Is it still there?',
      ask: {
        q: 'What is printed?',
        options: ['true true', 'true false', 'false false'],
        miss: ['say is called without a dot.', '', 'shop.say() has shop before the dot.'],
        answer: 1,
        why: 'The same function, called twice. Only the first call has an object before the dot.',
      },
    },
    { t: 'breakit', id: 'for-each', title: 'Into the cart', say: 'It should print 2.' },
    { t: 'arrange', id: 'bell', title: 'Ring it later', goal: 'run gets a function and calls it. It prints before, then ding.' },
    {
      t: 'make',
      id: 'tie',
      title: 'Your own bind',
      task: 'Write `tie(f, obj)`. It gives a **new function**. Whenever that is called, it calls `f` with `obj` as `this` and with all the arguments it got. Do not use `bind`.',
      tests: [
        { input: '2 4\n', output: '18\n60\n' },
        { input: '1 1\n', output: '6\n20\n' },
      ],
      hints: ['`return (...args) => …;` gives a function that takes any arguments.', '`f.call(obj, ...args)` calls f with obj as this.', 'Nothing may run before the new function is called.'],
      slips: [
        { id: 'at-once', out: [{ stops: 'f is not a function' }, { stops: 'f is not a function' }], say: 'f was called at once, and tie gave back a number. Wrap the call into a new function.' },
        { id: 'bare', out: ['NaN\nNaN\n', 'NaN\nNaN\n'], say: 'f runs, but this.factor is not found: there is no object. Use call to pass it.' },
        { id: 'copy', out: ['18\n18\n', '6\n6\n'], say: 'The factor was changed to 10, and your function does not see it. Tie the object itself, not a copy.' },
      ],
    },
    { t: 'check', ids: ['jsth-lo-which', 'jsth-lo-timer', 'jsth-lo-taken'] },
    {
      t: 'deeper',
      title: 'With and without strict mode',
      blocks: [
        {
          t: 'md',
          md: `A call without a dot gives \`this = undefined\` in **strict mode**. That is the case in every module and in every class, and after \`"use strict"\` at the top of a file.

In old scripts without it, \`this\` becomes the global object instead. Then nothing stops, \`this.n\` is simply undefined, and \`this.n = 5\` makes a global variable. That is why strict mode is the better place to be.

Some callers set \`this\` for you: with \`button.addEventListener("click", f)\`, \`this\` is the button. \`setTimeout\`, \`map\` and \`forEach\` do not.

Destructuring loses it as well: \`const { show } = box\` is the same as \`const show = box.show\`.

Read more: [Strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode) on MDN. Simpson, *You Don't Know JS Yet: Objects & Classes*, chapter 4. Flanagan, *JavaScript: The Definitive Guide*, chapter 8.`,
        },
      ],
    },
  ],
}

const arrow: Page = {
  id: 'arrow',
  title: 'Arrow functions have none',
  summary: 'They use the this of the place where they were written.',
  blocks: [
    { t: 'viz', algo: 'pl-js-this-arrow', caption: 'a and b are written side by side, and see different things.' },
    { t: 'syntax', id: 'where', title: 'Which one goes where?' },
    {
      t: 'lab',
      id: 'as-method',
      title: 'An arrow function as a method',
      ask: {
        q: 'What is printed?',
        options: ['5', 'undefined', 'An error'],
        miss: ['The dot does not help: an arrow function takes no this from a call.', '', 'Around it there is a this, only not this object.'],
        answer: 1,
        why: 'The arrow function was written outside of any function, and the this there is not o.',
      },
    },
    { t: 'breakit', id: 'inner', title: 'All prices, three times', say: 'It should print [ 3, 6 ].' },
    { t: 'arrange', id: 'cheap', title: 'What costs little?', goal: 'A method that keeps the prices up to its limit: [ 20, 50 ].' },
    {
      t: 'make',
      id: 'bill',
      title: 'The bill, please',
      task: 'Write the method `bill(words)` of `menu`. For each word that is in `this.prices`, add its price and once `this.tip`. Words that are not on the menu cost nothing.',
      tests: [
        { input: 'tea cake tea\n', output: '75\n' },
        { input: 'cake sugar\n', output: '45\n' },
      ],
      hints: ['`words.filter((w) => w in this.prices)` keeps what is on the menu.', 'Then `reduce`, with an arrow function that reads `this.prices[w]`.', 'Each of them costs `this.prices[w] + this.tip`.'],
      slips: [
        { id: 'plain', out: [{ stops: 'TypeError' }, { stops: 'TypeError' }], say: 'The inner function has its own this, and there are no prices in it. Write it as an arrow function.' },
        { id: 'one-tip', out: ['65\n', '45\n'], say: 'The tip was added once in all. It belongs to each thing.' },
        { id: 'sugar', out: ['75\n', 'NaN\n'], say: 'sugar has no price, and undefined + 5 is no number. Leave out what is not on the menu.' },
      ],
    },
    { t: 'check', ids: ['jsth-ar-who', 'jsth-ar-call', 'jsth-ar-pick'] },
    {
      t: 'deeper',
      title: 'Found like any other name',
      blocks: [
        {
          t: 'md',
          md: `In an arrow function, \`this\` is looked up like a variable that the function does not have itself: in the function around it, and so on outwards. The same holds for \`arguments\`.

So it cannot get lost, but it cannot be changed either. \`call\` and \`bind\` have no effect on the \`this\` of an arrow function, and \`new\` refuses it: *TypeError: f is not a constructor*.

Before arrow functions, people wrote \`const self = this;\` and used \`self\` in the inner function. You will still see that in old code.

A simple habit: methods in short form, \`show() { … }\`, and everything inside them as arrow functions.

Read more: [Arrow functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6. Simpson, *You Don't Know JS Yet: Objects & Classes*, chapter 4.`,
        },
      ],
    },
  ],
}

const tied: Page = {
  id: 'tied',
  title: 'Say it yourself: call and bind',
  summary: 'One sets this for a single call, the other for ever.',
  blocks: [
    { t: 'viz', algo: 'pl-js-this-bind', caption: 'Then try g.call(b, "!"). Who wins?' },
    { t: 'syntax', id: 'three', title: 'Three ways to pass it' },
    {
      t: 'lab',
      id: 'borrow',
      title: 'A borrowed method',
      ask: {
        q: 'A text has no map. What is printed?',
        options: ['An error', '[ \'aa\', \'bb\' ]', 'aabb'],
        miss: ['map only needs a length and places 0, 1, … . A text has both.', '', 'map always builds an array.'],
        answer: 1,
        why: 'call puts the text in the place of the array. map walks over whatever this is.',
      },
    },
    { t: 'breakit', id: 'unused', title: 'Tied, and yet lost', say: 'It should print 5.' },
    {
      t: 'make',
      id: 'button',
      title: 'What a button does when clicked',
      task: 'Write `on(f)`, which stores a function, and `click(x)`, which calls **all** stored functions with `x`, in order. Inside them, `this` must be the button.',
      tests: [
        { input: 'a b\n', output: 'OK a\nsaw a\nOK b\nsaw b\n' },
        { input: 'go\n', output: 'OK go\nsaw go\n' },
      ],
      hints: ['`on` pushes f into `this.handlers`.', 'Which of the three ways sets `this` for one call?', '`f.call(this, x)` in a loop over the handlers.'],
      slips: [
        { id: 'bare', out: ['undefined a\nsaw a\nundefined b\nsaw b\n', 'undefined go\nsaw go\n'], say: 'The functions run, but this.label is not found. Pass the button as this.' },
        { id: 'one', out: ['saw a\nsaw b\n', 'saw go\n'], say: 'Only the last function is left. on should add it to the others.' },
        { id: 'no-x', out: ['OK undefined\nsaw undefined\nOK undefined\nsaw undefined\n', 'OK undefined\nsaw undefined\n'], say: 'this is right, but x did not arrive. It comes after this in the brackets.' },
      ],
    },
    { t: 'check', ids: ['jsth-ti-first', 'jsth-ti-later', 'jsth-ti-rank'] },
    {
      t: 'deeper',
      title: 'Four rules, in order',
      blocks: [
        {
          t: 'md',
          md: `For a normal function, ask in this order and stop at the first yes:

1. Called with \`new\`? \`this\` is the new object.
2. \`call\`, \`apply\` or \`bind\`? \`this\` is the object you named.
3. A dot before the call? \`this\` is the object before it.
4. None of these? \`undefined\`, or the global object without strict mode.

An arrow function skips all four.

\`apply\` is \`call\` with the arguments in an array. Since there are three dots, you rarely need it.

\`bind\` can also tie arguments: \`const vat = price.bind(null, 18)\` is a function whose first argument is always 18. Each \`bind\` gives a **new** function, so to remove a listener later, keep the one you added.

Read more: [bind](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind) and [call](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call) on MDN. Simpson, *You Don't Know JS Yet: Objects & Classes*, chapter 4. Flanagan, *JavaScript: The Definitive Guide*, chapter 8.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [dot, lost, arrow, tied]
