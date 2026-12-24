import type { Page } from '@/learn/types'

/* Classes: the shared words. The JavaScript is in in/js.ts. */

const fields: Page = {
  id: 'fields',
  title: 'A plan for many objects',
  summary: 'Each object gets its own fields. The methods are there once.',
  blocks: [
    { t: 'viz', algo: 'pl-js-cls-fields', caption: 'Any start value, the same picture.' },
    { t: 'syntax', id: 'parts', title: 'The parts of a class' },
    {
      t: 'lab',
      id: 'own-list',
      title: 'A list as a field',
      ask: {
        q: 'What is printed?',
        options: ['1 1', '1 0', '0 0'],
        miss: ['The line items = [] runs for each cart, and makes a new list each time.', '', 'a has got its tea.'],
        answer: 1,
        why: 'Two carts, two lists. A list in the prototype would be shared, a field is not.',
      },
    },
    { t: 'breakit', id: 'self', title: 'What is the dog called?', say: 'It should print Rex.' },
    {
      t: 'make',
      id: 'player',
      title: 'A player and the scores',
      task: 'Write the class `Player`. `new Player("Asha")` has no games yet. `play(points)` adds a game. `text()` gives `Asha: 3 games, average 20`. Without a game, the average is 0.',
      tests: [
        { input: 'Asha 10 20 30\nOm\n', output: 'Asha: 3 games, average 20\nOm: 0 games, average 0\n' },
        { input: 'Ila 5 6\nDev 1\n', output: 'Ila: 2 games, average 5.5\nDev: 1 games, average 1\n' },
      ],
      hints: ['A field `scores = [];` gives each player a list.', 'The constructor stores the name: `this.name = name;`', 'In text: the sum divided by the number, unless that number is 0.'],
      slips: [
        { id: 'shared', out: ['Asha: 3 games, average 20\nOm: 3 games, average 20\n', 'Ila: 2 games, average 5.5\nDev: 3 games, average 4\n'], say: 'The second player has the games of the first. Your list exists only once. Make it a field.' },
        { id: 'zero', out: ['Asha: 3 games, average 20\nOm: 0 games, average NaN\n', 'Ila: 2 games, average 5.5\nDev: 1 games, average 1\n'], say: 'Om has not played, and 0 / 0 is NaN. Treat that case first.' },
        { id: 'sum', out: ['Asha: 3 games, average 60\nOm: 0 games, average 0\n', 'Ila: 2 games, average 11\nDev: 1 games, average 1\n'], say: 'That is the sum. For the average, divide by the number of games.' },
      ],
    },
    { t: 'check', ids: ['jscl-fi-where', 'jscl-fi-new', 'jscl-fi-parts'] },
    {
      t: 'deeper',
      title: 'What is new, and what is only written differently',
      blocks: [
        {
          t: 'md',
          md: `Behind a class are the prototypes of the last chapter: \`typeof Counter\` is "function", and methods lie in \`Counter.prototype\`. But a class is stricter. It cannot be called without \`new\`, its body is always in strict mode, and its methods do not show up in \`Object.keys\`.

A class cannot be used above the line where it is written, unlike a function.

A field may hold an arrow function: \`up = () => this.n++;\`. Then \`this\` cannot get lost, for example in a click handler. The price: every object has a function of its own.

Not everything needs a class. For data without behaviour, a plain object is enough. For a single thing with methods, \`{ … }\` is enough, too.

Read more: [Classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6. Flanagan, *JavaScript: The Definitive Guide*, chapter 9. Simpson, *You Don't Know JS Yet: Objects & Classes*, chapter 3.`,
        },
      ],
    },
  ],
}

