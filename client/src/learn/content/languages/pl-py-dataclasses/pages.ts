import type { Page } from '@/learn/types'

/* Properties and dataclasses: the shared words. The Python is in in/python.ts. */

const prop: Page = {
  id: 'property',
  title: 'An attribute that is worked out',
  summary: 'Read it like a value, run it like a method.',
  blocks: [
    {
      t: 'start',
      title: 'A value that can never be out of date',
      scene: 'A garden has a width and a length. On a sign stands its area. Someone makes the garden wider, and nobody thinks of the sign.',
      before: 'Without a property, you store the area next to width and length.',
      trouble: 'Every line that changes the width must change the area too. Forget it once, and the sign lies.',
      idea: 'Don’t store the area, **work it out** whenever someone reads it. With `@property`, that looks like reading a plain value.',
      like: [
        ['ruler', 'Width and length, measured', 'stored **attributes**'],
        ['calculator', 'The area, worked out when asked', 'a **property**'],
        ['eye', 'You just look at it', '`r.area`, without brackets'],
      ],
      terms: [
        ['Property', 'A method that is read like an attribute.'],
        ['Attribute', 'A value in the object, such as `r.w`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-story-garden', caption: 'When did the sign become wrong?' },
    {
      t: 'reason',
      steps: [
        ['Which numbers did somebody measure?', 'Width and length. The area was not measured, it was worked out.'],
        ['Why is it dangerous to store the area?', 'The same fact then stands twice. When one changes, the other must follow, and somebody has to think of it.'],
        ['What if I never store it?', 'Then I need the rule, and work it out each time someone asks. It is always right.'],
        ['So a method `area()`?', 'Yes. But people write `r.width` and then `r.area()`. They have to know which one is stored.'],
        ['Should they have to know?', 'No, that is my business. Reading should look the same for both.'],
        ['How do I get that?', 'With **`@property`** above the method. Then `r.area` runs it, without brackets.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-prop', caption: 'Only two values are stored.' },
    { t: 'syntax', id: 'prop', title: 'One line above the method' },
    {
      t: 'recipe',
      title: 'How to make one, and why',
      steps: [
        ['Ask which values are real and which follow from them.', 'Only the real ones are stored.'],
        ['Write a method for the value that follows.', 'It takes nothing but self.'],
        ['Put `@property` on the line above.', 'Now it runs when someone reads the name.'],
        ['Read it without brackets: `r.area`.', 'From outside, nobody sees that it is worked out.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another garden, step by step',
      goal: 'Width 3 becomes 5. What does the area say each time?',
      algo: 'pl-py-dat-prop',
      input: { w: '3', k: '5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How old?',
          ask: 'A class `Person` stores the year of birth. Should it also store the age?',
          work: ['The age follows from the year of birth and from today.', 'Stored, it would be wrong after the next birthday.', 'As a property it is worked out when it is read.'],
          answer: 'No. Store what doesn’t change, and work out the rest.',
        },
        {
          title: 'Full or not?',
          ask: 'A bus has 40 seats and a list of passengers. “Is it full?” should read as `bus.full`. What does it do?',
          work: ['It compares: `len(self.people) >= self.seats`.', 'Put `@property` above it, and it reads like a value.'],
          answer: 'It gives True or False, always for this moment.',
        },
        {
          title: 'The same width again',
          ask: 'The width is 4, and it is set to 4. What does the area say?',
          algo: 'pl-py-dat-prop',
          input: { w: '4', k: '4' },
          answer: '12 both times. It is worked out twice even so.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Network addresses', 'In Python’s `ipaddress`, `is_private` is worked out when you read it.'],
        ['Paths', '`name`, `stem` and `suffix` of a Path are properties.'],
        ['Totals and averages', 'The total of a cart follows from its items.'],
      ],
      avoid: [
        'It takes long or can fail. A method with brackets says so.',
        'It needs an argument. A property can’t take one.',
      ],
    },
    { t: 'breakit', id: 'stale', title: 'A cart that grows', say: 'It should print 30.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading it with brackets: `r.area()`.', '`TypeError: \'int\' object is not callable`', 'Leave out the brackets.'],
        ['Setting it: `r.area = 9`.', '`AttributeError: property … has no setter`', 'Change the values it follows from.'],
      ],
      points: [
        'Store what is real, work out what follows.',
        'A property is read without brackets.',
        'It runs again at every read.',
      ],
    },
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
    {
      t: 'start',
      title: 'A doorkeeper for one value',
      scene: 'In a weather program someone types 2500 instead of 25.00, or −300. Nothing can be that cold. The mistake should show at once, not in next month’s report.',
      before: 'You check the value wherever the program sets it.',
      trouble: 'In the tenth place the check is missing. The wrong value gets in, and shows up much later.',
      idea: 'A **setter** stands at the door. Whoever writes the value has to pass it, and it can say no.',
      like: [
        ['door', 'The door everyone uses', '`c`, the **property**'],
        ['shield', 'The guard who checks', 'the **setter**'],
        ['box', 'The place inside where the value lies', '`_c`'],
      ],
      terms: [
        ['Setter', 'The method that runs when someone writes `t.c = …`.'],
        ['Raise', 'To stop with an error that says what is wrong.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-story-guard', caption: 'How many places inside have to check?' },
    {
      t: 'reason',
      steps: [
        ['Where can a wrong value come from?', 'From any line that writes it: a form, a file, a typing mistake.'],
        ['So where should I check?', 'If I check at each of those lines, I will forget one. All of them have one thing in common: they write into **this** object.'],
        ['What if everything had to pass one place?', 'Then one check is enough, and it can’t be forgotten.'],
        ['Must everybody now write `t.set_c(25)`?', 'That would change all the code there is. `t.c = 25` should go on working.'],
        ['What do I need, then?', 'A method that runs when someone writes `t.c = …`. That is a **setter**.'],
        ['Where does the value lie, if c is a method?', 'Under another name inside: `_c`. If the setter wrote to `self.c`, it would call itself for ever.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-setter', caption: 'The value is stored under _c. The door is called c.' },
    { t: 'syntax', id: 'setter', title: 'Two methods, one name' },
    {
      t: 'recipe',
      title: 'How to check on writing, and why',
      steps: [
        ['Write the property first, giving back `self._c`.', 'The setter needs a property to belong to.'],
        ['Below it, `@c.setter` and a method with the same name.', 'The same door, now for writing.'],
        ['Check there, and raise a `ValueError` if it is wrong.', 'The old value stays.'],
        ['Store it as `self._c`, with the underscore.', 'Without it, the setter would call itself.'],
        ['In `__init__`, write `self.c = c`.', 'Then the first value is checked too.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other temperatures',
      goal: 'Write −10, then −500, then 0. Which ones get in?',
      algo: 'pl-py-dat-setter',
      input: { a: '-10 -500 0' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Marks up to 100',
          ask: 'A class should take marks from 0 to 100 only. Someone writes `s.mark = 105`. What should happen?',
          work: ['The setter compares: is it below 0, or above 100?', '105 is above, so `raise ValueError`.', 'The old mark stays where it was.'],
          answer: 'An error, in the line that brought the wrong value. Not a silent 100.',
        },
        {
          title: 'Two forms of one fact',
          ask: 'A thermometer stores Celsius. Someone writes `t.f = 212`, in Fahrenheit. What does the setter store?',
          work: ['It turns 212 into Celsius: (212 − 32) · 5 / 9.', 'That is 100.', '`self.c = 100` passes the guard for Celsius too.'],
          answer: '100, once. Reading `t.f` works it out again.',
        },
        {
          title: 'Exactly on the edge',
          ask: 'Write −273, then −274. Which one gets in?',
          algo: 'pl-py-dat-setter',
          input: { a: '-273 -274' },
          answer: '−273 does, because the check says “below −273”. −274 is refused.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Limits', 'An age, a volume from 0 to 10, a percentage.'],
        ['Two forms of one fact', 'Write Fahrenheit, and Celsius is stored.'],
        ['A check that comes later', 'The plain attribute becomes a property, and no other code changes.'],
      ],
      avoid: [
        'There is nothing to check. A plain attribute is right.',
        'The value may never change. Leave out the setter.',
      ],
    },
    { t: 'breakit', id: 'endless', title: 'A volume knob', say: 'It should print 7.' },
    {
      t: 'recap',
      mistakes: [
        ['Giving the setter another name than the property.', 'You get a second property, and the first can’t be written.', 'Same name for both methods.'],
        ['Printing “wrong” and going on.', 'The caller doesn’t notice and calculates with the old value.', 'Raise a `ValueError`.'],
      ],
      points: [
        '`@property` for reading, `@name.setter` for writing.',
        'Inside, the value has an underscore.',
        'One place for the check, and every write goes through it.',
      ],
    },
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
    {
      t: 'start',
      title: 'A form with named fields',
      scene: 'In a shop, each item has a label with name and price. You want to fill it in, read it and compare two of them. Nothing else.',
      before: 'You write `__init__` with one line per field, then `__repr__`, then `__eq__`.',
      trouble: 'Each name stands there many times. A new field means changing three methods, and one is forgotten.',
      idea: 'You write down only the **fields**. `@dataclass` writes the usual methods around them.',
      like: [
        ['form', 'An empty form', 'the **class**'],
        ['tag', '“Name”, “Price”', 'the **fields**'],
        ['printer', 'The office that prints the forms', '`@dataclass`'],
      ],
      terms: [
        ['Field', 'A name with a type in a dataclass. It becomes an attribute.'],
        ['Default', 'The value used if none is given: `count: int = 1`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-story-forms', caption: 'What did you have to say, and what came by itself?' },
    {
      t: 'reason',
      steps: [
        ['What do I really want to say about an item?', 'That it has a name and a price. Two words.'],
        ['What do I have to write in a plain class?', 'name and price as parameters, then `self.name = name`, then both again for showing, and again for comparing.'],
        ['Is there anything new in all these lines?', 'No. If I know the fields, I can write them without thinking. So a program can, too.'],
        ['What does that program need from me?', 'The names of the fields, and their types.'],
        ['When would it write the methods?', 'Once, when the class is made. Afterwards it is a class like any other.'],
        ['What is it called?', '**`@dataclass`**. It stands above the class and reads the fields.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-made', caption: 'Two fields, three methods.' },
    { t: 'syntax', id: 'data', title: 'Names with types' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Import `dataclass`, and put `@dataclass` above the class.', 'It reads the class and adds the methods.'],
        ['One line per field: `name: str`.', 'Without a type it isn’t a field.'],
        ['Fields with a default go last.', 'Otherwise it isn’t clear which value belongs to which.'],
        ['Add your own methods as in any class.', 'It is a normal class.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another item, step by step',
      goal: 'A cup for 80. What has `@dataclass` written for it?',
      algo: 'pl-py-dat-made',
      input: { n: 'cup', p: '80' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A song',
          ask: 'A song has a title, a singer, and a number of plays that begins at 0. How do you write the fields?',
          work: ['`title: str` and `singer: str` must be given each time.', '`plays: int = 0` has a default, so it goes last.'],
          answer: 'Three lines. `Song("Lahar", "Asha")` begins with 0 plays.',
        },
        {
          title: 'Which one is smaller?',
          ask: 'You want to sort items by price. Two dataclass objects, and `a < b`. What happens?',
          work: ['`@dataclass` writes `__eq__`, but by itself no `<`.', 'So Python raises a `TypeError`.', '`@dataclass(order=True)` writes it, and compares the fields in their order.'],
          answer: 'An error. Either `order=True`, with price first, or `sorted(items, key=lambda i: i.price)`.',
        },
        {
          title: 'Free of charge',
          ask: 'A pen that costs 0. What does print show?',
          algo: 'pl-py-dat-made',
          input: { n: 'pen', p: '0' },
          answer: "`Item(name='pen', price=0)`. Every field with its name, also a 0.",
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Records', 'An order, a student, a point, a line of a CSV file.'],
        ['Several results of one function', '`result.price` says more than `result[1]`.'],
        ['Settings of a program', 'All in one place, with defaults.'],
      ],
      avoid: [
        'The keys are known only when the program runs. Use a dict.',
        'The class has much to do and little to store. Write a normal one.',
      ],
    },
    { t: 'breakit', id: 'no-type', title: 'A book with a price', say: 'It should print a Book with price 0.' },
    {
      t: 'recap',
      mistakes: [
        ['A field without default after one with.', '`TypeError: non-default argument … follows default argument`', 'Move the ones with defaults to the end.'],
        ['Expecting that types are checked.', '`Item(5, "x")` is accepted.', 'Types are hints here as well. Use a checker, or test it yourself.'],
      ],
      points: [
        'A name with a type is a field.',
        'You get `__init__`, `__repr__` and `__eq__`.',
        '`order=True` adds `<`, field by field.',
      ],
    },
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
    {
      t: 'start',
      title: 'Own bag, sealed envelope',
      scene: 'Every customer gets their own shopping bag, never one that is in use. And a sealed envelope stays as it is; for a change, you write a new one.',
      before: 'You would write `items: list = []`, as for a number.',
      trouble: 'All objects would share this one list. Python sees it and refuses the class.',
      idea: '`default_factory` gives each object a **fresh** list. `frozen=True` **seals** the object.',
      like: [
        ['bag', 'A new bag for everyone', '`default_factory=list`'],
        ['letters', 'The sealed envelope', '`frozen=True`'],
        ['copy', 'A new one with one change', '`replace(p, x=5)`'],
      ],
      terms: [
        ['Factory', 'A function that makes the start value. It is called for each new object.'],
        ['Frozen', 'No field can be set again after the object is made.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-story-bags', caption: 'When did it go wrong: when the bag was handed out, or later?' },
    {
      t: 'reason',
      steps: [
        ['What does a default do?', 'It stands in for a value that isn’t given. For a number, that is simple: everybody gets a 0.'],
        ['What is different with a list?', 'A list can change. If everybody gets **the same** one, a change for one is a change for all.'],
        ['So what must happen for each object?', 'A new list has to be made, at the moment when the object is made.'],
        ['What do I hand over, then?', 'Not a list, but the way to make one. Python calls it for each object: `default_factory=list`.'],
        ['And what if nothing should ever change?', 'Then sharing does no harm at all. I can say so: `frozen=True`. Who wants another value makes a new object.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dat-factory', caption: 'Two arrows, two lists.' },
    { t: 'syntax', id: 'fields', title: 'A recipe, a lock, a check' },
    {
      t: 'recipe',
      title: 'How to choose the switches, and why',
      steps: [
        ['Does a field begin with a list, dict or set? Use `field(default_factory=list)`.', 'One finished list would be shared by all.'],
        ['Hand over the function without brackets.', 'It must be called later, once for each object.'],
        ['Should the values never change? Write `@dataclass(frozen=True)`.', 'Then it can be a key or lie in a set.'],
        ['For a change, make a new object.', 'The old one stays true for everyone who has it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another thing in the cart',
      goal: 'Two carts. Rice goes into the first. What is in the second?',
      algo: 'pl-py-dat-factory',
      input: { x: 'rice' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Teams',
          ask: '`Team` has a list of players, empty at first. You make Red and Blue, and add Om to Red. How many are in Blue?',
          work: ['With `field(default_factory=list)`, each team has called `list()` for itself.', 'Two teams, two lists.'],
          answer: 'None.',
        },
        {
          title: 'Moving a piece',
          ask: '`Place(x, y)` is frozen. A piece goes one to the right. How?',
          work: ['`p.x = p.x + 1` is an error.', '`replace(p, x=p.x + 1)` makes a new place, with the same y.', 'The old place is still there: good for “undo”.'],
          answer: 'Make a new `Place`, and let the name p point to it.',
        },
        {
          title: 'Tea for the first',
          ask: 'Tea goes into the first cart. What does the last line print?',
          algo: 'pl-py-dat-factory',
          input: { x: 'tea' },
          answer: "`['tea'] []`. Two carts, two lists.",
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Carts, teams, albums', 'Objects that begin with an empty collection.'],
        ['Places on a board', 'Frozen positions in a set: where have I been?'],
        ['Settings that stay the same while the program runs', 'Frozen, so a mistake shows at once.'],
      ],
      avoid: [
        'Frozen, for things that change all the time, such as a player’s score.',
        'A factory for numbers and texts. A plain default is fine, since they can’t change.',
      ],
    },
    { t: 'breakit', id: 'mutable', title: 'An empty team', say: 'It should print Team(names=[]).' },
    {
      t: 'recap',
      mistakes: [
        ['Setting a field of a frozen object.', '`FrozenInstanceError: cannot assign to field \'x\'`', 'Make a new one with `replace`.'],
        ['Writing `default_factory=[]`.', 'It is accepted, but making an object gives a `TypeError`.', 'It wants a function: `default_factory=list`.'],
      ],
      points: [
        'Lists as a start value need a factory.',
        'Frozen objects are compared by value and can be keys.',
        'A list inside a frozen object can still change.',
      ],
    },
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
