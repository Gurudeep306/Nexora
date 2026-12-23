import type { Page } from '@/learn/types'

/* Properties and dataclasses: the shared words. The Python is in in/python.ts. */

const prop: Page = {
  id: 'property',
  title: 'An attribute that is worked out',
  summary: 'Read it like a value, run it like a method.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dat-prop', caption: 'Only two values are stored.' },
    { t: 'syntax', id: 'prop', title: 'One line above the method' },
    {
      t: 'lab',
      id: 'no-brackets',
      title: 'With and without',
      ask: {
        q: 'full is a property. What does u.full print?',
        options: ['Asha Rao', '<bound method …>', 'TypeError'],
        miss: ['', 'That would come without @property.', 'With brackets it would be an error, without it is right.'],
        answer: 0,
        why: 'The property runs the method and gives you its result.',
      },
    },
    { t: 'breakit', id: 'stale', title: 'A cart that grows', say: 'It should print 30.' },
    { t: 'arrange', id: 'adult', title: 'Old enough?', goal: 'A property says whether a person may vote. It prints True.' },
    {
      t: 'make',
      id: 'marks',
      title: 'Always the right average',
      task: 'Finish the class `Report`: `average` (one decimal) and `best` are **properties**. With no marks, both are 0.',
      tests: [
        { input: '80 91 70\n', output: '0 0\n80.0 80\n85.5 91\n80.3 91\n' },
        { input: '50\n', output: '0 0\n50.0 50\n' },
      ],
      hints: ['Put `@property` above each method.', 'Work it out from `self.marks` each time, store nothing.', '`max(self.marks, default=0)` is 0 for an empty list.'],
      slips: [
        { id: 'last', out: ['0 0\n80.0 80\n85.5 91\n80.3 70\n', '0 0\n50.0 50\n'], say: 'best shows the last mark, not the highest.' },
        { id: 'no-round', out: ['0 0\n80.0 80\n85.5 91\n80.33333333333333 91\n', '0 0\n50.0 50\n'], say: 'One decimal, please: round(…, 1).' },
        { id: 'no-marks', out: [{ stops: 'ZeroDivisionError' }, { stops: 'ZeroDivisionError' }], say: 'At the start there are no marks, and you divide by 0. Ask for that case first.' },
      ],
    },
    { t: 'check', ids: ['da-pr-when', 'da-pr-call', 'da-pr-write'] },
    {
      t: 'deeper',
      title: 'When it takes long',
      blocks: [
        {
          t: 'md',
          md: `Whoever reads \`x.size\` expects it to be quick. If the work takes long, or can fail, a method with brackets is more honest.

\`@functools.cached_property\` works it out once and then keeps it. Only use it when the values below it do not change.

Start every class with plain attributes. When one of them needs a rule later, turn it into a property. The code that uses it stays as it is. That is why Python needs no get and set methods.

Read more: [property](https://docs.python.org/3/library/functions.html#property). Ramalho, *Fluent Python*, chapter 22. Slatkin, *Effective Python*, "Use Plain Attributes Instead of Setter and Getter Methods".`,
        },
      ],
    },
  ],
}