const built: Page = {
  id: 'built',
  title: 'One class on top of another',
  summary: 'extends takes everything over. super() runs the upper constructor.',
  blocks: [
    { t: 'viz', algo: 'pl-js-cls-super', caption: 'Watch this: empty at first, then the dog.' },
    { t: 'syntax', id: 'extend', title: 'Take over, and add' },
    {
      t: 'lab',
      id: 'no-constructor',
      title: 'Without a constructor',
      ask: {
        q: 'What is printed?',
        options: ['undefined 4', 'Rex 4', 'An error'],
        miss: ['The name does arrive. Who takes it?', '', 'A constructor may be left out.'],
        answer: 1,
        why: 'Without one, JavaScript writes it for you: it hands all arguments on to super().',
      },
    },
    { t: 'breakit', id: 'this-first', title: 'A dog with a name', say: 'It should print Rex 4.' },
    {
      t: 'make',
      id: 'square',
      title: 'A square is a rectangle',
      task: '`Rect` is there. Write `Square`, which extends it. `new Square(5)` takes only one side. Do not write `area` or `text` again.',
      tests: [
        { input: 'rect 3 4\nsquare 5\n', output: '3 x 4 = 12\n5 x 5 = 25\n' },
        { input: 'square 10\n', output: '10 x 10 = 100\n' },
      ],
      hints: ['`class Square extends Rect { constructor(side) { … } }`', 'The constructor of Rect wants two numbers.', '`super(side, side);` is all that is needed.'],
      slips: [
        { id: 'one', out: ['3 x 4 = 12\n5 x undefined = NaN\n', '10 x undefined = NaN\n'], say: 'Rect got only a width. Pass it a height, too.' },
        { id: 'no-super', out: [{ stops: 'Must call super constructor' }, { stops: 'Must call super constructor' }], say: 'A class that extends another must call super() before it uses this.' },
        { id: 'flat', out: ['3 x 4 = 12\n5 x 0 = 0\n', '10 x 0 = 0\n'], say: 'The height is 0. In a square, both sides are equally long.' },
      ],
    },
    { t: 'check', ids: ['jscl-ex-first', 'jscl-ex-is', 'jscl-ex-fill'] },
    {
      t: 'deeper',
      title: 'Is it one, or does it have one?',
      blocks: [
        {
          t: 'md',
          md: `Use \`extends\` when the sentence "a Square **is a** Rect" is true, and stays true. If it is "a car **has an** engine", put the engine into a field.

Long chains of classes are hard to change, because every change at the top reaches all below. Two levels are usually enough.

Fields of the lower class are set right after \`super()\` has returned. If the upper constructor calls a method that reads such a field, it is still undefined.

You can extend built-in classes, too. \`class NotFound extends Error {}\` is the most useful case: errors with a name of their own, which \`catch\` can tell apart with \`instanceof\`.

A class can extend only one other class. There are no interfaces in JavaScript. TypeScript adds them.

Read more: [extends](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends) and [super](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 9. Simpson, *You Don't Know JS Yet: Objects & Classes*, chapter 3.`,
        },
      ],
    },
  ],
}

const over: Page = {
  id: 'over',
  title: 'The same method, done differently',
  summary: 'A lower class may replace a method, or add to it.',
  blocks: [
    { t: 'viz', algo: 'pl-js-cls-override', caption: 'Then make a Cat. It has no hi of its own.' },
    { t: 'syntax', id: 'replace', title: 'Replace, or add to it' },
    {
      t: 'lab',
      id: 'from-above',
      title: 'Called from above',
      ask: {
        q: 'What is printed?',
        options: ['I am an animal', 'I am a dog', 'An error'],
        miss: ['hi is written in Animal, but this is a Dog.', '', 'Both methods exist.'],
        answer: 1,
        why: 'this.kind() starts its search at the object, and Dog has a kind of its own.',
      },
    },
    { t: 'breakit', id: 'itself', title: 'Two sounds', say: 'It should print Hi, wuff.' },
    { t: 'arrange', id: 'shout', title: 'Louder, please', goal: 'A Shouter says the same as a Talker, in capital letters: HI.' },
    {
      t: 'make',
      id: 'savings',
      title: 'Always leave 100',
      task: '`Account` is there. Write `Savings`, which extends it: `take(n)` refuses with `false` if **less than 100** would be left. Otherwise it does what `Account` does, by calling it.',
      tests: [
        { input: '50\n400\n350\n', output: 'ok 450\nno 450\nok 100\n' },
        { input: '401\n400\n', output: 'no 500\nok 100\n' },
      ],
      hints: ['`this.balance - n < 100` is the case to refuse.', '`super.take(n)` does the rest.', 'take must give back true or false. Return what super.take gives.'],
      slips: [
        { id: 'edge', out: ['ok 450\nno 450\nno 450\n', 'no 500\nno 500\n'], say: 'If exactly 100 are left, it is allowed. Only less than 100 is refused.' },
        { id: 'twice', out: ['ok 400\nno 400\nno 400\n', 'no 500\nno 100\n'], say: 'The money is taken twice: once by you, once by Account.' },
        { id: 'silent', out: ['no 450\nno 450\nno 100\n', 'no 500\nno 100\n'], say: 'The money is taken, but the answer is "no". Your take gives nothing back.' },
      ],
    },
    { t: 'check', ids: ['jscl-ov-which', 'jscl-ov-super', 'jscl-ov-string'] },
    {
      t: 'deeper',
      title: 'Why this is worth the effort',
      blocks: [
        {
          t: 'md',
          md: `Code that says \`animal.hi()\` works for dogs, cats and animals that will be written next year. It does not ask which one it has. In JavaScript they need not even share a class: any object with a \`hi\` will do. This is called **duck typing**.

If you find yourself writing \`if (x instanceof Dog) … else if (x instanceof Cat) …\`, a method in each class is usually better.

Two names have a special job. \`toString()\` is used when an object is glued to a text, and \`toJSON()\` when it is turned into JSON.

\`super.hi()\` is fixed when the class is written: it goes one step up from **this class**, not from the object. So it also works in a class in the middle.

Read more: [super](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super) on MDN. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6. Flanagan, *JavaScript: The Definitive Guide*, chapter 9.`,
        },
      ],
    },
  ],
}

