import type { Page } from '@/learn/types'

/* Classes and objects: the shared words. The Python is in in/python.ts. */

const self: Page = {
  id: 'self',
  title: 'A class and self',
  summary: 'Data and its functions, in one place.',
  blocks: [
    { t: 'viz', algo: 'pl-py-cls-self', caption: 'Follow the arrow of self.' },
    { t: 'syntax', id: 'class', title: 'Your own type' },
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
    { t: 'breakit', id: 'no-self', title: 'A dog barks', say: 'It should print Woof.' },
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
    { t: 'viz', algo: 'pl-py-cls-lookup', caption: 'Reading may go on to the class. Writing never does.' },
    { t: 'syntax', id: 'levels', title: 'Two levels' },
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
    { t: 'breakit', id: 'one-list', title: 'Two baskets', say: 'It should print [] for the second basket.' },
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
    { t: 'viz', algo: 'pl-py-cls-kinds', caption: 'Python has only one __init__ per class. This is the way around it.' },
    { t: 'syntax', id: 'three', title: 'Three kinds' },
    {
      t: 'lab',
      id: 'who',
      title: 'Called on the class',
      ask: {
        q: 'What is printed?',
        options: ['Pizza 9', 'cls 9', 'TypeError'],
        miss: ['', 'cls is only the name inside. What it holds is the class Pizza.', 'cls is filled in by Python.'],
        answer: 0,
        why: 'cls is the class Pizza, and double gets just the number.',
      },
    },
    { t: 'breakit', id: 'bare', title: 'A rectangle from a text', say: 'It should print 12.' },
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
    { t: 'viz', algo: 'pl-py-cls-hidden', caption: 'Look at the names under the boxes.' },
    { t: 'syntax', id: 'signs', title: 'How many underscores?' },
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
    { t: 'breakit', id: 'misspelled', title: 'A year older', say: 'It should print 20.' },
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