const setter: Page = {
  id: 'setter',
  title: 'A check when it is written',
  summary: 'A wrong value is refused at the door.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dat-setter', caption: 'The value is stored under _c. The door is called c.' },
    { t: 'syntax', id: 'setter', title: 'Two methods, one name' },
    {
      t: 'lab',
      id: 'init-too',
      title: 'In __init__ as well?',
      ask: {
        q: '__init__ writes self.age = age. Does the check run for Person(-5)?',
        options: ['Yes: too small', 'No: -5 is stored', 'No: AttributeError'],
        miss: ['', 'self.age = … goes through the setter, inside the class, too.', 'The setter is there.'],
        answer: 0,
        why: 'So the check stands in one place and counts from the first moment.',
      },
    },
    { t: 'breakit', id: 'endless', title: 'A volume knob', say: 'It should print 7.' },
    {
      t: 'make',
      id: 'both-ways',
      title: 'Celsius and Fahrenheit',
      task: 'Write the class `Temp`. It stores only Celsius in `c`. `f` is a property you can **read and write**: F = C · 9 / 5 + 32.',
      tests: [
        { input: 'c 100\nf 32\n', output: '100.0 212.0\n0.0 32.0\n' },
        { input: 'f 212\nc -40\n', output: '100.0 212.0\n-40.0 -40.0\n' },
      ],
      hints: ['Reading: `return self.c * 9 / 5 + 32`.', 'Writing: `@f.setter`, then `def f(self, value):`.', 'The way back: `self.c = (value - 32) * 5 / 9`.'],
      slips: [
        { id: 'way-back', out: ['100.0 212.0\n-14.2 6.4\n', '85.8 186.4\n-40.0 -40.0\n'], say: 'The way back is wrong. First take 32 off, then multiply by 5 / 9.' },
        { id: 'not-back', out: ['100.0 212.0\n32.0 89.6\n', '212.0 413.6\n-40.0 -40.0\n'], say: 'Fahrenheit went into c just as it was. Turn it into Celsius first.' },
      ],
    },
    { t: 'check', ids: ['da-se-only', 'da-se-name', 'da-se-raise'] },
    {
      t: 'deeper',
      title: 'What a property really is',
      blocks: [
        {
          t: 'md',
          md: `A property is an object that stands in the **class** and has methods called \`__get__\` and \`__set__\`. When Python finds such an object on the way up, it calls these instead of handing it over. This is called a **descriptor**.

Normal functions work the same way. Their \`__get__\` puts the object in as self, and that is where bound methods come from.

If ten attributes need the same check, write one small descriptor class instead of ten properties.

Read more: [Descriptor Guide](https://docs.python.org/3/howto/descriptor.html). Ramalho, *Fluent Python*, chapters 22 and 23. Beazley and Jones, *Python Cookbook*, recipes 8.6 and 8.9.`,
        },
      ],
    },
  ],
}

