import type { Page } from '@/learn/types'

/* Classes: the shared words. The JavaScript is in in/js.ts. */

const fields: Page = {
  id: 'fields',
  title: 'A plan for many objects',
  summary: 'Each object gets its own fields. The methods are there once.',
  blocks: [
    {
      t: 'start',
      title: 'One form, filled in many times',
      scene: 'A school has one empty form for every new pupil: name, class, no marks yet. The form exists once. Each pupil gets a filled-in copy.',
      before: 'Before classes came in 2015, people used constructor functions and wrote each method into the prototype.',
      trouble: 'One thing stood in several places. Whoever forgot `new` got no object and no clear message.',
      idea: 'A **class** is the plan: which **fields** each object starts with, and which **methods** they all share.',
      like: [
        ['form', 'The empty form', '`class Cup { … }`'],
        ['page', 'One filled-in form', '`new Cup(200)`'],
        ['pencil', 'What you write into it first', '`constructor(size)`'],
      ],
      terms: [
        ['Class', 'A plan from which you make objects of the same kind.'],
        ['Constructor', 'The part that runs once for each new object and fills it.'],
        ['Field', 'A value that each object has for itself.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-story-forms', caption: 'One empty form, and a sheet for each pupil. Who gets the mark?' },
    {
      t: 'reason',
      steps: [
        ['What must the school know about each pupil?', 'The same things for all: a name, a class, the marks. Only the answers differ.'],
        ['What if every teacher writes down what comes to mind?', 'One forgets the class, another writes “grade”. Later, nobody can go through the sheets in one way.'],
        ['What helps?', 'A form. Somebody thinks once about what belongs on it, and from then on each sheet has the same lines.'],
        ['What stands on a new sheet already?', '“No marks yet”, for everybody. The name has to be given each time.'],
        ['Does a mark on one sheet change the others?', 'No. Each sheet is a piece of paper of its own. Only the form is shared.'],
        ['What is the form in JavaScript?', 'A **class**. Its **fields** are the lines, its **constructor** takes what is given, and `new` makes a sheet.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-fields', caption: 'Any start value, the same picture.' },
    { t: 'syntax', id: 'parts', title: 'The parts of a class' },
    {
      t: 'recipe',
      title: 'How to write a class',
      steps: [
        ['Write down what each object must remember.', 'These are the fields. Nothing else belongs there.'],
        ['Give fixed starting values as fields: `full = false;`.', 'They are set anew for each object, also lists.'],
        ['What comes from outside goes through the `constructor`.', '`this.size = size` moves the argument into the object.'],
        ['Add methods for what the object can do.', 'They stand once and find the object through `this`.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two carts, two lists',
      goal: 'Does the second cart see the tea?',
      lab: 'own-list',
      rows: [
        { do: 'Make a. Its field `items` gets a new list.', now: { 'a.items': '[]' } },
        { do: 'Make b. The line `items = []` runs again: another new list.', now: { 'a.items': '[]', 'b.items': '[]' } },
        { do: 'Put tea into the list of a.', now: { 'a.items': "['tea']", 'b.items': '[]' } },
        { do: 'Count the items of a.', now: { 'a.items': "['tea']", 'b.items': '[]' }, out: '1' },
        { do: 'Count the items of b.', now: { 'a.items': "['tea']", 'b.items': '[]' }, out: '0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Starting at 7',
          ask: 'Both counters start at 7, and one of them goes up. What is printed?',
          algo: 'pl-js-cls-fields',
          input: { n: '7' },
          answer: '`8 7 true`. Two numbers, and one method for both.',
        },
        {
          title: 'Two lamps',
          ask: '`class Lamp { on = false; press() { this.on = !this.on; } }`. You press the first lamp twice and the second once. Which one is on?',
          work: [
            'Both start with `on = false`, each with a field of its own.',
            'First lamp: true, then false again.',
            'Second lamp: true.',
          ],
          answer: 'Only the second.',
        },
        {
          title: 'The size was forgotten',
          ask: '`new Cup()` is called without a size, although the constructor wants one. What happens?',
          work: [
            '`size` gets no value, so it is `undefined`.',
            '`this.size = size` stores this `undefined`. There is no error.',
            'Much later, `cup.size + 10` gives `NaN`.',
          ],
          answer: 'The cup is made, and the mistake shows up later. A default helps: `constructor(size = 200)`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Built-in ones', '`Date` and `Map` are classes: `new Map()` makes an object from the plan.'],
        ['Things with a life of their own', 'Players, carts, timers: data that changes, and the methods that change it.'],
      ],
      avoid: [
        'You need just one object, or only data without behaviour. Write `{ … }`.',
        'The class has a constructor and nothing else. A small function that returns an object does the same.',
      ],
    },
    { t: 'breakit', id: 'self', title: 'What is the dog called?', say: 'It should print Rex.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `Cup(200)` without `new`.', "TypeError: Class constructor Cup cannot be invoked without 'new'.", 'Write `new Cup(200)`.'],
        ['Writing `size` for `this.size` in a method.', 'A ReferenceError, or the wrong variable.', 'Fields always need `this.`.'],
      ],
      points: [
        'A class is a plan, `new` makes an object from it.',
        'Fields: each object has its own.',
        'Methods: there once, shared by all.',
        'The constructor takes what comes from outside.',
      ],
    },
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
    {
      t: 'start',
      title: 'A flat on top of a house',
      scene: 'A house stands. You add a flat on its roof. It uses the same stairs and water, and has rooms of its own. The house must stand first.',
      before: 'Without `extends`, you copy the shared fields and methods into each class.',
      trouble: 'A mistake in the shared part must be repaired in every copy, and one is always forgotten.',
      idea: '`extends` says: **everything from there, plus this**. `super(…)` lets the upper class **build its part first**.',
      like: [
        ['house', 'The house that stands already', '`class Animal`'],
        ['layers', 'The flat on top', '`class Dog extends Animal`'],
        ['hammer', 'The house is built first', '`super(name)`'],
      ],
      terms: [
        ['To inherit', 'A class gets the fields and methods of another one.'],
        ['super', 'In a constructor: run the constructor of the upper class.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-story-house', caption: 'Try to begin with the flat on the roof.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'A house that is fine as it is, and one more flat with a few rooms of its own.'],
        ['Must I build stairs and pipes again?', 'No. They are there. The flat uses those of the house.'],
        ['What if I copied the house and added the flat to the copy?', 'Then there are two sets of pipes. If one is wrong, I must repair the other one as well, and must think of it.'],
        ['Can I begin with the flat?', 'No. Without a house there is nothing to stand on. First the lower part, then mine.'],
        ['How do I say this about classes?', '“A dog is an animal, plus something.” All that an animal has, a dog has, too.'],
        ['What are the words for it?', '**`extends`** says what to build on. **`super(…)`** lets the class above do its part first.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-super', caption: 'Watch this: empty at first, then the dog.' },
    { t: 'syntax', id: 'extend', title: 'Take over, and add' },
    {
      t: 'recipe',
      title: 'How to build on a class',
      steps: [
        ['Say the sentence “a dog is an animal”.', 'If it sounds wrong, do not use `extends`.'],
        ['Write `class Dog extends Animal`.', 'The methods of Animal are found through the chain.'],
        ['Need your own constructor? Call `super(…)` first.', 'It makes the object. Before that there is no `this`.'],
        ['Then set the fields that are new.', 'The upper class has done its part already.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'No constructor of its own',
      goal: 'Where does the name Rex go?',
      lab: 'no-constructor',
      rows: [
        { do: '`new Dog("Rex")`: Dog has no constructor, so one is added that passes everything on.' },
        { do: 'Animal’s constructor runs with “Rex”.', now: { 'd.name': 'Rex' } },
        { do: 'Now the fields of Dog are set.', now: { 'd.name': 'Rex', 'd.legs': '4' } },
        { do: 'Print both.', now: { 'd.name': 'Rex', 'd.legs': '4' }, out: 'Rex 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A dog called Moti',
          ask: 'What happens first when `new Dog("Moti")` runs?',
          algo: 'pl-js-cls-super',
          input: { w: 'Moti' },
          answer: '`Animal` sets the name. Then Dog adds the 4 legs.',
        },
        {
          title: 'A bicycle knows its wheels',
          ask: '`Vehicle` takes the number of wheels. `Bike` extends it. Why should `new Bike()` need no argument?',
          work: [
            'Every bike has 2 wheels, so the caller should not have to say it.',
            'The constructor of `Bike` takes nothing, but calls `super(2)`.',
            '`Vehicle` stores the 2, as it does for all vehicles.',
          ],
          answer: '`constructor() { super(2); }`. The lower class may know what the upper one asks for.',
        },
        {
          title: 'Is it one, or does it have one?',
          ask: 'School bus and bus. Car and engine. Which pair fits `extends`?',
          work: [
            '“A school bus is a bus.” That is true, and it can do all a bus can.',
            '“A car is an engine.” That is wrong. A car has one.',
            'What it has is a field: `this.engine = new Engine()`.',
          ],
          answer: 'Only the school bus.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Errors of your own', '`class NotFound extends Error {}`: `catch` can tell it from other errors.'],
        ['Elements for web pages', 'Your own page element is a class that extends `HTMLElement`.'],
      ],
      avoid: [
        'A cart **has** a price list, it **is** not one. Then keep the list in a field of the cart.',
      ],
    },
    { t: 'breakit', id: 'this-first', title: 'A dog with a name', say: 'It should print Rex 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing a constructor and forgetting `super()`.', 'A ReferenceError as soon as the object is made.', 'Call it first, with what the upper class needs.'],
        ['Forgetting an argument: `super()` for `super(name)`.', 'No error. The name is `undefined`.', 'Look at what the upper constructor takes.'],
      ],
      points: [
        '`extends`: all from above, plus what is new.',
        '`super(…)` comes before `this`.',
        'Without a constructor, all arguments are passed on.',
        'Use it only where “is a” is true.',
      ],
    },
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
    {
      t: 'start',
      title: 'The same order, done differently',
      scene: 'You say “Say hello” to a dog, a cat and a duck. Each obeys in its own way. You need not know which animal it is.',
      before: 'Without this, you write `if (kind === "dog") … else if (kind === "cat") …` wherever an animal is used.',
      trouble: 'A new animal means a new branch in every one of those places.',
      idea: 'Each class writes **its own version** of the method. The call is always the same, and the **object decides** which one runs.',
      like: [
        ['loud', 'The order: “Say hello”', '`pet.hi()`'],
        ['person', 'Each one does it its own way', '`hi()` in each class'],
        ['plus', 'First as usual, then a bit more', '`super.hi() + ", wuff"`'],
      ],
      terms: [
        ['To override', 'To write a method again in a lower class. It is found first.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-story-hello', caption: 'The same order for all of them. Put the animals in another row.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to say to the animals?', 'One order for all: say hello. I don’t want to think about who is standing there.'],
        ['Who knows how a duck says hello?', 'The duck. I don’t have to know.'],
        ['What if I had to know?', 'Then I would ask at each animal: are you a dog? a cat? And at each new kind I would have to change my text.'],
        ['Where should the difference be written, then?', 'With each kind. The dog’s way stands with the dog, and my order stays the same.'],
        ['What if a kind has nothing special?', 'Then it does it the usual way, as written for all animals.'],
        ['How does a class write its own way?', 'With a method of the **same name**. The search begins at the object, so its own version is found first. This is called **overriding**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-override', caption: 'Then make a Cat. It has no hi of its own.' },
    { t: 'syntax', id: 'replace', title: 'Replace, or add to it' },
    {
      t: 'recipe',
      title: 'Replace it, or add to it?',
      steps: [
        ['Give the method the same name as above.', 'The search starts at the object’s own class, so yours is found first.'],
        ['Should the old one still do its work? Call `super.hi()`.', 'You need not write it a second time.'],
        ['Add yours before or after it.', 'The order decides what the user sees.'],
        ['Give back the same kind of value.', 'Whoever calls it does not know which version runs.'],
      ],
    },
    {
      t: 'lab',
      id: 'from-above',
      title: 'Called from above',
      ask: {
        q: 'What is printed?',
        options: ['I am a pet', 'I am a dog', 'An error'],
        miss: ['hi is written in Animal, but this is a Dog.', '', 'Both methods exist.'],
        answer: 1,
        why: 'this.kind() starts its search at the object, and Dog has a kind of its own.',
      },
    },
    {
      t: 'worked',
      title: 'Which kind is asked?',
      goal: 'hi stands in Animal. It calls kind, which exists twice.',
      lab: 'from-above',
      rows: [
        { do: '`new Dog().hi()`: Dog has no hi, so the one of Animal runs.', now: { this: 'a Dog' } },
        { do: 'In it stands `this.kind()`. `this` is still the dog.', now: { this: 'a Dog' } },
        { do: 'The search begins at Dog, and there is a kind.', now: { this: 'a Dog', 'this.kind()': 'a dog' } },
        { do: 'Put together and print.', now: { this: 'a Dog', 'this.kind()': 'a dog' }, out: 'I am a dog' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A cat without a hi',
          ask: 'Now x is a Cat. Its class is empty. What does `x.hi()` say?',
          algo: 'pl-js-cls-override',
          input: { c: 'Cat' },
          answer: 'Hi. What a class does not write itself, it gets from above.',
        },
        {
          title: 'A price in three steps',
          ask: '`Price` has `total()`, which gives 100. `Sale` extends it and takes 10 off `super.total()`. `Happy` extends `Sale` and halves `super.total()`. What does a `Happy` cost?',
          work: [
            '`Happy` asks one class up: `Sale`.',
            '`Sale` asks one class up: `Price` says 100. Take 10 off: 90.',
            '`Happy` gets the 90 and halves it.',
          ],
          answer: '45. Each class only knows the one above it.',
        },
        {
          title: 'One line for a whole row',
          ask: '`pets` holds a Dog, a Cat and a Dog. What does `pets.map((p) => p.hi())` give?',
          work: [
            'The line asks each one the same question.',
            'A Dog answers with its own version, the Cat with the one from above.',
            'There is no `if` in this line. A new animal needs no change here.',
          ],
          answer: "`[ 'Hi, wuff', 'Hi', 'Hi, wuff' ]`",
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['`toString`', 'Every object has one. Write your own, and `String(dog)` shows a name.'],
        ['Drawing shapes', 'Circle and square each have a `draw()`. The page calls it on all of them.'],
      ],
      avoid: [
        'The classes stand four or five deep. Nobody finds out any more which version runs.',
      ],
    },
    { t: 'breakit', id: 'itself', title: 'Two sounds', say: 'It should print Hi, wuff.' },
    {
      t: 'recap',
      mistakes: [
        ['Mistyping the name: `tostring`.', 'No error. The old version runs.', 'If your version is never called, compare the names letter by letter.'],
        ['Forgetting the `return` when you use `super.hi()`.', 'The caller gets `undefined`.', '`return super.hi() + …`'],
      ],
      points: [
        'The same name in a lower class wins.',
        '`super.hi()` calls the version above, with the same `this`.',
        '`this.kind()` always starts at the object itself.',
        'The caller need not know the class.',
      ],
    },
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
    {
      t: 'start',
      title: 'The cash box behind the counter',
      scene: 'In a shop, the cash box stands behind the counter. Customers ask for the price and pay. Nobody reaches into the box, so the sum is always right.',
      before: 'Without private fields, people wrote an underscore: `_size`. It means “please do not touch”.',
      trouble: 'Nothing stops anybody. One line somewhere sets the balance to -5, and you search for hours.',
      idea: '**`#`** makes a field that **only the class itself** can see. **`static`** makes one that belongs to the class, **not to each object**.',
      like: [
        ['lock', 'The cash box', '`#size`'],
        ['eye', 'The display shows the sum', '`get size()`'],
        ['shop', 'One counter for the whole shop', '`static made`'],
      ],
      terms: [
        ['Private', 'Can be read and written only by code inside the class.'],
        ['Static', 'Belongs to the class itself. It exists once.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-story-cash', caption: 'Somebody reaches into the open box. Then put it behind the counter.' },
    {
      t: 'reason',
      steps: [
        ['What must always be true about the cash box?', 'The sum in it is what was paid in, less what was paid out. It is never below 0.'],
        ['Who could break that?', 'Anybody who can reach in. It need not be a thief. One careless hand is enough.'],
        ['Can I ask everybody to be careful?', 'I can write “please do not touch” on it. That holds until the first one forgets.'],
        ['What if only one person can reach it?', 'Then each payment goes over the counter. If the sum is wrong, I know where to look.'],
        ['May the others know how much is in it?', 'Yes, looking does no harm. A display shows the sum, and nobody can change it there.'],
        ['How do I build such a counter?', 'With **`#`** before the name, the field can be seen only inside the class. A getter is the display. And what belongs to the whole shop, once, is **`static`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-js-cls-private', caption: 'made is there once, #size in each cup.' },
    { t: 'syntax', id: 'marks', title: 'Two marks in front of a name' },
    {
      t: 'recipe',
      title: 'How to protect a value',
      steps: [
        ['Declare it at the top: `#size;`.', 'Without this line, `this.#size` is a SyntaxError.'],
        ['Change it only in methods, and check there.', 'No wrong value can come in by another way.'],
        ['Let others read it with a getter.', 'They see it, but they cannot write it.'],
        ['Does it count for all objects together? Make it `static`.', 'Call it on the class: `Cup.made`.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Tickets with a number',
      goal: 'The class remembers which number comes next.',
      lab: 'numbers',
      rows: [
        { do: '`next` belongs to the class. It starts at 1.', now: { 'Ticket.next': '1' } },
        { do: 'The first ticket takes 1, then `next` goes up.', now: { 'a.id': '1', 'Ticket.next': '2' } },
        { do: 'The second one takes 2.', now: { 'a.id': '1', 'b.id': '2', 'Ticket.next': '3' } },
        { do: 'Print the number of b.', now: { 'b.id': '2', 'Ticket.next': '3' }, out: '2' },
        { do: 'Print the number that comes next.', now: { 'b.id': '2', 'Ticket.next': '3' }, out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A cup of 80',
          ask: 'The first cup has the size 80. What is printed?',
          algo: 'pl-js-cls-private',
          input: { n: '80' },
          answer: '`2 40 undefined`. Two cups were made, half of 80 is 40, and there is no field `size` outside.',
        },
        {
          title: 'People at a gate',
          ask: 'A `Gate` has `#count`, a method `pass()` and a getter `count`. Two people pass. Then somebody writes `gate.count = 100`. What does `gate.count` say?',
          work: [
            'Each `pass()` raises `#count` by one: 2.',
            '`count` has a getter and no setter, so nothing is stored.',
            'In strict mode, the line is a TypeError. Otherwise nothing happens at all.',
          ],
          answer: 'Still 2.',
        },
        {
          title: 'In through the back door?',
          ask: 'Outside of the class, somebody writes `a["#size"]`. Do they get the size?',
          work: [
            'In square brackets stands an ordinary text.',
            'It asks for a normal field whose name begins with that sign.',
            'Such a field does not exist. The private one is something else.',
          ],
          answer: 'No, only `undefined`. There is no way in from outside.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Balances and codes', 'Every change goes through a method that checks it.'],
        ['Helpers of a class', '`Array.isArray` and `Date.now` are static: you need no object for them.'],
      ],
      avoid: [
        'Plain data without rules. Hiding it only makes it longer to read.',
        'Real secrets such as passwords. `#` protects from mistakes, not from someone who can read the file.',
      ],
    },
    { t: 'breakit', id: 'whose', title: 'How many cups?', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `cup.#size` outside the class.', 'A SyntaxError: the program does not even start.', 'Add a getter or a method.'],
        ['Turning such an object into JSON.', 'The private field is missing.', 'Give the class a `toJSON()` if it should be there.'],
      ],
      points: [
        '`#name`: only code in the class sees it.',
        'A getter without a setter: others may read only.',
        '`static`: once, on the class.',
        'Lower classes do not see the `#` fields either.',
      ],
    },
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
