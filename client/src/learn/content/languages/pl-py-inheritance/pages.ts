import type { Page } from '@/learn/types'

/* Inheritance: the shared words. The Python is in in/python.ts. */

const up: Page = {
  id: 'up',
  title: 'One class made from another',
  summary: 'What the child does not have, the parent answers.',
  blocks: [
    { t: 'viz', algo: 'pl-py-inh-up', caption: 'Try bark, eat and fly, too.' },
    { t: 'syntax', id: 'child', title: 'The parent in brackets' },
    {
      t: 'lab',
      id: 'which-name',
      title: 'Which name is used?',
      ask: {
        q: 'hello is in Animal. What does it print for a Dog?',
        options: ['I am a thing', 'I am a dog', 'AttributeError'],
        miss: ['self is a Dog, and the search for kind begins at Dog.', '', 'Both classes have a kind.'],
        answer: 1,
        why: 'Even inside a method of the parent, self.kind starts the search at the class of the object.',
      },
    },
    { t: 'breakit', id: 'lost-method', title: 'A cat', say: 'It should print Mia.' },
    {
      t: 'make',
      id: 'shapes',
      title: 'All shapes in one list',
      task: 'Write `Square` and `Circle`, both made from `Shape`. Each has its own `area()`; `describe()` stands only **once**, in Shape. Print each shape with its area, one decimal.',
      tests: [
        { input: 'square 3\ncircle 1\n', output: 'Square 9.0\nCircle 3.1\n' },
        { input: 'circle 2\n', output: 'Circle 12.6\n' },
      ],
      hints: ['In Shape: `return f"{type(self).__name__} {self.area():.1f}"`.', 'Square and Circle only need `area(self)`.', '`self.area()` in Shape finds the area of the child.'],
      slips: [
        { id: 'parent-name', out: ['Shape 9.0\nShape 3.1\n', 'Shape 12.6\n'], say: 'Every one is called Shape. Ask the object for its class: type(self).__name__.' },
        { id: 'round-edge', out: ['Square 9.0\nCircle 6.3\n', 'Circle 12.6\n'], say: 'That is the length around the circle. Its area is pi · r · r. For 2, both are the same.' },
      ],
    },
    { t: 'check', ids: ['in-up-first', 'in-up-object', 'in-up-word'] },
    {
      t: 'deeper',
      title: 'Looking up in detail',
      blocks: [
        {
          t: 'md',
          md: `Attributes and methods are found in the same way: the object, its class, then up. A method with the same name in the child **overrides** the one above.

\`type(d)\` is the class of the object, \`Dog.__bases__\` its parents, and \`Dog.__mro__\` the whole way up.

Overriding should keep the promise of the parent: whoever works with an Animal must be able to work with a Dog. If the child needs other arguments, it is probably no real child.

Read more: [Inheritance](https://docs.python.org/3/tutorial/classes.html#inheritance). Lutz, *Learning Python*, part VI. Ramalho, *Fluent Python*, chapter 14.`,
        },
      ],
    },
  ],
}

const sup: Page = {
  id: 'super',
  title: 'super(): not instead, but as well',
  summary: 'Add to what the parent does.',
  blocks: [
    { t: 'viz', algo: 'pl-py-inh-super', caption: 'Two methods, one object.' },
    { t: 'syntax', id: 'super', title: 'Ask the parent' },
    {
      t: 'lab',
      id: 'more',
      title: 'A little more',
      ask: {
        q: 'What is printed?',
        options: ['Hello, class!', 'Hello', 'class!'],
        miss: ['', 'The child adds something to it.', 'super().greet() brings the first part.'],
        answer: 0,
        why: 'The child takes the answer of the parent and adds its own part.',
      },
    },
    { t: 'breakit', id: 'no-super', title: 'A student with a name', say: 'It should print Om 9.' },
    { t: 'arrange', id: 'savings', title: 'An account with interest', goal: 'Savings is an Account that also knows its interest. It prints 100 5.' },
    {
      t: 'make',
      id: 'loud-list',
      title: 'A list that only takes numbers',
      task: 'Write `Marks`, made from **list**. `append(x)` takes only 0 to 100, and says `refused x` for others. Everything else stays as it is.',
      tests: [
        { input: '80 120 -5 91\n', output: 'refused 120\nrefused -5\n[80, 91] 171\n' },
        { input: '0 100\n', output: '[0, 100] 100\n' },
      ],
      hints: ['`class Marks(list):` with one method, append.', 'If x is good: `super().append(x)`.', '`self.append(x)` would call your own method again, without end.'],
      slips: [
        { id: 'all-in', out: ['refused 120\nrefused -5\n[80, 120, -5, 91] 286\n', '[0, 100] 100\n'], say: 'It says refused, and takes them all the same. Leave the method after refusing.' },
        { id: 'edges', out: ['refused 120\nrefused -5\n[80, 91] 171\n', 'refused 0\nrefused 100\n[] 0\n'], say: '0 and 100 are good marks, too. Look at your comparison.' },
      ],
    },
    { t: 'check', ids: ['in-su-self', 'in-su-order', 'in-su-none'] },
    {
      t: 'deeper',
      title: 'Careful with list and dict as parents',
      blocks: [
        {
          t: 'md',
          md: `The built-in types do not call your methods from their own. \`marks.extend([500])\` does **not** go through your append, and 500 is in.

For a list or dict that really checks everything, derive from \`collections.UserList\` or \`UserDict\`, or keep a list inside.

\`super()\` without arguments works only inside a class. In old code you will see \`super(Teacher, self)\`: the same thing, spelled out.

Read more: [super](https://docs.python.org/3/library/functions.html#super). Ramalho, *Fluent Python*, chapter 14, on subclassing built-in types. Beazley and Jones, *Python Cookbook*, recipe 8.7.`,
        },
      ],
    },
  ],
}

