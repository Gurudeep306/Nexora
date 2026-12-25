import type { Page } from '@/learn/types'

/* Inheritance: the shared words. The Python is in in/python.ts. */

const up: Page = {
  id: 'up',
  title: 'One class made from another',
  summary: 'What the child does not have, the parent answers.',
  blocks: [
    {
      t: 'start',
      title: 'Say only what differs',
      scene: 'A square and a circle both have a name and an area, and both are shown in the same way. Only the way to the area differs.',
      before: 'Without inheritance, you write two classes and copy the lines that are the same.',
      trouble: 'When you change one copy, you forget the other. With ten shapes, there are ten places to change.',
      idea: 'A **child** class takes everything from its **parent**. In the child you write only what is new or different.',
      like: [
        ['book', 'The rules for all shapes', 'the **parent**'],
        ['note', 'One extra page for circles', 'the **child**'],
        ['eye', 'First your page, then the book', 'how Python **looks**'],
      ],
      but: 'A child in real life gets something from both parents. Here, a child class takes over all of it.',
      terms: [
        ['Parent', 'The class that stands in the brackets. Also called base class or superclass.'],
        ['Child', 'The class made from it. Also called subclass.'],
        ['Override', 'To write a method again in the child, so that it hides the parent’s.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-story-rules', caption: 'Look for “area”. It stands in both places.' },
    {
      t: 'reason',
      steps: [
        ['What do a circle and a square share?', 'A name, a colour, and the way they are shown. Those lines would be the same twice.'],
        ['What happens to lines that stand twice?', 'One day one of them is changed and the other is not. Then they disagree.'],
        ['So where should they stand?', 'Once, in a place for all shapes. A circle must be able to point there.'],
        ['And what is special about a circle?', 'How to work out its area. Only that stands with the circle.'],
        ['Something stands in both. Which one counts?', 'The nearer one. I look at the circle first, and go up only if I find nothing.'],
        ['What is this pointing upwards called?', '**Inheritance**: `class Circle(Shape)`. Writing something of your own over it is called **overriding**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-up', caption: 'Try bark, eat and fly, too.' },
    { t: 'syntax', id: 'child', title: 'The parent in brackets' },
    {
      t: 'recipe',
      title: 'How to build a family, and why',
      steps: [
        ['Write what is the same into the parent.', 'One place to read, one place to change.'],
        ['Name the parent in brackets: `class Circle(Shape):`.', 'From now on, missing names are looked up there.'],
        ['In the child, write only what differs.', 'Every line now says something new.'],
        ['Test with “is a”: a circle **is a** shape.', 'If the sentence is wrong, so is the parent.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another method, step by step',
      goal: 'Now the dog should bark. How far up must Python go?',
      algo: 'pl-py-inh-up',
      input: { m: 'bark' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Bus and car',
          ask: 'Both have wheels and can drive. A bus also has stops. What goes where?',
          work: ['Wheels and driving are the same: into the parent, `Vehicle`.', 'The stops are only for the bus: into `Bus(Vehicle)`.', '`Car(Vehicle)` may even be empty: `pass`.'],
          answer: 'One parent with the shared things, and two short children.',
        },
        {
          title: 'Who is asked from inside?',
          ask: '`Shape.show` prints `self.area()`. You call it on a circle. Which `area` runs?',
          work: ['`show` is found in the parent.', 'But `self` is still the circle. So the search for `area` begins at the circle.'],
          answer: 'The circle’s. The parent can use what only the children know.',
        },
        {
          title: 'No such thing',
          ask: 'Ask the dog to fly. Where does Python look?',
          algo: 'pl-py-inh-up',
          input: { m: 'fly' },
          answer: 'In Dog, in Animal, and at last in `object`. Then there is an `AttributeError`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Your own errors', '`class TooOld(Exception):` gets everything an error needs.'],
        ['Frameworks', 'In a unittest, you write a child of `TestCase` and only add your tests.'],
        ['Variants of one thing', 'Shapes, kinds of accounts, figures in a game.'],
      ],
      avoid: [
        'You only want to use some code of another class. Keep an object of it instead.',
        'There is only one kind. A family of one needs no parent.',
      ],
    },
    { t: 'breakit', id: 'lost-method', title: 'A cat', say: 'It should print Mia.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the brackets: `class Dog:`.', '`AttributeError` for everything the parent has.', '`class Dog(Animal):`'],
        ['Overriding a method with one letter wrong.', 'The parent’s method runs, and no error.', 'Compare the names. Since Python 3.12, `@override` lets a checker do it.'],
      ],
      points: [
        'Python looks in the object, in its class, then in the parents.',
        'The first one found is used.',
        '`self` stays the child, also inside the parent’s methods.',
      ],
    },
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
  title: 'super(): add to it',
  summary: 'Add to what the parent does.',
  blocks: [
    {
      t: 'start',
      title: 'Do what the parent does, and one thing more',
      scene: 'The recipe for lemon cake says: “Make the basic cake. Then add lemon.” Nobody writes the basic cake down a second time.',
      before: 'You copy the lines of the parent into the child, and add yours.',
      trouble: 'When the parent changes, the copy stays old. The child then does it the way it was last year.',
      idea: '`super()` means “the version above me”. You call it, and then add your own part.',
      like: [
        ['book', '“See the basic cake, page 10”', '`super().__init__(…)`'],
        ['plus', 'Then add lemon', 'your own lines after it'],
        ['box', 'It is all one cake', '`self`, the same object in both methods'],
      ],
      terms: [
        ['`super()`', 'Gives access to the methods of the next class up, for the same object.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-story-cake', caption: 'How many bowls are there?' },
    {
      t: 'reason',
      steps: [
        ['What do I want in my child class?', 'Everything the parent does, and one thing more.'],
        ['If I write the method again, what happens to the old one?', 'Python finds mine first, and stops. The one of the parent doesn’t run at all.'],
        ['Should I copy its lines, then?', 'No. If the parent changes, my copy stays old.'],
        ['What do I need instead?', 'A way to say: “now do it as the one above me does”. Then I add my own part.'],
        ['On which object does that work?', 'On the same one. It is one cake in one bowl, and two recipes put something in.'],
        ['How do I write it?', '`super().__init__(name)`. **`super()`** means: the next one above, for this same object.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-super', caption: 'Two methods, one object.' },
    { t: 'syntax', id: 'super', title: 'Ask the parent' },
    {
      t: 'recipe',
      title: 'How to add to a method, and why',
      steps: [
        ['Write the method with the same name in the child.', 'It now hides the one above.'],
        ['Call `super().…` with what the parent needs.', 'The parent does its own work, and you copy nothing.'],
        ['In `__init__`, do this first.', 'After it, all values of the parent are there.'],
        ['If the parent gives something back, take it and return it.', 'Otherwise the answer is lost.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another teacher, step by step',
      goal: 'Who writes which value into Leo’s object?',
      algo: 'pl-py-inh-super',
      input: { n: 'Leo', s: 'music' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A savings account',
          ask: '`Account.pay(n)` adds n and writes a line in the book. A savings account also gives 1 rupee extra. How?',
          work: ['Call the old way first: `super().pay(n)`. It adds and writes the line.', 'Then your own line: `self.money += 1`.'],
          answer: 'Two lines. The book is still written by the parent.',
        },
        {
          title: 'A polite greeting',
          ask: '`Person.hello()` returns “I am Asha”. A teacher should add “, your teacher”. What must you not forget?',
          work: ['`super().hello()` gives a text back.', 'Without a name for it, that text is lost.', '`return super().hello() + ", your teacher"`'],
          answer: 'The `return`. Take what the parent gives, and hand it on.',
        },
        {
          title: 'Short names',
          ask: 'Make a teacher Om for art. In which order are the values set?',
          algo: 'pl-py-inh-super',
          input: { n: 'Om', s: 'art' },
          answer: 'First name, by `Person`. Then subject, by `Teacher`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Your own `__init__` in a child', 'The most common use of all.'],
        ['Your own error with more details', '`super().__init__(message)`, then keep the extra value.'],
        ['Doing something before or after', 'Write a line to a log, then let the parent go on.'],
      ],
      avoid: [
        'The child has nothing to add. Then don’t write the method at all.',
        'The child does something quite different. Then replace it, without super.',
      ],
    },
    { t: 'breakit', id: 'no-super', title: 'A student with a name', say: 'It should print Om 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the brackets: `super.greet()`.', '`AttributeError: type object \'super\' has no attribute \'greet\'`', '`super().greet()`'],
        ['Passing self along: `super().__init__(self, name)`.', '`TypeError`: one argument too many.', 'super already knows the object.'],
      ],
      points: [
        '`super().method()` runs the version above you.',
        'Both work on the same `self`.',
        'If the child has its own `__init__`, the parent’s no longer runs by itself.',
      ],
    },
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
  title: 'Two parents: who is first?',
  summary: 'Python puts the family in one line.',
  blocks: [
    {
      t: 'start',
      title: 'Who is asked first?',
      scene: 'A form goes through an office: first the desk for stamps, then the one for signatures, then the archive. Each desk does its part and passes it on.',
      before: 'You write a class for each mixture: with stars, in capitals, with both.',
      trouble: 'Three small abilities already make seven mixtures, and each has copied lines.',
      idea: 'With several parents, Python puts all classes in **one line**. `super()` passes the call on to the next in line.',
      like: [
        ['people', 'The desks in their order', 'the **MRO**'],
        ['stamp', 'One desk with one small job', 'a **mixin**'],
        ['route', '“Pass it on”', '`super()`'],
      ],
      terms: [
        ['MRO', 'Method resolution order: the line in which Python looks through the classes.'],
        ['Mixin', 'A small class with one ability, made to be mixed in with others.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-story-office', caption: 'Does a desk know who comes next?' },
    {
      t: 'reason',
      steps: [
        ['I want small abilities that can be mixed. What is the problem?', 'If each mixture is a class of its own, three abilities already need seven.'],
        ['What if a class could have several parents?', 'Then I pick what I need: `class Title(Stars, Upper, Text)`.'],
        ['Two parents have the same method. Which one runs?', 'There must be an order, and it has to be clear before anything runs.'],
        ['What would be a good order?', 'Children before their parents, and from left to right. Everyone stands in the line exactly once.'],
        ['How do all of them get their turn?', 'Each one does its part and says “pass it on”. The next in line may even be a class it has never heard of.'],
        ['What is the line called?', 'The **MRO**, the method resolution order. And `super()` really means: the next one in this line.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-mro', caption: 'B does not even know C, and still hands over to it.' },
    { t: 'syntax', id: 'two', title: 'Several parents' },
    {
      t: 'recipe',
      title: 'How to use several parents, and why',
      steps: [
        ['Put the main class last, and the small ones before it.', 'Those further left are asked first.'],
        ['In each method, call `super()`.', 'Otherwise the line ends there.'],
        ['Look at the line with `Title.__mro__`.', 'You see the order instead of guessing it.'],
        ['Keep each mixin to one job.', 'Then you can combine them freely.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Starting from B',
      goal: 'The object is made from B now. Who is in the line?',
      algo: 'pl-py-inh-mro',
      input: { c: 'B' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Milk and sugar',
          ask: '`class Tea(Milk, Sugar, Drink)`. Each adds its word and passes on. In which order are the methods called?',
          work: ['The line is Tea, Milk, Sugar, Drink.', 'Each one calls `super()`, so the next has its turn.', 'Drink stands last, and doesn’t pass on.'],
          answer: 'Tea, Milk, Sugar, Drink. Swap the first two parents, and Sugar comes before Milk.',
        },
        {
          title: 'The desk that keeps it',
          ask: 'In the same class, `Milk` forgets to call `super()`. Who doesn’t get a turn?',
          work: ['Tea calls Milk.', 'Milk does its part and stops.', 'Sugar and Drink would come next.'],
          answer: 'Sugar and Drink. There is no error, so look for a missing `super()`.',
        },
        {
          title: 'The other parent',
          ask: 'Now the object is made from C. Who is in the line?',
          algo: 'pl-py-inh-mro',
          input: { c: 'C' },
          answer: 'C and A. B is not a parent of C, so it isn’t in the line.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A web server in the standard library', '`ThreadingHTTPServer` is `ThreadingMixIn` plus `HTTPServer`.'],
        ['Django’s pages', '`LoginRequiredMixin` stands on the left and checks first whether you are signed in.'],
      ],
      avoid: [
        'Two big classes that each want to be the main one. Keep one as a part.',
        'You need more than a minute to work out who is asked. Then it’s too much.',
      ],
    },
    { t: 'breakit', id: 'wrong-side', title: 'A list that shouts', say: 'It should print A NICE LIST.' },
    {
      t: 'recap',
      mistakes: [
        ['Naming a parent before its own child: `class C(A, B)`, where B is made from A.', '`TypeError: Cannot create a consistent method resolution order`', 'Put the child class first: `class C(B, A)`.'],
        ['Calling a parent by its name in one of the methods.', 'One class is left out or runs twice.', 'Use `super()` in all of them.'],
      ],
      points: [
        'The line is fixed when the class is made, and each class stands in it once.',
        'Children come before parents, left before right.',
        '`super()` means the next in line, not always your own parent.',
      ],
    },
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
  summary: 'Better to keep an object than to be one.',
  blocks: [
    {
      t: 'start',
      title: 'Is it one, or does it have one?',
      scene: 'A music player has a queue of songs. It is not a queue. Nobody should be able to push a song into the middle from behind.',
      before: 'You make the player a child of `list`, to get its methods.',
      trouble: 'It also gets `insert`, `sort` and `clear`. Anyone can now mix up the queue.',
      idea: 'Say the sentence aloud. “A dog **is an** animal”: inherit. “A car **has an** engine”: keep the engine as a value.',
      like: [
        ['car', 'The car', 'your **class**'],
        ['wrench', 'The engine inside it, which you can exchange', 'an **attribute**'],
        ['key', 'You turn the key, and the car asks the engine', 'a method that **hands on**'],
      ],
      terms: [
        ['Composition', 'Building an object from other objects that it keeps.'],
        ['`isinstance(x, C)`', 'Asks: is x made from C, or from a child of C?'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-story-player', caption: 'Which button is missing, and why is that good?' },
    {
      t: 'reason',
      steps: [
        ['What does the player need?', 'A row of songs: add one at the end, take one from the front.'],
        ['A list can do that. Why not make the player a kind of list?', 'Because it would get **everything** a list can do, also sorting it and clearing it.'],
        ['Is a player a list at all?', 'Say it aloud: “A player is a list of songs.” No. “A player **has** a list of songs.” Yes.'],
        ['How do I write “has”?', 'I keep the list as a value inside: `self._songs`.'],
        ['And how do others get to it?', 'Only through methods I write. Each one hands the work on to the list.'],
        ['What are the two ways called?', '“Is a” is **inheritance**. “Has a” is **composition**. If in doubt, take the second.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-inh-has', caption: 'Look at the arrow from the car to the engine.' },
    { t: 'syntax', id: 'ask', title: 'Ask what something is' },
    {
      t: 'recipe',
      title: 'How to decide, and why',
      steps: [
        ['Say both sentences: “is a” and “has a”.', 'Usually one of them sounds wrong.'],
        ['For “has a”, make the part in `__init__`: `self._songs = deque()`.', 'Each object gets its own part.'],
        ['Write only the methods that others need.', 'They can’t do anything that would break it.'],
        ['Inside these, pass the work to the part.', 'It already knows how.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another engine, step by step',
      goal: 'A car with an engine of 120. Who answers when you ask the car?',
      algo: 'pl-py-inh-has',
      input: { k: '120' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is a, or has a?',
          ask: 'Decide for each: a manager and an employee, a house and a door, a team and its players.',
          work: ['A manager **is an** employee: inherit.', 'A house is no door. It **has** one: a value.', 'A team is no player. It **has** a list of them.'],
          answer: 'One time inheritance, two times composition.',
        },
        {
          title: 'Another way to send',
          ask: 'A shop sends its bills by mail. Soon it should also be able to use SMS. How would you build it?',
          work: ['The shop **has a** sender: `self.sender = sender`.', 'To send, it calls `self.sender.send(text)`.', 'For SMS you hand in another object with a `send`.'],
          answer: 'The class `Shop` isn’t touched at all.',
        },
        {
          title: 'A small engine',
          ask: 'The engine has 10. Does the car have to know that?',
          algo: 'pl-py-inh-has',
          input: { k: '10' },
          answer: 'No. It only says “start” to the engine it has.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside Python itself', 'A `queue.Queue` has a deque. It isn’t one.'],
        ['Parts you want to exchange', 'In a test, put in a pretend engine.'],
        ['Several abilities at once', 'A car has an engine, a radio and four wheels.'],
      ],
      avoid: [
        'You would pass on nearly every method. Then it may really be a child.',
        'The part is one plain number. Then it needs no class of its own.',
      ],
    },
    { t: 'breakit', id: 'type-is', title: 'Feed the dogs', say: 'It should print 2: a puppy is a dog, too.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `isinstance(x, "Dog")` with quotes.', '`TypeError: isinstance() arg 2 must be a type…`', 'Give the class itself: `isinstance(x, Dog)`.'],
        ['Making a new part on each call instead of in `__init__`.', 'The songs from before are gone.', 'Make it once, and use `self._songs`.'],
      ],
      points: [
        '“Is a” means inherit, “has a” means keep.',
        'When in doubt, keep.',
        '`isinstance` says True for children too; `type(x) is C` doesn’t.',
      ],
    },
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
