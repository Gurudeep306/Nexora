import type { Page } from '@/learn/types'

/* this: the shared words. The JavaScript is in in/js.ts. */

const dot: Page = {
  id: 'dot',
  title: 'The object before the dot',
  summary: 'this is decided by the call, each time anew.',
  blocks: [
    {
      t: 'start',
      title: 'Who is “I”?',
      scene: 'Two people read the same card aloud: “My name is …”. The sentence is the same. What it means depends on who is speaking.',
      before: 'Without `this`, each object needs its own function with its own name written in it.',
      trouble: 'Ten shops, ten functions that are almost the same. A change has to be made ten times.',
      idea: 'Write the function once and say `this` for **“the one I am called on”**. It is decided **at each call**: the object before the dot.',
      like: [
        ['page', 'The card with the sentence', 'the function'],
        ['person', 'The one who is speaking', 'the object before the dot'],
        ['message', '“I”', '`this`'],
      ],
      terms: [
        ['this', 'A word whose value is set anew at each call.'],
        ['Strict mode', 'Stricter rules, switched on by `"use strict"`. Classes and modules always have them.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-this-dot', caption: 'Then call a.hi(). The function is the same.' },
    { t: 'syntax', id: 'kinds', title: 'Look at the call' },
    {
      t: 'recipe',
      title: 'How to find out what this is',
      steps: [
        ['Do not look at where the function is written. Find the call.', 'The same function can have another `this` each time.'],
        ['Is there a dot? `this` is the object right before the last dot.', '`a.b.f()` gives b, not a.'],
        ['Is there a `new`? `this` is the new object.', 'It has just been made and is still empty.'],
        ['No dot at all? In strict mode, `this` is `undefined`.', 'The function was called on nobody.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two cities, one function',
      goal: 'Trip and stop both have a city. Which one is meant?',
      lab: 'last-dot',
      rows: [
        { do: 'Trip has the city Pune. Its stop has the city Goa.' },
        { do: '`trip.stop.name()`: the last dot stands behind `trip.stop`.', now: { this: 'trip.stop' } },
        { do: 'In the function, `this.city` is the city of the stop.', now: { this: 'trip.stop', 'this.city': 'Goa' }, out: 'Goa' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every method you call', 'In `cart.add("tea")`, the method finds its own items through `this`.'],
        ['Calls in a row', 'A method that ends with `return this` can be followed by the next dot.'],
      ],
      avoid: [
        'The function belongs to no object. Pass what it needs as an argument, and everybody can see it.',
      ],
    },
    { t: 'breakit', id: 'no-this', title: 'Two teas', say: 'It should print 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking `this` is the object the function was written in.', 'It is right until somebody calls the function in another way.', 'Look at the call.'],
        ['Storing the method under a new name and calling that.', '`this` is not your object any more.', 'Keep the dot, or see the next page.'],
      ],
      points: [
        '`this` is decided by the call.',
        'It is the object right before the last dot.',
        'With `new`, it is the new object.',
        'Inside a method, fields need `this.`.',
      ],
    },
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
    {
      t: 'start',
      title: 'A number without a name',
      scene: 'You give a friend a phone number on a slip of paper. Later the friend calls and does not know whom to ask for. The name stayed with you.',
      before: 'In older code, `this` was saved in a variable before: `const self = this`.',
      trouble: 'You must think of it every time. If you forget, the function runs later without its object.',
      idea: 'Passing `box.show` passes **only the function**. Wrap it so that the **dot is still there** when it runs.',
      like: [
        ['phone', 'The number on the slip', '`box.show`'],
        ['person', 'The name that stayed behind', '`box`'],
        ['message', '“Call Asha on this number”', '`() => box.show()`'],
      ],
      terms: [
        ['Callback', 'A function you hand to somebody else, who calls it later.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-this-lost', caption: 'Then call box.show(). Now there is a dot.' },
    { t: 'syntax', id: 'cures', title: 'Handing on a method' },
    {
      t: 'recipe',
      title: 'How to pass a method on',
      steps: [
        ['See whether brackets stand behind it.', '`box.show` hands the function over. `box.show()` runs it now.'],
        ['Ask who will call it.', 'A timer, a button and `forEach` call it without your object.'],
        ['Wrap it: `() => box.show()`.', 'The dot is in the wrapper, so it is there at the call.'],
        ['Or tie it: `box.show.bind(box)`.', 'That is a new function that keeps its object.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'With the dot, and without',
      goal: 'One function, called in two ways.',
      lab: 'strict',
      rows: [
        { do: '`say` answers whether `this` is the shop.' },
        { do: '`const say = shop.say` stores only the function.' },
        { do: '`shop.say()`: the shop stands before the dot.', now: { this: 'shop' }, out: 'true' },
        { do: '`say()`: nothing stands before it. In strict mode, `this` is undefined.', now: { this: 'undefined' }, out: 'false' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Buttons', '`button.addEventListener("click", () => cart.add())` keeps the cart.'],
        ['Timers', '`setTimeout` calls your function later, without your object.'],
      ],
      avoid: [
        'The function does not use `this`. Then `setTimeout(tick, 100)` is fine without a wrapper.',
      ],
    },
    { t: 'breakit', id: 'for-each', title: 'Into the cart', say: 'It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling instead of passing: `setTimeout(box.show(), 100)`.', 'It runs at once, and the timer gets what it returned.', 'No brackets, or a wrapper.'],
        ['Taking a method out: `const { show } = box`.', '`show()` has lost its object, too.', 'Call `box.show()`.'],
      ],
      points: [
        'A method passed on is only a function.',
        'Whoever calls it decides about `this`.',
        '`() => box.show()` keeps the dot.',
        '`bind` makes a function that keeps its object.',
      ],
    },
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
    {
      t: 'start',
      title: 'The address of the parents',
      scene: 'A child is asked where it lives. It has no address of its own, so it gives the address of its parents. It is the same wherever it is asked.',
      before: 'Without arrow functions, each inner `function` has its own `this`, and people wrote `var that = this` above it.',
      trouble: 'Forget that line, and inside `map` or a timer, the fields of the object are gone.',
      idea: 'An arrow function has **no `this` of its own**. It uses the one of the place **where it was written**.',
      like: [
        ['person', 'A grown-up with an own address', 'a method: own `this`'],
        ['house', 'The home of the parents', 'the method around it'],
        ['people', 'The child gives that address', '`() => this.tax`'],
      ],
      terms: [
        ['Arrow function', 'A short function: `(x) => x + 1`. It has no `this` of its own.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-this-arrow', caption: 'a and b are written side by side, and see different things.' },
    { t: 'syntax', id: 'where', title: 'Which one goes where?' },
    {
      t: 'recipe',
      title: 'Method or arrow?',
      steps: [
        ['A function that belongs to an object: write `all(xs) { … }`.', 'It needs the object before the dot.'],
        ['A function inside that method: write an arrow.', 'It should use the same `this` as the method.'],
        ['To know what an arrow sees, look outwards.', 'The next normal function around it decides.'],
        ['No function around it? Then there is no object to find.', 'That is why an arrow is a bad method.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'An arrow as a method',
      goal: 'Does get find the object o?',
      lab: 'as-method',
      rows: [
        { do: 'The object has a field n and an arrow function.' },
        { do: 'The arrow was written outside of any function. The curly brackets of an object are no function.' },
        { do: '`o.get()`: the dot does not matter to an arrow. Its `this` is the one of the file, and has no n.', now: { 'o.n': '5', 'this.n': 'undefined' }, out: 'undefined' },
      ],
    },
    {
      t: 'use',
      good: [
        ['`map`, `filter` and `forEach` in a method', '`xs.map((x) => x + this.tax)` finds the tax.'],
        ['Fields of a class', '`click = () => this.count++` can be passed on without losing the object.'],
      ],
      avoid: [
        'Methods of an object, and functions in a `prototype`. They need the `this` of the call.',
      ],
    },
    { t: 'breakit', id: 'inner', title: 'All prices, three times', say: 'It should print [ 3, 6 ].' },
    {
      t: 'recap',
      mistakes: [
        ['Trying to give an arrow another `this` with `call`.', 'Nothing changes: `this` stays as it was.', 'Write a normal function if the call should decide.'],
        ['Using `new` with an arrow function.', 'A TypeError: it is not a constructor.', 'Write a class.'],
      ],
      points: [
        'An arrow has no `this` of its own.',
        'It uses the `this` of the place where it is written.',
        'Inside methods: arrows. As methods: not.',
        '`call`, `bind` and the dot do not change it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Fill in the name for good',
      scene: 'An office has a letter: “Dear …, your order is ready.” You can say the name each time. Or you print a pile with the name already on it.',
      before: 'Without them, you put the function into the object for a moment, only to call it with a dot.',
      trouble: 'That leaves an extra field behind, and it may overwrite one with the same name.',
      idea: '`call` runs the function **now** with the `this` you name. `bind` makes a **new function** that keeps it.',
      like: [
        ['loud', 'Say the name while reading', '`f.call(o, 1)`'],
        ['printer', 'Print the name on it', '`f.bind(o)`'],
        ['pages', 'The letter without a name is still there', '`f` is as before'],
      ],
      terms: [
        ['Bound function', 'A new function whose `this` is fixed for good.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-this-bind', caption: 'Then try g.call(b, "!"). Who wins?' },
    { t: 'syntax', id: 'three', title: 'Three ways to pass it' },
    {
      t: 'recipe',
      title: 'call, apply or bind?',
      steps: [
        ['Shall it run now? Take `call`.', 'First the object, then the arguments.'],
        ['Are the arguments in an array? Take `apply`.', 'It takes them as one list. `f.call(o, ...xs)` does the same.'],
        ['Shall it run later, by somebody else? Take `bind`.', 'It runs nothing yet, it gives a function.'],
        ['Keep what `bind` returns.', 'The old function has not changed.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Borrow a method',
      goal: 'A text has no map. Can it use the one of the arrays?',
      lab: 'borrow',
      rows: [
        { do: 'Take the function `map` out of the arrays. It has no object now.' },
        { do: '`map.call("ab", twice)`: the text is `this`, `twice` is the argument.', now: { this: 'ab' } },
        { do: '`map` goes through `this`: first a, then b. Each is doubled.', now: { this: 'ab', r: "['aa', 'bb']" } },
        { do: 'Print the new array.', now: { r: "['aa', 'bb']" }, out: "[ 'aa', 'bb' ]" },
      ],
    },
    {
      t: 'use',
      good: [
        ['Older React classes', 'Their constructors tie each handler: `this.click = this.click.bind(this)`.'],
        ['Setting an argument in advance', '`add.bind(null, 5)` gives a function that adds 5.'],
      ],
      avoid: [
        'You only want to keep the dot. `() => box.show()` is shorter and easier to read.',
      ],
    },
    { t: 'breakit', id: 'unused', title: 'Tied, and yet lost', say: 'It should print 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `f.bind(o)` where it should run.', 'Nothing happens.', '`bind` only makes a function. Call it: `f.bind(o)()`, or take `f.call(o)`.'],
        ['Binding a bound function again.', 'The first object stays.', 'Bind the original function.'],
      ],
      points: [
        '`call`: run now, arguments one by one.',
        '`apply`: run now, arguments in an array.',
        '`bind`: run later, `this` stays tied.',
        'A bound function cannot get another `this`.',
      ],
    },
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
