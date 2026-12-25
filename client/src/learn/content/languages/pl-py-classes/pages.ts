import type { Page } from '@/learn/types'

/* Classes and objects: the shared words. The Python is in in/python.ts. */

const self: Page = {
  id: 'self',
  title: 'A class and self',
  summary: 'Data and its functions, in one place.',
  blocks: [
    {
      t: 'start',
      title: 'Things that belong together',
      scene: 'A bank has thousands of accounts. Each has its own money, but paying in works the same for all. You need the rules once and the money for each.',
      before: 'Without a class, you keep each account in a dict, and the functions somewhere else.',
      trouble: 'Any line of code can then set the money to anything. And you must hand the right dict to the right function, every time.',
      idea: 'A **class** says once what such a thing has and can do. Each **object** made from it has its own data.',
      like: [
        ['ruler', 'The plan for an account', 'the **class**'],
        ['wallet', 'Your account, with your money in it', 'an **object**'],
        ['hand', '“This one here”', '`self`'],
      ],
      terms: [
        ['Class', 'The description from which objects are made.'],
        ['Object', 'One thing made from it, with its own values.'],
        ['Method', 'A function that belongs to a class.'],
        ['Attribute', 'A value that an object keeps, such as `self.name`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-story-bank', caption: 'The rule never says a name. How does it know whose money to change?' },
    {
      t: 'reason',
      steps: [
        ['What is different from account to account?', 'The name and the money. Each one needs a place of its own for these.'],
        ['What is the same for all?', 'What you can do: pay in, take out, ask for the sum. Writing that a thousand times would be silly.'],
        ['So what do I write down once?', 'A plan: these values, and these rules. From the plan I can make as many accounts as I like.'],
        ['A rule says “add 50 to the money”. Whose money?', 'That of the account I am talking to right now. The rule needs a word for “this one here”.'],
        ['Who fills in that word?', 'Python does. For `a.pay(50)` it hands a to the rule, as the first value.'],
        ['What are the names for all this?', 'The plan is a **class**, each account is an **object**, and “this one here” is **`self`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-self', caption: 'Follow the arrow of self.' },
    { t: 'syntax', id: 'class', title: 'Your own type' },
    {
      t: 'recipe',
      title: 'How to write a class, and why',
      steps: [
        ['Write `class` and a name with a capital letter.', 'It is a new type, like `list` or `str`.'],
        ['In `__init__`, put the first values into self.', 'Python runs it once for each new object.'],
        ['Give every method `self` as its first parameter.', 'That is how it knows which object it works for.'],
        ['Make an object with the name and brackets: `a = Dog("Moti")`.', 'Without the brackets you only have the class.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-names',
      title: 'Two names, one object?',
      ask: {
        q: 'What is printed?',
        options: ['1', '2', '0'],
        miss: ['b = a makes no new counter. Both names point to one.', '', 'click changed it twice.'],
        answer: 1,
        why: 'Counter() stands there once, so there is one object, with two names.',
      },
    },
    {
      t: 'worked',
      title: 'Two other dogs, step by step',
      goal: 'Make Leo and Tara. Who is self when each one eats?',
      algo: 'pl-py-cls-self',
      input: { p: 'Leo', q: 'Tara' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two lamps',
          ask: 'Two lamps can each be on or off. You switch on the one in the kitchen. What does the other one do?',
          work: ['Both come from one class `Lamp`.', 'Each has its own `self.on`, and both begin with `False`.', '`kitchen.switch()` changes only the kitchen’s value.'],
          answer: 'Nothing. One call, one object.',
        },
        {
          title: 'What belongs in a player?',
          ask: 'In a game every player has a name, 3 lives, and can be hit. What is a value, and what is a method?',
          work: ['The name and the lives are something a player **has**: values, set in `__init__`.', 'Being hit is something that **happens**: a method, which takes a life away.'],
          answer: 'Values: name, lives. Method: `hit`.',
        },
        {
          title: 'Two with the same name',
          ask: 'Both dogs are called Moti, and only the second one eats. What is printed?',
          algo: 'pl-py-cls-self',
          input: { p: 'Moti', q: 'Moti' },
          answer: '0 1. The same name doesn’t make them the same dog.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Everything around you in Python', 'Lists, dates and files are objects with methods.'],
        ['Things with a state', 'An account, a player in a game, a shopping cart.'],
        ['Many of the same kind', 'Write the rules once, make as many as you like.'],
      ],
      avoid: [
        'You only have one function. Leave it a function.',
        'You only bundle a few values. A dict or a dataclass is shorter.',
      ],
    },
    { t: 'breakit', id: 'no-self', title: 'A dog barks', say: 'It should print Woof.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `name = name` in `__init__`, without self.', 'Later: `AttributeError: … has no attribute \'name\'`', '`self.name = name` keeps it in the object.'],
        ['Calling a method without brackets: `a.eat`.', 'Nothing happens, and no error.', '`a.eat()` runs it.'],
      ],
      points: [
        'One class, many objects, each with its own values.',
        '`a.eat()` calls the function with a as `self`.',
        '`__init__` gives the first values.',
      ],
    },
    { t: 'arrange', id: 'lamp', title: 'A lamp', goal: 'A lamp starts off. After one press it is on: it prints True.' },
    {
      t: 'make',
      id: 'account',
      title: 'A bank account',
      task: 'Write the class `Account`. It starts with 0. `deposit(n)` adds; `withdraw(n)` takes n away and gives True, or, if there is **too little**, changes nothing and gives False.',
      tests: [
        { input: 'in 100\nout 30\nout 80\n', output: 'ok\nno\n70\n' },
        { input: 'out 1\nin 5\nout 5\n', output: 'no\nok\n0\n' },
      ],
      hints: ['`def __init__(self):` with `self.balance = 0`.', 'Every method needs self first, and self. before the balance.', 'In withdraw: if n is larger than the balance, `return False` before anything changes.'],
      slips: [
        { id: 'below-zero', out: ['ok\nno\n-10\n', 'no\nno\n-1\n'], say: 'It says no, but the money is gone all the same. Check first, then change.' },
        { id: 'not-all', out: ['ok\nno\n70\n', 'no\nno\n5\n'], say: 'With 5 in the account, 5 may be taken out. Look at your comparison.' },
      ],
    },
    { t: 'check', ids: ['cl-se-same', 'cl-se-where', 'cl-se-init'] },
    {
      t: 'deeper',
      title: 'What stands behind the dot',
      blocks: [
        {
          t: 'md',
          md: `\`a.eat\` without brackets is a **bound method**: the function together with the object. You can hand it over like any value, for example as a button's action.

\`self\` is not a word of the language. Any name would work, but everybody writes self, and so should you.

\`__init__\` does not make the object. It fills one that is there already; \`__new__\` made it. You almost never need \`__new__\`.

Read more: [The Python Tutorial, Classes](https://docs.python.org/3/tutorial/classes.html). Lutz, *Learning Python*, part VI. Ramalho, *Fluent Python*, chapter 11.`,
        },
      ],
    },
  ],
}

const shared: Page = {
  id: 'shared',
  title: 'In the object, or in the class?',
  summary: 'One place for all objects, or one for each.',
  blocks: [
    {
      t: 'start',
      title: 'One for all, or one for each?',
      scene: 'In a school the closing time hangs on a notice board. Everyone reads the same one. But each pupil has their own bag.',
      before: 'You give every object its own copy of the value.',
      trouble: 'If the tax changes, a thousand objects have to be changed. The one you miss goes on with the old value.',
      idea: 'What stands in the class is the notice board, there **once**. What `self` gets is the bag, one **for each**.',
      like: [
        ['archive', 'The notice board', 'a name in the **class**'],
        ['bag', 'Your own bag', 'a name in the **object**'],
        ['note', 'Your own note, which you read first', 'a name in the object **hides** the one in the class'],
      ],
      terms: [
        ['Class attribute', 'A value that stands in the class and is there once for all objects.'],
        ['Object attribute', 'A value in one object, set with `self.name = …`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-story-board', caption: 'Who follows the board, and who doesn’t?' },
    {
      t: 'reason',
      steps: [
        ['Should every pupil get the closing time on paper?', 'Then a change means a new paper for each of them. One will be forgotten.'],
        ['What if it stands in one place?', 'One change, and everybody knows. They only have to look there.'],
        ['But what if one pupil needs another time?', 'That one gets a note. Then there are two places, and I must say which one counts.'],
        ['Which place should come first?', 'The nearer one. My own note, and only if I have none, the board.'],
        ['And if I write something down?', 'I write on my own note. The board stays as it is, so nobody else notices.'],
        ['What are the two places in Python?', 'The **object** and its **class**. Reading looks in the object first. `a.x = …` always writes into the object.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-lookup', caption: 'Reading may go on to the class. Writing never does.' },
    { t: 'syntax', id: 'levels', title: 'Two levels' },
    {
      t: 'recipe',
      title: 'How to decide, and why',
      steps: [
        ['Ask: is it the same for all, always?', 'Then it goes into the class, for example a tax rate.'],
        ['Does it belong to one object? Set it in `__init__` with self.', 'Each object then gets its own.'],
        ['To change the shared value, write it with the class: `Car.wheels = 6`.', 'With an object you would only make a private one.'],
        ['Lists and dicts: nearly always in `__init__`.', 'A shared list is changed by everyone.'],
      ],
    },
    {
      t: 'lab',
      id: 'raise',
      title: 'The class changes',
      ask: {
        q: 'What is printed?',
        options: ['5 18', '18 18', '5 5'],
        miss: ['', 'a has its own tax, so the class is not asked.', 'b has none of its own and sees the new value.'],
        answer: 0,
        why: 'a wrote its own 5. b still looks in the class, and finds 18 there.',
      },
    },
    {
      t: 'worked',
      title: 'Another number of wheels',
      goal: 'One of the objects gets 2 wheels. What do the others read?',
      algo: 'pl-py-cls-lookup',
      input: { w: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Train tickets',
          ask: 'Every ticket costs 10 rupees, but each has its own number. Where do the two values go?',
          work: ['The price is the same for all, and it changes for all: into the class.', 'The number belongs to one ticket: into `__init__`, with self.'],
          answer: '`price` in the class, `self.nr` in the object.',
        },
        {
          title: 'One basket for everyone',
          ask: 'In class `Shopper` stands `basket = []`. Asha puts in milk, with `asha.basket.append("milk")`. What is in Om’s basket?',
          work: ['`append` writes no new name into the object. It changes the list that is found.', 'The list was found in the class, and there is only one.', 'Om has none of his own, and finds the same list.'],
          answer: 'Milk too. A list belongs in `__init__`.',
        },
        {
          title: 'The same number as before',
          ask: '`a.wheels = 4`, though the class says 4 already. Does anything change?',
          algo: 'pl-py-cls-lookup',
          input: { w: '4' },
          answer: 'Yes: a has a value of its own now. If the class changes later, a stays at 4.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting or numbering objects', 'The class keeps the last number, each object its own.'],
        ['Limits and settings', '`http.server` keeps the version it speaks in the class, and you can set another one.'],
        ['A normal value that a few objects change', 'They write their own over it.'],
      ],
      avoid: [
        'Collecting things for one object. That belongs in `__init__`.',
        'As a hiding place for values the whole program needs. A constant in the module is clearer.',
      ],
    },
    { t: 'breakit', id: 'one-list', title: 'Two baskets', say: 'It should print [] for the second basket.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the shared value through one object, and expecting all to change.', 'Only that object gets a value of its own. The others read the old one.', 'Change it through the class.'],
        ['Using the bare name of a class value inside a method: `limit`.', '`NameError: name \'limit\' is not defined`', 'Write `self.limit` or `Lift.limit`.'],
      ],
      points: [
        'Reading: first the object, then the class.',
        'Writing with self always goes into the object.',
        'What changes and belongs to one object is made in `__init__`.',
      ],
    },
    {
      t: 'make',
      id: 'tickets',
      title: 'Numbered tickets',
      task: 'Write the class `Ticket`. Each new ticket gets the **next number**, starting with 1. `Ticket.made` says how many there are.',
      tests: [
        { input: 'asha ravi zoya\n', output: '1 asha\n2 ravi\n3 zoya\nmade: 3\n' },
        { input: 'om\n', output: '1 om\nmade: 1\n' },
      ],
      hints: ['`made = 0` stands in the class, outside of the methods.', 'In `__init__`, write `Ticket.made += 1`, not self.made.', 'Then `self.number = Ticket.made`.'],
      slips: [
        { id: 'own-count', out: ['1 asha\n1 ravi\n1 zoya\nmade: 0\n', '1 om\nmade: 0\n'], say: 'Everyone is number 1. self.made += 1 writes into the ticket, not into the class.' },
        { id: 'from-zero', out: ['0 asha\n1 ravi\n2 zoya\nmade: 3\n', '0 om\nmade: 1\n'], say: 'The first ticket has number 0. Count first, then give out the number.' },
      ],
    },
    { t: 'check', ids: ['cl-sh-read', 'cl-sh-write', 'cl-sh-place'] },
    {
      t: 'deeper',
      title: 'Why the list is shared, and the number is not',
      blocks: [
        {
          t: 'md',
          md: `Both stand in the class, so both are shared. The difference is what you do with them.

\`self.items.append(x)\` only **reads** self.items, finds the list of the class, and changes that list. \`self.made += 1\` reads from the class too, but then **writes** \`self.made\`, and writing goes into the object.

The rule: values for all objects, such as limits and names, stand in the class. Everything that belongs to one object is made in \`__init__\`.

\`vars(a)\` shows what is in the object itself, and \`vars(Car)\` what is in the class.

Read more: [Class and Instance Variables](https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables). Ramalho, *Fluent Python*, chapter 11, on overriding class attributes.`,
        },
      ],
    },
  ],
}

const kinds: Page = {
  id: 'kinds',
  title: 'Other ways to make one',
  summary: 'classmethod and staticmethod.',
  blocks: [
    {
      t: 'start',
      title: 'More than one way to begin',
      scene: 'A clock can be set by turning two wheels, or by telling it “9:05”. Afterwards it is the same clock.',
      before: 'You take the text apart before each call, and hand hours and minutes to the class.',
      trouble: 'The same three lines stand in many places. One of them forgets `int`, and the minutes are a text.',
      idea: '`__init__` is one way to make an object. A **classmethod** adds others: it reads a different form and then makes the object as usual.',
      like: [
        ['clock', 'The finished clock', 'the **object**'],
        ['loud', '“Nine oh five”', 'a **text** given to `from_text`'],
        ['factory', 'The workshop that builds it', 'the class, as `cls`'],
      ],
      terms: [
        ['Class method', 'A method that gets the class instead of an object. It can be called before there is an object.'],
        ['Static method', 'A plain function that stands inside a class. It gets neither.'],
        ['`cls`', 'The usual name for the class that comes in.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-story-clock', caption: 'What does the helper do, and what does the clock do?' },
    {
      t: 'reason',
      steps: [
        ['What does a clock need to be made?', 'Two numbers, the hour and the minute. Nothing else.'],
        ['In what form do I get the time?', 'Often as a text: “9:05”. Someone has to take it apart first.'],
        ['Who should do that?', 'If every caller does, the same lines stand in many places. It is better done where clocks are made.'],
        ['Can a method of a clock do it?', 'There is no clock yet. So it can’t be called on an object. It must be called on the **class**.'],
        ['What does it give back?', 'A finished clock, made in the ordinary way with two numbers.'],
        ['What is it called?', 'A **classmethod**. It gets the class as `cls`, and ends with `return cls(h, m)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-kinds', caption: 'Python has only one __init__ per class. This is the way around it.' },
    { t: 'syntax', id: 'three', title: 'Three kinds' },
    {
      t: 'recipe',
      title: 'How to add a second way, and why',
      steps: [
        ['Write `@classmethod` above the method.', 'Python now hands over the class instead of an object.'],
        ['Call the first parameter `cls`.', 'It is the class the method was called on.'],
        ['Take the text apart and turn the parts into numbers.', '`__init__` should get clean values.'],
        ['End with `return cls(h, m)`.', 'Without return, the new object is lost.'],
      ],
    },
    {
      t: 'lab',
      id: 'who',
      title: 'Called on the class',
      ask: {
        q: 'What is printed?',
        options: ['Pizza 9', 'cls 9', 'TypeError'],
        miss: ['', 'cls is only the name inside. What it holds is the class Pizza.', 'cls is filled in by Python.'],
        answer: 0,
        why: 'cls is the class Pizza, and `price` gets just the number.',
      },
    },
    {
      t: 'worked',
      title: 'Another time, step by step',
      goal: 'Make a clock from 14:30.',
      algo: 'pl-py-cls-kinds',
      input: { s: '14:30' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Money as a text',
          ask: 'On a price tag stands “12.50”. Your class needs rupees and paise as two whole numbers.',
          work: ['A classmethod `from_text` gets “12.50”.', 'It cuts at the point: “12” and “50”.', '`return cls(12, 50)` makes the object.'],
          answer: '`Money.from_text("12.50")`, and `Money(12, 50)` still works.',
        },
        {
          title: 'Is this a time at all?',
          ask: 'A small check says whether “25:00” is a time. It needs no clock and no class. What kind of method is it?',
          work: ['It doesn’t use `self`, because there is no object.', 'It doesn’t make one either, so it doesn’t use `cls`.'],
          answer: 'A static method, or simply a function beside the class.',
        },
        {
          title: 'Midnight',
          ask: 'Make a clock from 0:00. How many minutes does it have?',
          algo: 'pl-py-cls-kinds',
          input: { s: '0:00' },
          answer: '0 · 60 + 0 = 0. The text “00” becomes the number 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Dates', '`date.today()` and `date.fromisoformat("2026-12-23")` are class methods.'],
        ['Dicts', '`dict.fromkeys(names, 0)` makes a dict from a list of keys.'],
        ['Reading saved objects', 'From a line of a file or a dict back to an object.'],
      ],
      avoid: [
        'The method needs the object’s values. Then it is a normal method.',
        'The function uses neither. A plain function next to the class is enough.',
      ],
    },
    { t: 'breakit', id: 'bare', title: 'A rectangle from a text', say: 'It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `return` in a class method.', 'You get `None`, and later an `AttributeError`.', '`return cls(…)`'],
        ['Calling a normal method on the class: `Clock.show()`.', '`TypeError: … missing 1 required positional argument: \'self\'`', 'Make an object first.'],
      ],
      points: [
        'Normal methods get the object, class methods the class, static methods nothing.',
        'Class methods are called on the class: `Clock.from_text("9:05")`.',
        'Several ways in, one `__init__`.',
      ],
    },
    { t: 'arrange', id: 'from', title: 'A price from a text', goal: 'Turn "Rs 250" into a Price. It prints 250.' },
    {
      t: 'make',
      id: 'clock',
      title: 'What time will it be?',
      task: 'Finish the class `Time`. `Time.from_text("9:05")` makes one, `plus(minutes)` gives a **new** Time, also past midnight, and `text()` writes it with two digits for the minutes.',
      tests: [
        { input: '9:05 60\n', output: '9:05 10:05\n' },
        { input: '23:50 15\n', output: '23:50 0:05\n' },
        { input: '0:00 1441\n', output: '0:00 0:01\n' },
      ],
      hints: ['from_text: `h, m = text.split(":")`, then `return cls(int(h), int(m))`.', 'plus: work in minutes only, `total = (self.h * 60 + self.m + minutes) % 1440`.', '`return Time(total // 60, total % 60)`, and `f"{self.h}:{self.m:02d}"`.'],
      slips: [
        { id: 'past-midnight', out: ['9:05 10:05\n', '23:50 24:05\n', '0:00 24:01\n'], say: 'There is no 24:05. After midnight the hours start again at 0.' },
        { id: 'one-digit', out: ['9:5 10:5\n', '23:50 0:5\n', '0:0 0:1\n'], say: '9:5 should be 9:05. The minutes need two digits.' },
        { id: 'changes-itself', out: ['10:05 10:05\n', '0:05 0:05\n', '0:01 0:01\n'], say: 'The first time has changed as well. plus should leave self alone and make a new Time.' },
      ],
    },
    { t: 'check', ids: ['cl-ki-first', 'cl-ki-known', 'cl-ki-static'] },
    {
      t: 'deeper',
      title: 'Why cls, and not the name of the class?',
      blocks: [
        {
          t: 'md',
          md: `If a class is derived from Time, \`cls\` is the derived class, and \`cls(h, m)\` makes the right kind of object. With \`Time(h, m)\` you would always get a plain Time.

You know such methods already: \`dict.fromkeys\`, \`date.today\`, \`date.fromisoformat\`, \`Path.home\`.

A staticmethod is a plain function that lives in a class. If it needs neither the object nor the class, a function next to the class does just as well.

Read more: [classmethod](https://docs.python.org/3/library/functions.html#classmethod). Beazley and Jones, *Python Cookbook*, recipe 8.16. Ramalho, *Fluent Python*, chapter 11.`,
        },
      ],
    },
  ],
}

const privacy: Page = {
  id: 'privacy',
  title: 'Please keep out',
  summary: 'Python has no locked doors, only signs.',
  blocks: [
    {
      t: 'start',
      title: 'A lid without a lock',
      scene: 'On the back of a radio it says “Do not open”. The screws are normal screws. You can open it, but then it’s your own risk.',
      before: 'Everyone reads and changes every value directly.',
      trouble: 'One line elsewhere sets the wrong tries back to 0, and your lock never blocks. You can’t see who did it.',
      idea: 'Python has no locked parts. An **underscore** in front of a name is the sign “do not open”.',
      like: [
        ['loud', 'What everyone may press', 'plain names: `press`'],
        ['lock', '“Do not open”', 'one underscore: `_count`'],
        ['tag', 'A label with the maker’s name added', 'two underscores: `__pin`'],
      ],
      but: 'Two underscores are no better lock. They only change the name.',
      terms: [
        ['Public', 'Names meant for everyone who uses the class.'],
        ['Internal', 'Names the class needs for itself. They may change tomorrow.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-story-lock', caption: 'Try 0: nobody touches the counter.' },
    {
      t: 'reason',
      steps: [
        ['What must always be true for my lock?', 'The counter shows how many wrong tries there were. Everything else relies on that.'],
        ['Who can break that?', 'Any line that sets the counter directly. It need not be meant badly.'],
        ['What should others do instead?', 'Use the buttons: press a number, open. These do the counting properly.'],
        ['How do I tell them which part is which?', 'By the name. A sign that everybody knows means “not for you”.'],
        ['Can they still do it?', 'Yes. Python trusts people. But nobody can say they didn’t see the sign.'],
        ['What is the sign?', 'One **underscore** in front: `_count`. Two of them also change the name, so that a child class doesn’t hit it by accident.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-cls-hidden', caption: 'Look at the names under the boxes.' },
    { t: 'syntax', id: 'signs', title: 'How many underscores?' },
    {
      t: 'recipe',
      title: 'How to decide, and why',
      steps: [
        ['Start with a plain name.', 'Most values may be read by anyone.'],
        ['Would others break something by changing it? Put one `_` in front.', 'It tells them to use your methods.'],
        ['Give them a method that does the job safely.', 'It can check before it changes anything.'],
        ['Keep two underscores for classes that others extend.', 'They stop two equal names from colliding.'],
      ],
    },
    {
      t: 'lab',
      id: 'typo',
      title: 'Written from outside',
      ask: {
        q: 'What is printed?',
        options: ['99', '0', 'AttributeError'],
        miss: ['Outside the class, __score is another name.', '', 'Writing always works: it makes a new name.'],
        answer: 1,
        why: 'g.__score made a second attribute. The real one is called _Game__score, and is still 0.',
      },
    },
    {
      t: 'worked',
      title: 'Another PIN, step by step',
      goal: 'Under which names are the values kept when the PIN is 77?',
      algo: 'pl-py-cls-hidden',
      input: { p: '77' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A thermometer',
          ask: 'It stores the last ten readings and gives their average. Which names get an underscore?',
          work: ['Others need the average: `average()` stays plain.', 'The list of readings is only there for that: `_readings`.', 'Tomorrow you may store a sum in its place, and nobody notices.'],
          answer: 'Only `_readings`.',
        },
        {
          title: 'May I read it?',
          ask: 'A library has an object with `_cache`. Reading it would solve your problem today. Should you?',
          work: ['It works, because an underscore stops nobody.', 'But the makers may rename it in the next version, without telling you.'],
          answer: 'Better not. Look for a plain method, or ask for one.',
        },
        {
          title: 'A PIN of 0',
          ask: 'Under which name does the class keep the PIN 0?',
          algo: 'pl-py-cls-hidden',
          input: { p: '0' },
          answer: '`_Card__pin`, whatever the value is. The name changes, not the PIN.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Values that must fit together', 'The wrong tries and “blocked” in a lock: only its methods change them.'],
        ['Inside Python itself', '`queue.Queue` keeps helpers such as `_put` and `_get` with one underscore.'],
        ['Code you may want to rewrite', 'Nobody uses the inner names, so you are free to change them.'],
      ],
      avoid: [
        'Keeping secrets. Anyone can print them with `vars(obj)`.',
        'Every name, just in case. Then the class is hard to use.',
      ],
    },
    { t: 'breakit', id: 'misspelled', title: 'A year older', say: 'It should print 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `c.__pin` from outside.', '`AttributeError`, although you can see it in the class.', 'Outside, the name is `_Card__pin`. Better: use a method.'],
        ['Using someone else’s `_name` because it works.', 'The next version of their code may break yours.', 'Look for a public way first.'],
      ],
      points: [
        '`_name`: please don’t touch. Nothing stops you.',
        '`__name`: Python adds the class name in front.',
        'Setting a new name never fails, so a typing mistake makes a new attribute.',
      ],
    },
    {
      t: 'make',
      id: 'lock',
      title: 'Three tries',
      task: 'Write the class `Lock`. `try_pin(p)` gives `open` for the right PIN and `wrong` otherwise. After **3 wrong tries in a row** it says `blocked`, for good, even to the right PIN.',
      tests: [
        { input: '42\n1 2 42 3 42\n', output: 'wrong\nwrong\nopen\nwrong\nopen\n' },
        { input: '7\n1 2 3 7\n', output: 'wrong\nwrong\nwrong\nblocked\n' },
        { input: '7\n1 2 7 1 2 3 7\n', output: 'wrong\nwrong\nopen\nwrong\nwrong\nwrong\nblocked\n' },
      ],
      hints: ['`__init__` keeps `self._pin` and `self._wrong = 0`.', 'First ask whether the lock is blocked: `if self._wrong >= 3`.', 'The right PIN sets the counter back to 0.'],
      slips: [
        { id: 'never-back', out: ['wrong\nwrong\nopen\nwrong\nblocked\n', 'wrong\nwrong\nwrong\nblocked\n', 'wrong\nwrong\nopen\nwrong\nblocked\nblocked\nblocked\n'], say: 'It blocks too early. In a row means: the right PIN starts the count again.' },
        { id: 'opens-again', out: ['wrong\nwrong\nopen\nwrong\nopen\n', 'wrong\nwrong\nwrong\nopen\n', 'wrong\nwrong\nopen\nwrong\nwrong\nwrong\nopen\n'], say: 'The right PIN opens a blocked lock. What has to be asked first?' },
      ],
    },
    { t: 'check', ids: ['cl-pr-one', 'cl-pr-two', 'cl-pr-why'] },
    {
      t: 'deeper',
      title: 'One or two?',
      blocks: [
        {
          t: 'md',
          md: `Use **one**. It tells people and tools that a name may change tomorrow. That is enough for almost all code.

Two are for one case: a class that others will derive from, whose name must not collide with theirs. \`_Card__pin\` and \`_GoldCard__pin\` can live side by side.

Names with two underscores on **both** sides, such as \`__init__\`, belong to Python. Never invent your own.

Do not write \`get_name\` and \`set_name\` for everything, as in Java. Use the plain attribute. If it needs a check later, a property adds one, and nobody has to change their code: see *Properties and dataclasses*.

Read more: [Private Variables](https://docs.python.org/3/tutorial/classes.html#private-variables), [PEP 8](https://peps.python.org/pep-0008/#method-names-and-instance-variables). Slatkin, *Effective Python*, on public and private attributes. Beazley and Jones, *Python Cookbook*, recipe 8.5.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [self, shared, kinds, privacy]
