import type { Page } from '@/learn/types'

/* Duck typing, abstract classes and protocols: the shared words. The Python is in in/python.ts. */

const duck: Page = {
  id: 'duck',
  title: 'What can you do?',
  summary: 'Any object with the right methods will do.',
  blocks: [
    {
      t: 'start',
      title: 'What it can do counts, not what it is called',
      scene: 'You need something to write with. A pencil, a pen or a piece of chalk: you don’t ask for its name. You ask whether it writes.',
      before: 'In some languages, a function accepts only objects of one named family.',
      trouble: 'A class that somebody else wrote isn’t in this family. It could do the job, but you may not hand it in.',
      idea: 'Python asks for no family. It looks for the **method** when it needs it. If the method is there, it runs.',
      like: [
        ['pencil', 'Anything that writes', 'an object with `write`'],
        ['question', '“Can you write?”', 'Python looks for the **method**'],
        ['loud', '“No.”', '`AttributeError`'],
      ],
      terms: [
        ['Duck typing', 'If it walks and quacks like a duck, it is good enough as a duck.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-pro-story-write', caption: 'Put the spoon first. When do you notice?' },
    {
      t: 'reason',
      steps: [
        ['What does my function need from the object?', 'One thing: that it can write. What else it can do is not my business.'],
        ['Should I ask what class it is?', 'Then I would have to list all the good ones. Tomorrow someone makes a new pen, and it isn’t on my list.'],
        ['So what should I ask?', 'Whether it can do the job. The shortest way to ask is: do it.'],
        ['And if it can’t?', 'Then there is an error, right there, and it says which method is missing.'],
        ['Why does this work without any preparation?', 'Because Python looks for a method only at the moment it is called, in whatever object is there.'],
        ['What is this way of thinking called?', '**Duck typing**. If it walks like a duck and quacks like a duck, it will do.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-pro-duck', caption: 'The class is never asked for.' },
    { t: 'syntax', id: 'duck', title: 'Just use it' },
    {
      t: 'recipe',
      title: 'How to write for any object, and why',
      steps: [
        ['Write down which methods you need. Usually it is one.', 'That is all you ask of the others.'],
        ['Call it, without asking for the class first.', 'A test would shut out things that work.'],
        ['Give your own classes the usual names, such as `write` or `close`.', 'Then they fit into code that is already there.'],
        ['If something doesn’t fit, let the error come.', 'It says exactly which method is missing.'],
      ],
    },
    {
      t: 'lab',
      id: 'fake-file',
      title: 'print to anything',
      ask: {
        q: 'Ear is no file. What happens?',
        options: ['It prints 2', 'TypeError: not a file', 'hi is printed'],
        miss: ['', 'print asks only for a method write, and Ear has one.', 'The text goes to the Ear, not to the screen.'],
        answer: 0,
        why: 'print calls file.write twice, once for hi and once for the line break. Ear has kept both.',
      },
    },
    {
      t: 'worked',
      title: 'Other things in the row',
      goal: 'Radio, Duck and Stone are asked to speak. Where does it stop?',
      algo: 'pl-py-pro-duck',
      input: { a: 'Radio, Duck, Stone' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Printing into a list',
          ask: '`print(x, file=f)` calls `f.write(…)`. Can f be an object of your own that collects texts in a list?',
          work: ['`print` doesn’t ask whether f is a file.', 'It calls `f.write(text)`.', 'Your class has a `write` that appends to its list.'],
          answer: 'Yes. That is how a test can look at what was printed.',
        },
        {
          title: 'Too strict',
          ask: '`def total(xs): if type(xs) is not list: raise TypeError`. Someone hands in a tuple with prices. What is wrong?',
          work: ['`sum(xs)` would work with a tuple, with a set, and with a generator.', 'The check refuses all of these.'],
          answer: 'The check. Leave it out: if something can’t be added up, `sum` says so.',
        },
        {
          title: 'Stone comes first',
          ask: 'The order is Stone, then Duck. Is the duck ever asked?',
          algo: 'pl-py-pro-duck',
          input: { a: 'Stone, Duck' },
          answer: 'No. The error at the stone ends the program.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Printing into anything', '`print(…, file=x)` needs only a `write`.'],
        ['Testing', 'A small pretend object takes the place of the real file.'],
        ['Several ways out', 'The same report as CSV, as text or on a web page.'],
      ],
      avoid: [
        'Two methods have the same name but do different things. `draw` a picture isn’t `draw` a card.',
        'In a large program, nobody knows any more what is needed. Write a Protocol.',
      ],
    },
    { t: 'breakit', id: 'too-strict', title: 'Only a list?', say: 'It should print 6 for the tuple.' },
    {
      t: 'recap',
      mistakes: [
        ['The method has another number of parameters.', '`TypeError: … takes 1 positional argument but 2 were given`', 'Same name isn’t enough. Same parameters too.'],
        ['Handing over the class instead of an object: `talk(Duck)`.', '`TypeError: … missing 1 required positional argument: \'self\'`', '`talk(Duck())`'],
      ],
      points: [
        'Python looks for the method, never for the family.',
        'It looks at the moment of the call.',
        'Ask for as little as you need.',
      ],
    },
    { t: 'arrange', id: 'loud', title: 'Something print can write to', goal: 'Loud stands in for a file and makes all letters big. It prints GOOD DAY.' },
    {
      t: 'make',
      id: 'exporters',
      title: 'Two ways to write it down',
      task: 'Write two classes, `Csv` and `Lines`, each with a method `write(rows)`. Csv joins each row with commas, Lines writes `name: mark`. The program does not know which one it has.',
      tests: [
        { input: 'csv\nasha 91\nom 70\n', output: 'asha,91\nom,70\n' },
        { input: 'lines\nasha 91\nom 70\n', output: 'asha: 91\nom: 70\n' },
      ],
      hints: ['No common parent is needed, only the same method name.', 'In Csv: `for row in rows: print(",".join(row))`.', 'In Lines: `for name, mark in rows:`.'],
      slips: [
        { id: 'same', out: ['asha,91\nom,70\n', 'asha,91\nom,70\n'], say: 'Both write commas. Lines should write a colon and a space.' },
        { id: 'first-only', out: ['asha,91\n', 'asha: 91\n'], say: 'Only the first row comes out. Go through all of them.' },
      ],
    },
    { t: 'check', ids: ['pr-du-what', 'pr-du-try', 'pr-du-known'] },
    {
      t: 'deeper',
      title: 'Asking first, or trying',
      blocks: [
        {
          t: 'md',
          md: `Two habits:

- **Look before you leap**: \`if hasattr(x, "speak"): x.speak()\`
- **Easier to ask forgiveness**: \`try: x.speak()\` and \`except AttributeError:\`

Python people prefer the second when it mostly works. But keep the try short: an AttributeError from somewhere deep inside speak would be swallowed, too.

Most of the time you need neither. Let the error come. It says clearly what is missing.

Read more: [duck-typing](https://docs.python.org/3/glossary.html#term-duck-typing) and [EAFP](https://docs.python.org/3/glossary.html#term-EAFP) in the glossary. Ramalho, *Fluent Python*, chapter 13. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

const abc: Page = {
  id: 'abc',
  title: 'A parent that makes demands',
  summary: 'Abstract classes find the missing method at once.',
  blocks: [
    {
      t: 'start',
      title: 'A contract that is checked at once',
      scene: 'A shop takes cash and cards. Every way to pay must also be able to refund. You don’t want to learn that from an angry customer.',
      before: 'You write in a comment which methods a child needs.',
      trouble: 'Nobody checks the comment. The missing method is noticed only when a customer wants the money back.',
      idea: 'An **abstract** class lists what each child must have. If something is missing, Python doesn’t even make the object.',
      like: [
        ['list', 'What every way to pay must do', 'the **abstract methods**'],
        ['stamp', 'Checked before it is let in', 'the check when the object is **made**'],
        ['gift', 'What everyone gets for free', 'the **finished** methods'],
      ],
      terms: [
        ['Abstract', 'Named, but not written yet.'],
        ['ABC', 'Abstract base class. You inherit from `ABC` to get the check.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-pro-story-pay', caption: 'Who finds the gap: the shop, or a customer?' },
    {
      t: 'reason',
      steps: [
        ['What does duck typing leave open?', 'A missing method shows only when it is called. For a refund, that may be months later.'],
        ['Who could know earlier?', 'Whoever writes down what is needed. Then it can be compared as soon as a class is used.'],
        ['Is a comment enough for that?', 'No, nobody checks comments. The list must stand where Python can read it.'],
        ['Where is that?', 'In a parent class. It names the methods, and has no code for them.'],
        ['When should Python say no?', 'When someone wants to **make** an object of a class that isn’t finished. No unfinished object ever gets around.'],
        ['What is such a parent called?', 'An **abstract base class**, `ABC`. Each method on the list has `@abstractmethod` above it.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-pro-abc', caption: 'Give the child both methods, and see what changes.' },
    { t: 'syntax', id: 'abc', title: 'ABC and abstractmethod' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Inherit from `ABC`.', 'Without it, nothing is checked.'],
        ['Put `@abstractmethod` above each method the child must write.', 'This is the list of demands.'],
        ['Write what is the same for all as a normal method.', 'It may call the abstract ones.'],
        ['Let the children fill in the rest.', 'The first object shows whether anything is missing.'],
      ],
    },
    {
      t: 'lab',
      id: 'free',
      title: 'What you get for it',
      ask: {
        q: 'Bag writes two methods. Who has count?',
        options: ['It prints 2: from Sequence', 'AttributeError', 'It prints 0'],
        miss: ['', 'Sequence has written it for all its children.', 'It goes through the items and counts.'],
        answer: 0,
        why: 'Sequence demands __getitem__ and __len__, and gives count, index, in and reversed for them.',
      },
    },
    {
      t: 'worked',
      title: 'Both methods are there',
      goal: 'Now the child has pay and refund. What changes?',
      algo: 'pl-py-pro-abc',
      input: { m: 'pay refund' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Shapes',
          ask: 'Every shape must have an `area`. All of them say “I cover … cm²”. What is abstract, and what isn’t?',
          work: ['How to get the area differs from shape to shape: `area` is abstract.', 'The sentence is the same for all, and uses `self.area()`: a normal method.'],
          answer: '`area` is on the list. The sentence comes for free.',
        },
        {
          title: 'Can I make a plain Payment?',
          ask: '`Payment()` itself, not a child. What does Python say?',
          work: ['`Payment` has two methods without code.', 'So it isn’t finished either.'],
          answer: '`TypeError`. That is meant to be so: there is no payment “in general”.',
        },
        {
          title: 'Only the refund',
          ask: 'The child has only refund. What does the error name?',
          algo: 'pl-py-pro-abc',
          input: { m: 'refund' },
          answer: 'pay, the one that is missing.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Collections of your own', 'Inherit from `Sequence`, write two methods, and get `count`, `index` and `in`.'],
        ['Plug-ins', 'Others write a part, and learn at once what is missing.'],
        ['One plan, several fillings', 'The total is worked out once, the fee by each child.'],
      ],
      avoid: [
        'The classes aren’t yours. You can’t add a parent to them; use a Protocol.',
        'There is only one child. A normal class is enough.',
      ],
    },
    { t: 'breakit', id: 'typo', title: 'A circle with an area', say: 'It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Making an object of the abstract class itself.', '`TypeError: Can\'t instantiate abstract class …`', 'Make one of a child.'],
        ['Forgetting `(ABC)` and only writing `@abstractmethod`.', 'No check, and the missing method gives `None`.', 'Inherit from `ABC`.'],
      ],
      points: [
        'The check comes when the object is made, not when the method is called.',
        'Abstract methods are demands, normal ones are gifts.',
        'The parent alone can’t be made.',
      ],
    },
    { t: 'arrange', id: 'animal', title: 'Every pet has a sound', goal: 'Pet demands sound. Dog delivers it. It prints Woof True, and that there is no plain Pet.' },
    {
      t: 'make',
      id: 'payments',
      title: 'Payments with a fee',
      task: 'The abstract class `Payment` has a finished `total(n)`: n plus the fee. Write `Cash` with fee **0**, and `Card` with fee **2 percent**, rounded down, but **at least 1**.',
      tests: [
        { input: 'cash 500\ncard 500\ncard 20\n', output: '500\n510\n21\n' },
        { input: 'card 149\n', output: '151\n' },
      ],
      hints: ['Each child writes only `fee(self, n)`.', '2 percent, rounded down: `n * 2 // 100`.', '`max(1, …)` gives at least 1.'],
      slips: [
        { id: 'no-min', out: ['500\n510\n20\n', '151\n'], say: 'For 20 rupees the fee is 0. It should be at least 1.' },
        { id: 'all-pay', out: ['510\n510\n21\n', '151\n'], say: 'Whoever pays cash pays a fee, too. Cash has fee 0.' },
      ],
    },
    { t: 'check', ids: ['pr-ab-when', 'pr-ab-word', 'pr-ab-free'] },
    {
      t: 'deeper',
      title: 'The ready-made ones',
      blocks: [
        {
          t: 'md',
          md: `\`collections.abc\` has abstract classes for everything that behaves like a list, a dict or an iterator:

- \`isinstance(x, Iterable)\`: can I put it into a for loop?
- \`class Shelf(MutableMapping)\`: write five methods, and get update, pop, items and more.

Iterable, Sized and Hashable look at the methods only. A class is an Iterable if it has \`__iter__\`, whether it says so or not.

Write your own ABC when you build a frame that others fill in. For a small program it is mostly too much.

Read more: [abc](https://docs.python.org/3/library/abc.html), [collections.abc](https://docs.python.org/3/library/collections.abc.html). Ramalho, *Fluent Python*, chapter 13. Beazley and Jones, *Python Cookbook*, recipe 8.12.`,
        },
      ],
    },
  ],
}

const proto: Page = {
  id: 'protocol',
  title: 'Protocol: ducks, checked',
  summary: 'Say what you need. Classes just fit.',
  blocks: [
    {
      t: 'start',
      title: 'The socket on the wall',
      scene: 'Any plug that fits the socket gets power. The lamp maker never had to ask the power company. Only the shape counts.',
      before: 'You write one parent class, and everyone must inherit from it.',
      trouble: 'A class from someone else’s library can’t do that. It has the right methods, and still isn’t allowed.',
      idea: 'A **Protocol** describes the shape: these methods, with these types. Classes that have them fit, without saying so.',
      like: [
        ['plug', 'The shape of the socket', 'the **Protocol**'],
        ['phone', 'A device with a plug that fits', 'a class with the right **methods**'],
        ['eye', 'Someone who checks it beforehand', 'the type **checker**'],
      ],
      terms: [
        ['Protocol', 'A class that only lists methods. Nobody has to inherit from it.'],
        ['Signature', 'Name, parameters and result of a method.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-pro-story-plugs', caption: 'Give the lamp three pins. Did you have to switch anything on?' },
    {
      t: 'reason',
      steps: [
        ['What is good about ducks?', 'Anything with the right methods will do, even a class whose maker never heard of me.'],
        ['And what is good about the list with demands?', 'A gap is found early, not at the customer’s.'],
        ['What is annoying about that list?', 'Everyone has to inherit from my class. Somebody else’s library won’t do that for me.'],
        ['Can I have the two good sides together?', 'Yes, if I describe only the **shape**, and let the type checker compare. Nobody has to sign anything.'],
        ['Is a method with the same name enough?', 'No. What goes in and what comes out must fit as well, as with the pins of a plug.'],
        ['What is such a description called?', 'A **`Protocol`**: a class that lists methods with their types, and `...` where the code would be.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-pro-proto', caption: 'Change int to None and look at Door again.' },
    { t: 'syntax', id: 'proto', title: 'A list of what is needed' },
    {
      t: 'recipe',
      title: 'How to use one, and why',
      steps: [
        ['Look at your function: which methods does it call?', 'Only these belong in the Protocol.'],
        ['Write a class from `Protocol` with these methods and `...` as their body.', 'It describes, and does nothing.'],
        ['Use it as the type of the parameter.', 'The checker now compares every object you hand in.'],
        ['Leave the other classes alone.', 'They fit or they don’t.'],
      ],
    },
    {
      t: 'lab',
      id: 'no-parent',
      title: 'Does it know?',
      ask: {
        q: 'Dog never mentions Speaks. What is printed?',
        options: ['True False', 'False False', 'TypeError'],
        miss: ['', 'With runtime_checkable, only the method counts.', 'isinstance works, thanks to runtime_checkable.'],
        answer: 0,
        why: 'Dog has speak, so it counts as one that Speaks. An int has none.',
      },
    },
    {
      t: 'worked',
      title: 'The door gives back nothing',
      goal: '`close` of Door now returns None. Does it fit?',
      algo: 'pl-py-pro-proto',
      input: { r: 'None' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Anything with a name',
          ask: '`def greet(x)` uses only `x.name`. You want to say so in a hint. What does the Protocol contain?',
          work: ['Not a method this time, but a value.', 'One line is enough: `name: str`.', 'Person, Dog and Shop all fit, if they have a name.'],
          answer: '`class Named(Protocol): name: str`',
        },
        {
          title: 'ABC or Protocol?',
          ask: 'You write a game, and others write figures for it. All figures share 50 lines of code. Which one do you take?',
          work: ['The shared code has to come from somewhere: from a parent.', 'A Protocol only describes. An ABC describes **and** gives.'],
          answer: 'An ABC. Take a Protocol when you only use something, and don’t want to give anything.',
        },
        {
          title: 'It can do more',
          ask: 'A `Drawer` has `close()` that gives nothing back, and also `open()` and `paint()`. Does it fit `Closes`?',
          work: ['`Closes` asks for one method: `close`, with nothing coming out.', 'The drawer has just that.', 'Nobody asked about the other two.'],
          answer: 'Yes. Being able to do more never hurts.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Classes that aren’t yours', 'Files, sockets and your own class, all with `close`.'],
        ['Inside Python’s own hints', '`SupportsInt` and `SupportsAbs` in `typing` are Protocols with one method.'],
        ['Keeping parts of a large program apart', 'One side only knows the shape of the other.'],
      ],
      avoid: [
        'The classes should also share finished code. Use an ABC.',
        'A long list of methods. Hardly anything will fit.',
      ],
    },
    { t: 'breakit', id: 'plain-isinstance', title: 'Is it one?', say: 'It should print True.' },
    {
      t: 'recap',
      mistakes: [
        ['Only the name is right, and the types differ.', 'The checker says it is incompatible. The program may still run.', 'Compare parameters and result as well.'],
        ['Expecting an error from Python itself.', 'A wrong object fails only when the method is called.', 'Run mypy or Pyright.'],
      ],
      points: [
        'Shape instead of family.',
        'The checker compares, before the program runs.',
        '`isinstance` works only with `@runtime_checkable`, and looks only at the names.',
      ],
    },
    {
      t: 'make',
      id: 'discounts',
      title: 'Discounts in a row',
      task: 'A discount is anything with `apply(price)`. Write `Percent(p)`, rounded down to whole rupees off, and `Minus(r)`, never below 0. They are applied **one after the other**.',
      tests: [
        { input: '200\npercent 10\nminus 50\n', output: '130\n' },
        { input: '200\nminus 50\npercent 10\n', output: '135\n' },
        { input: '30\nminus 50\n', output: '0\n' },
        { input: '99\npercent 10\n', output: '90\n' },
      ],
      hints: ['No parent is needed. Discount is only for the reader and the checker.', 'Percent: `return price - price * self.p // 100`.', 'Minus: `return max(0, price - self.r)`.'],
      slips: [
        { id: 'below-zero', out: ['130\n', '135\n', '-20\n', '90\n'], say: 'The shop pays the customer 20 rupees. Never below 0.' },
        { id: 'from-start', out: ['150\n', '180\n', '0\n', '90\n'], say: 'Only the last discount counts. Each one must go on from the price before it.' },
        { id: 'rounds-price', out: ['130\n', '135\n', '0\n', '89\n'], say: '10 percent of 99 is 9.9, so 9 rupees off: 90. Round the discount down, not the new price.' },
      ],
    },
    { t: 'check', ids: ['pr-pt-which', 'pr-pt-where', 'pr-pt-runtime'] },
    {
      t: 'deeper',
      title: 'What the checker says',
      blocks: [
        {
          t: 'md',
          md: `Give talk a Car without a speak, and mypy answers before the program runs:

\`\`\`
error: Argument 1 to "talk" has incompatible type "Car"; expected "Speaks"  [arg-type]
\`\`\`

Which one when?

| | |
|---|---|
| just call the method | small programs, tests |
| \`Protocol\` | you need a method from classes that are not yours |
| \`ABC\` | your own family of classes, with shared code |

Keep protocols small. One or two methods are the rule. Put them where they are **used**, not where the classes are.

Read more: [Protocols](https://typing.python.org/en/latest/spec/protocol.html), [PEP 544](https://peps.python.org/pep-0544/). Ramalho, *Fluent Python*, chapter 13. Percival and Gregory, *Architecture Patterns with Python*, chapter 3.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [duck, abc, proto]