const data: Page = {
  id: 'dataclass',
  title: 'dataclass: name the fields',
  summary: 'No more writing self.x = x five times.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dat-made', caption: 'Two fields, three methods.' },
    { t: 'syntax', id: 'data', title: 'Names with types' },
    {
      t: 'lab',
      id: 'sort',
      title: 'With order=True',
      ask: {
        q: 'Which one is printed?',
        options: ["Card(rank=2, suit='S')", "Card(rank=9, suit='H')", 'TypeError'],
        miss: ['', 'min takes the smallest rank, the first field.', 'order=True has written <.'],
        answer: 0,
        why: 'They are compared field by field, like tuples: the rank first.',
      },
    },
    { t: 'breakit', id: 'no-type', title: 'A book with a price', say: 'It should print a Book with price 0.' },
    { t: 'arrange', id: 'trip', title: 'A trip', goal: 'A trip has a place and a number of days, 1 if nobody says so. It prints Trip(place=\'Goa\', days=1).' },
    {
      t: 'make',
      id: 'orders',
      title: 'An order',
      task: 'Write the dataclass `Order` with `item`, `price` and `count`, which is **1** if missing, and a property `total`. Print each order, then the sum of all.',
      tests: [
        { input: 'pen 10 3\ncup 80\n', output: "Order(item='pen', price=10, count=3)\nOrder(item='cup', price=80, count=1)\n110\n" },
        { input: 'cup 5 2\n', output: "Order(item='cup', price=5, count=2)\n10\n" },
      ],
      hints: ['`@dataclass` above, then three lines like `item: str`.', 'The field with a default comes last: `count: int = 1`.', 'A dataclass can have normal methods and properties.'],
      slips: [
        { id: 'no-count', out: ["Order(item='pen', price=10, count=3)\nOrder(item='cup', price=80, count=1)\n90\n", "Order(item='cup', price=5, count=2)\n5\n"], say: 'The sum has forgotten the count. Three pens cost three times as much.' },
        { id: 'zero', out: ["Order(item='pen', price=10, count=3)\nOrder(item='cup', price=80, count=0)\n30\n", "Order(item='cup', price=5, count=2)\n10\n"], say: 'Without a number, the count should be 1. Look at your default.' },
      ],
    },
    { t: 'check', ids: ['da-dc-what', 'da-dc-order', 'da-dc-types'] },
    {
      t: 'deeper',
      title: 'dataclass, namedtuple or dict?',
      blocks: [
        {
          t: 'md',
          md: `| | Choose it when |
|---|---|
| \`@dataclass\` | the thing has a name in your program, and perhaps methods |
| \`NamedTuple\` | it should also be a tuple: unpack it, never change it |
| dict | the keys are only known when the program runs |

Useful extras: \`kw_only=True\` makes callers name the fields. \`slots=True\` saves memory and catches misspelled names. \`replace(x, price=5)\` makes a copy with one change, \`asdict(x)\` a dict for JSON.

Data that comes from outside and must be checked: many use the library Pydantic.

Read more: [dataclasses](https://docs.python.org/3/library/dataclasses.html), [PEP 557](https://peps.python.org/pep-0557/). Ramalho, *Fluent Python*, chapter 5. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

const fields: Page = {
  id: 'fields',
  title: 'Fresh and frozen',
  summary: 'Two switches you need every week.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dat-factory', caption: 'Two arrows, two lists.' },
    { t: 'syntax', id: 'fields', title: 'A recipe, a lock, a check' },
    {
      t: 'lab',
      id: 'frozen-key',
      title: 'As a key in a dict',
      ask: {
        q: 'Point is frozen. What is printed?',
        options: ['home', 'KeyError', 'TypeError: unhashable'],
        miss: ['', 'The second Point(1, 2) is equal, and has the same hash.', 'That happens without frozen=True.'],
        answer: 0,
        why: 'frozen=True writes a __hash__, too, because the values can never change.',
      },
    },
    { t: 'breakit', id: 'mutable', title: 'An empty team', say: 'It should print Team(names=[]).' },
    {
      t: 'make',
      id: 'route',
      title: 'Where has the robot been?',
      task: 'Finish the **frozen** class `Pos`: `step(d)` gives a **new** Pos. N is y + 1, S y − 1, E x + 1, W x − 1. Print the last Pos, and how many different places it saw, with the start.',
      tests: [
        { input: 'NNSE\n', output: 'Pos(x=1, y=1) 4\n' },
        { input: 'NESW\n', output: 'Pos(x=0, y=0) 4\n' },
      ],
      hints: ['`@dataclass(frozen=True)` above the class.', 'A dict helps: `{"N": (0, 1), "S": (0, -1), …}`.', 'Put every Pos into a set. frozen gives it a hash.'],
      slips: [
        { id: 'every-step', out: ['Pos(x=1, y=1) 5\n', 'Pos(x=0, y=0) 5\n'], say: 'The robot has come back to a place, and you counted it twice. Use a set.' },
        { id: 'no-start', out: ['Pos(x=1, y=1) 3\n', 'Pos(x=0, y=0) 4\n'], say: 'The start is missing. Put it into the set before the first step.' },
        { id: 'in-place', out: [{ stops: 'FrozenInstanceError' }, { stops: 'FrozenInstanceError' }], say: 'A frozen object cannot be changed. step should make a new Pos and give it back.' },
      ],
    },
    { t: 'check', ids: ['da-fi-factory', 'da-fi-frozen', 'da-fi-post'] },
    {
      t: 'deeper',
      title: 'How frozen is frozen?',
      blocks: [
        {
          t: 'md',
          md: `Frozen means: no attribute can be **set** again. A list inside can still get longer. Use a tuple for the field if nothing at all may change.

Objects that never change are easy to think about. They can be keys, they can be shared, and nobody changes them behind your back. Ask of every small data class whether it could be frozen.

\`__post_init__\` runs after the __init__ that was written for you: the place for checks.

Read more: [Mutable default values](https://docs.python.org/3/library/dataclasses.html#mutable-default-values). Ramalho, *Fluent Python*, chapter 5. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [prop, setter, data, fields]