const mro: Page = {
  id: 'order',
  title: 'Two parents: who comes first?',
  summary: 'Python makes one line out of the family tree.',
  blocks: [
    { t: 'viz', algo: 'pl-py-inh-mro', caption: 'B does not even know C, and still hands over to it.' },
    { t: 'syntax', id: 'two', title: 'Several parents' },
    {
      t: 'lab',
      id: 'left-first',
      title: 'Both can speak',
      ask: {
        q: 'What is printed?',
        options: ['quack', 'splash', 'TypeError'],
        miss: ['', 'Look at the order in the brackets.', 'Two parents with the same method are allowed.'],
        answer: 0,
        why: 'The parents are asked from left to right, as they stand in the brackets.',
      },
    },
    { t: 'breakit', id: 'wrong-side', title: 'A list that shouts', say: 'It should print A NICE LIST.' },
    {
      t: 'make',
      id: 'mixins',
      title: 'Small parts to mix in',
      task: 'Write two small classes: `Upper`, whose `text()` makes the next text in line **big**, and `Stars`, whose `text()` puts `*` around it. Then Title gets both and prints.',
      tests: [
        { input: 'hello\n', output: '*HELLO*\nStars Upper Plain\n' },
        { input: 'ab cd\n', output: '*AB CD*\nStars Upper Plain\n' },
      ],
      hints: ['Both begin with `super().text()`, the next one in line.', 'Upper: `return super().text().upper()`.', '`class Title(Stars, Upper, Plain)`: the last one has the real text.'],
      slips: [
        { id: 'one-only', out: ['*hello*\nStars Upper Plain\n', '*ab cd*\nStars Upper Plain\n'], say: 'The letters are still small. Stars has asked Plain directly and jumped over Upper.' },
        { id: 'other-order', out: ['*HELLO*\nUpper Stars Plain\n', '*AB CD*\nUpper Stars Plain\n'], say: 'The text is right, but the line is Upper, Stars, Plain. Stars should come first.' },
      ],
    },
    { t: 'check', ids: ['in-mr-line', 'in-mr-next', 'in-mr-mixin'] },
    {
      t: 'deeper',
      title: 'How the line is made',
      blocks: [
        {
          t: 'md',
          md: `The rule is called **C3**: a child stands before its parents, parents keep the order of the brackets, and each class comes once. If no line can do all this, Python refuses the class with a TypeError.

For \`super()\` to work with several parents, every class must take part: call super() and pass on the arguments it does not know, with \`**kwargs\`.

Use several parents for small **mixins** with one job each. Big family trees are hard to follow.

Read more: [The Python 2.3 Method Resolution Order](https://docs.python.org/3/howto/mro.html), still the best text on it. Ramalho, *Fluent Python*, chapter 14. Beazley and Jones, *Python Cookbook*, recipe 8.18.`,
        },
      ],
    },
  ],
}

const has: Page = {
  id: 'has',
  title: 'Is a, or has a?',
  summary: 'Often it is better to keep an object than to be one.',
  blocks: [
    { t: 'viz', algo: 'pl-py-inh-has', caption: 'Look at the arrow from the car to the engine.' },
    { t: 'syntax', id: 'ask', title: 'Ask what something is' },
    {
      t: 'lab',
      id: 'bool-int',
      title: 'A surprise',
      ask: {
        q: 'What is printed?',
        options: ['True 2', 'False 2', 'False, then an error'],
        miss: ['', 'bool is made from int.', 'True can be added, as an int with the value 1.'],
        answer: 0,
        why: 'In Python, bool is a child of int. True behaves like 1.',
      },
    },
    { t: 'breakit', id: 'type-is', title: 'Feed the dogs', say: 'It should print 2: a puppy is a dog, too.' },
    { t: 'arrange', id: 'stack', title: 'A stack has a list', goal: 'A stack with only push and pop. It prints 2.' },
    {
      t: 'make',
      id: 'playlist',
      title: 'A player with a queue',
      task: 'Write `Player`. It **has** a deque. `add x` puts a song at the end, `next` plays the first one, or prints `silence` if there is none.',
      tests: [
        { input: 'add lahar\nadd safar\nnext\nnext\nnext\n', output: 'lahar\nsafar\nsilence\n' },
        { input: 'next\nadd dhun\nnext\n', output: 'silence\ndhun\n' },
      ],
      hints: ['`self._songs = deque()` in __init__.', '`add` is `self._songs.append(song)`.', '`return self._songs.popleft() if self._songs else "silence"`.'],
      slips: [
        { id: 'last-first', out: ['safar\nlahar\nsilence\n', 'silence\ndhun\n'], say: 'The last song came first. Take from the front.' },
        { id: 'stays', out: ['lahar\nlahar\nlahar\n', 'silence\ndhun\n'], say: 'It plays the same song for ever. Take it out of the queue as well.' },
      ],
    },
    { t: 'check', ids: ['in-ha-which', 'in-ha-isinstance', 'in-ha-why'] },
    {
      t: 'deeper',
      title: 'Why people prefer "has a"',
      blocks: [
        {
          t: 'md',
          md: `A Stack made **from** list inherits insert, sort and sixty more, and anybody can put something into the middle. A Stack that **has** a list offers only what it should.

And parts can be exchanged: in a test, the car gets a pretend engine.

Test for the kind with isinstance as rarely as possible. A row of \`if isinstance(…)\` often means that a method is missing in the classes.

Read more: Gamma and others, *Design Patterns*, chapter 1: "Favor object composition over class inheritance". Ramalho, *Fluent Python*, chapter 14, on coping with inheritance. [isinstance](https://docs.python.org/3/library/functions.html#isinstance).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [up, sup, mro, has]