const hidden: Page = {
  id: 'hidden',
  title: 'Private fields and static ones',
  summary: 'What nobody outside may touch, and what belongs to the class itself.',
  blocks: [
    { t: 'viz', algo: 'pl-js-cls-private', caption: 'made is there once, #size in each cup.' },
    { t: 'syntax', id: 'marks', title: 'Two marks in front of a name' },
    {
      t: 'lab',
      id: 'numbers',
      title: 'A number for each ticket',
      ask: {
        q: 'What is printed?',
        options: ['1 1', '2 3', '2 2'],
        miss: ['next belongs to the class and goes on counting.', '', 'After the second ticket, next goes up once more.'],
        answer: 1,
        why: 'The first ticket takes 1, the second one 2. Then next stands at 3.',
      },
    },
    { t: 'breakit', id: 'whose', title: 'How many cups?', say: 'It should print 1.' },
    { t: 'arrange', id: 'parse', title: 'From a text', goal: 'A static method that builds a point from "3,4". It prints 7.' },
    {
      t: 'make',
      id: 'safe',
      title: 'Three wrong codes',
      task: 'Write the class `Safe`. `enter(code)` gives `open` or `wrong`. After three wrong codes in a row, every further try gives `blocked`. A right code starts the count again. Keep the code and the count private.',
      tests: [
        { input: '1234\n1111\n2222\n3333\n1234\n', output: 'wrong\nwrong\nwrong\nblocked\n' },
        { input: '7\n1\n2\n7\n1\n2\n7\n', output: 'wrong\nwrong\nopen\nwrong\nwrong\nopen\n' },
      ],
      hints: ['Two private fields: `#code;` and `#wrong = 0;`.', 'First ask whether `this.#wrong` is 3 already.', 'Right code: set the count to 0. Wrong one: add 1.'],
      slips: [
        { id: 'goes-on', out: ['wrong\nwrong\nwrong\nblocked\n', 'wrong\nwrong\nopen\nwrong\nblocked\nblocked\n'], say: 'After a right code, the old mistakes still count. Set the number back to 0.' },
        { id: 'late', out: ['wrong\nwrong\nwrong\nopen\n', 'wrong\nwrong\nopen\nwrong\nwrong\nopen\n'], say: 'After three wrong codes, the fourth try is still let in. Which number means blocked?' },
        { id: 'kind', out: ['wrong\nwrong\nwrong\nblocked\n', 'wrong\nwrong\nwrong\nblocked\nblocked\nblocked\n'], say: 'The right code never fits: you compare a number with a text.' },
      ],
    },
    { t: 'check', ids: ['jscl-hi-out', 'jscl-hi-static', 'jscl-hi-pick'] },
    {
      t: 'deeper',
      title: 'How private is private?',
      blocks: [
        {
          t: 'md',
          md: `Really private. \`Object.keys\`, \`JSON.stringify\` and square brackets do not see \`#size\`, and there is no trick to reach it from outside. Two objects of the same class may read each other's \`#\` fields, which is handy for an \`equals\` method.

In older code you see \`_size\`. The line in front is only a request: please do not touch. It locks nothing.

Methods can be private as well: \`#check() { … }\`. And \`#size in x\` asks whether x was made by this class.

Why hide anything? What nobody can reach, you can change later without breaking the code of others. And a value that only your methods can write stays correct.

In a static method, \`this\` is the class. You know several of them already: \`Object.keys\`, \`Array.from\`, \`Date.now\`.

Read more: [Private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) and [static](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) on MDN. Flanagan, *JavaScript: The Definitive Guide*, chapter 9. Haverbeke, [*Eloquent JavaScript*](https://eloquentjavascript.net/06_object.html), chapter 6.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [fields, built, over, hidden]
