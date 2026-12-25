import type { Page } from '@/learn/types'

/* Special methods: the shared words. The Python is in in/python.ts. */

const show: Page = {
  id: 'show',
  title: 'An object that shows itself',
  summary: 'Text that you can read.',
  blocks: [
    {
      t: 'start',
      title: 'What does your object look like in print?',
      scene: 'You print a list of songs and want to see `3:05` for each length. Instead there are strange signs with angle brackets and a long number.',
      before: 'Without a special method, Python prints only the class and where the object lies in memory.',
      trouble: '`<Money object at 0x7f…>` doesn’t tell you how much money it is. In an error message, that is no help.',
      idea: 'Python **asks** the object for a text. If your class has `__str__` or `__repr__`, your answer is printed.',
      like: [
        ['person', 'Your name, as friends say it', '`__str__`'],
        ['id', 'Your name as it stands on your ID card', '`__repr__`'],
        ['question', '“Who are you?”', 'what `print` asks'],
      ],
      terms: [
        ['Dunder', 'Short for double underscore: names such as `__str__`, with two on each side.'],
        ['Special method', 'A method that Python calls by itself, at a certain moment.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-story-names', caption: 'Try a friend, and no short name.' },
    {
      t: 'reason',
      steps: [
        ['What does Python know about my object by itself?', 'Its class and its place in memory. That is what it prints, and it helps nobody.'],
        ['Who knows a better answer?', 'I do, because I made the class. So Python should ask me.'],
        ['How can it ask, if it doesn’t know my class?', 'By a name that was agreed beforehand. If my class has a method with that name, Python calls it.'],
        ['Is one answer enough?', 'People want it short. Someone who looks for a fault wants it exact. So there are two questions.'],
        ['What if I answer only one of them?', 'The exact answer can stand in for the short one. So I write that first.'],
        ['What are the two names?', '**`__repr__`** for the exact answer, **`__str__`** for the short one.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-show', caption: 'Now write __str__ in the second box.' },
    { t: 'syntax', id: 'both', title: 'One for people, one for programmers' },
    {
      t: 'recipe',
      title: 'How to make an object readable, and why',
      steps: [
        ['Write `__repr__` first.', 'It helps everywhere, and `print` uses it too if there is no `__str__`.'],
        ['Let it look like the code that makes the object: `Money(50)`.', 'A programmer sees at once what it is.'],
        ['Add `__str__` if people should read it: `Rs 50`.', 'It is meant for users, not for searching faults.'],
        ['Return the text. Don’t print it.', 'Python does the printing.'],
      ],
    },
    {
      t: 'lab',
      id: 'texts',
      title: 'You know this already',
      ask: {
        q: 'What is printed?',
        options: ["hi ['hi']", "hi [hi]", "'hi' ['hi']"],
        miss: ['', 'Inside a list, repr is used, and repr of a text has quotes.', 'print on its own shows a text without quotes.'],
        answer: 0,
        why: 'print uses str for the text itself. The list uses repr for what is inside.',
      },
    },
    {
      t: 'worked',
      title: 'With the second method',
      goal: 'The money is 20, and the class now has `__str__`. Who asks for what?',
      algo: 'pl-py-dun-show',
      input: { r: '20', s: '__str__' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A date in two forms',
          ask: 'Python’s own `date` has both answers. What do `print(d)` and `print([d])` show for 25 December 2026?',
          work: ['`print(d)` wants it for people, and asks `__str__`: 2026-12-25.', 'A list shows what is inside with `__repr__`: `datetime.date(2026, 12, 25)`.'],
          answer: 'The second one could be typed back into Python.',
        },
        {
          title: 'A point on a map',
          ask: 'The class `Point` has x and y. What would a good `__repr__` give for x = 2 and y = 5?',
          work: ['It should look like the code that makes this object.', 'So: the name of the class, and the values in brackets.'],
          answer: '`Point(2, 5)`. One look, and you know everything about it.',
        },
        {
          title: 'One rupee',
          ask: 'The money is 1, and the class has only `__repr__`. What does print show?',
          algo: 'pl-py-dun-show',
          input: { r: '1', s: 'text' },
          answer: 'Money(1). There is no `__str__`, so `__repr__` answers for both.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Numbers and dates', '`str(date(2026, 12, 23))` is the date alone, `repr` says `datetime.date(2026, 12, 23)`.'],
        ['Error messages and logs', 'They show the repr of what went wrong.'],
        ['Lists of your objects', 'A list always shows the repr of its items.'],
      ],
      avoid: [
        'A text that takes long to work out. Printing should be quick.',
        'Secrets such as a PIN. The repr ends up in log files.',
      ],
    },
    { t: 'breakit', id: 'returns', title: 'A bus', say: 'It should print Bus 42.' },
    {
      t: 'recap',
      mistakes: [
        ['Giving back a number: `return self.r`.', '`TypeError: __str__ returned non-string`', 'Make a text of it: `return f"{self.r}"`.'],
        ['Writing `_str_` with one underscore.', 'Nothing changes, and no error.', 'Two in front and two behind.'],
      ],
      points: [
        '`print(x)` asks `__str__`, and `__repr__` if there is none.',
        'Lists, dicts and error messages use `__repr__`.',
        'Both must return a text.',
      ],
    },
    { t: 'arrange', id: 'point', title: 'A point you can read', goal: 'It prints a list with one point: [Point(2, 3)].' },
    {
      t: 'make',
      id: 'song',
      title: 'Seconds, nicely',
      task: 'Write the class `Length` for seconds. `print(x)` shows minutes and seconds, like `3:05`. In a list it shows itself like `Length(185)`.',
      tests: [
        { input: '185\n', output: '3:05\n[Length(185)]\n' },
        { input: '60\n', output: '1:00\n[Length(60)]\n' },
      ],
      hints: ['`divmod(s, 60)` gives minutes and seconds.', '`:02d` in an f-string writes two digits.', '`__str__` is for print, `__repr__` for the list.'],
      slips: [
        { id: 'only-str', out: ['3:05\n[3:05]\n', '1:00\n[1:00]\n'], say: 'The list shows 3:05, too. Give __repr__ a text of its own.' },
        { id: 'one-digit', out: ['3:5\n[Length(185)]\n', '1:0\n[Length(60)]\n'], say: 'Three minutes and five seconds is 3:05. Always two digits for the seconds.' },
      ],
    },
    { t: 'check', ids: ['du-sh-one', 'du-sh-who', 'du-sh-return'] },
    {
      t: 'deeper',
      title: 'What makes a good repr',
      blocks: [
        {
          t: 'md',
          md: `The custom: the repr should look like the code that makes the object, \`Money(50)\`. Use \`!r\` for what is inside, so that texts keep their quotes: \`f"User({self.name!r})"\`.

It is what you will see in error messages, in the debugger and in logs, often at a bad moment. The two minutes for it pay off.

f-strings use \`__format__\`: that is how \`f"{day:%d.%m.}"\` works for dates.

Read more: [__repr__](https://docs.python.org/3/reference/datamodel.html#object.__repr__). Ramalho, *Fluent Python*, chapters 1 and 11. Beazley and Jones, *Python Cookbook*, recipe 8.1.`,
        },
      ],
    },
  ],
}

const equal: Page = {
  id: 'equal',
  title: 'When are two equal?',
  summary: '__eq__, and why __hash__ comes with it.',
  blocks: [
    {
      t: 'start',
      title: 'Are these two the same?',
      scene: 'Two people hold a ticket for row 3, seat 12. Two pieces of paper, but the same seat. That is what counts at the door.',
      before: 'You compare the parts yourself: `a.row == b.row and a.nr == b.nr`.',
      trouble: 'You write that at every place. And a set still keeps both, because it doesn’t know your rule.',
      idea: 'With `__eq__` you say **what counts** when two objects are compared. With `__hash__` you say in which drawer of a set they belong.',
      like: [
        ['ticket', 'Same row, same number: equal', '`__eq__`'],
        ['archive', 'The drawer you look in first', '`__hash__`'],
        ['eye', 'Comparing only what lies in this drawer', '`==` after the hash'],
      ],
      terms: [
        ['Hash', 'A whole number worked out from a value. Sets and dicts use it to find things fast.'],
        ['Drawer', 'One of the places in a set or dict. The hash says which.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-story-drawers', caption: 'Ask for row 2, seat 9. How many tickets are compared?' },
    {
      t: 'reason',
      steps: [
        ['When do two tickets mean the same?', 'When row and seat agree. That it is another piece of paper plays no part.'],
        ['Does Python know that?', 'No. By itself it only says whether it is **the same object**. What counts, I have to say.'],
        ['Is that enough for a large pile?', 'To find one ticket, I would compare it with all of them. That is slow.'],
        ['How could I look at fewer?', 'Sort them into drawers. Then only one drawer has to be opened.'],
        ['What must I take care of?', 'Equal tickets must go into the same drawer. Otherwise I look in the wrong one and say “not there”.'],
        ['What are the two answers called?', '**`__eq__`** says what counts. **`__hash__`** says which drawer, and it uses the same values.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-hash', caption: 'First the drawer, then the comparison.' },
    { t: 'syntax', id: 'pair', title: 'Always the two together' },
    {
      t: 'recipe',
      title: 'How to write the pair, and why',
      steps: [
        ['Decide which values count: row and number.', 'Everything else is ignored when comparing.'],
        ['Compare exactly these in `__eq__`.', 'Without it, two objects are never equal.'],
        ['Build the hash from the same values: `hash((self.row, self.nr))`.', 'Equal objects must land in the same drawer.'],
        ['Don’t change these values later.', 'The object would lie in the wrong drawer.'],
      ],
    },
    {
      t: 'lab',
      id: 'no-eq',
      title: 'Without __eq__',
      ask: {
        q: 'Two coins, both worth 5. What is printed?',
        options: ['True', 'False', 'TypeError'],
        miss: ['Nobody told Python that the value counts.', '', '== works for all objects, even without __eq__.'],
        answer: 1,
        why: 'Without __eq__, an object is equal only to itself.',
      },
    },
    {
      t: 'worked',
      title: 'Looking for another number',
      goal: '12, 7 and 9 lie in their drawers. Is 7 there?',
      algo: 'pl-py-dun-hash',
      input: { a: '12 7 9', x: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Playing cards',
          ask: 'A card has a suit and a number, and also a scratch on its back. When are two cards equal in a game?',
          work: ['Suit and number count, the scratch doesn’t.', '`__eq__` compares suit and number.', '`__hash__` uses the same two: `hash((self.suit, self.nr))`.'],
          answer: 'The scratch is in neither of the two.',
        },
        {
          title: 'A ticket that changes',
          ask: 'A ticket for seat 4 lies in a set. Then you change its seat to 5. Is it still found?',
          work: ['It lies in the drawer that belongs to 4.', 'Asked for 5, the set opens another drawer.', 'It isn’t there.'],
          answer: 'No, though you can see it when you print the set. So never change these values.',
        },
        {
          title: 'Not there',
          ask: '3 and 5 are in the set. Is 4?',
          algo: 'pl-py-dun-hash',
          input: { a: '3 5', x: '4' },
          answer: 'No. Only the drawer of 4 is opened, never the others.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Things with a value', 'Seats, coins, points, colours, dates.'],
        ['Removing doubles', 'A set keeps one of several equal objects.'],
        ['Keys of a dict', '`(row, nr)` or your own Seat, both work.'],
      ],
      avoid: [
        'Two things may look alike and still be two, such as two dogs of the same name.',
        'You only store data. A frozen dataclass writes both methods for you.',
      ],
    },
    { t: 'breakit', id: 'no-hash', title: 'Seats in a set', say: 'It should print 1: both are the same seat.' },
    {
      t: 'recap',
      mistakes: [
        ['Comparing with `is` instead of `==`.', 'False, though the values are the same.', '`is` asks for the same object, `==` for equal ones.'],
        ['Changing a value of an object that lies in a set.', '`x in s` says False, although you see it in there.', 'Take it out, change it, put it back.'],
      ],
      points: [
        'Without `__eq__`, an object equals only itself.',
        'Equal objects need equal hashes.',
        'Hash first, then compare.',
      ],
    },
    {
      t: 'make',
      id: 'words',
      title: 'Capital letters do not count',
      task: 'Write the class `Word`. Two words are equal if they differ only in **capital letters**, and they work in a set. The program prints whether the first two are equal, and how many different ones there are.',
      tests: [
        { input: 'Tea tea TEA milk\n', output: 'True 2\n' },
        { input: 'a b C c B\n', output: 'False 3\n' },
      ],
      hints: ['Compare `self.text.lower() == other.text.lower()`.', 'Equal words need an equal hash. So the hash, too, takes the small letters.', '`return hash(self.text.lower())`.'],
      slips: [
        { id: 'hash-differs', out: ['True 4\n', 'False 5\n'], say: 'Equal words end up in different drawers. Build the hash from the small letters, as in __eq__.' },
        { id: 'exact', out: ['False 4\n', 'False 5\n'], say: 'Tea and tea still count as two. Neither method looks past the capital letters.' },
      ],
    },
    { t: 'check', ids: ['du-eq-rule', 'du-eq-gone', 'du-eq-change'] },
    {
      t: 'deeper',
      title: 'NotImplemented is an answer',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`python
def __eq__(self, other):
    if not isinstance(other, Seat):
        return NotImplemented
    return (self.row, self.nr) == (other.row, other.nr)
\`\`\`

\`NotImplemented\` means "I do not know". Python then asks the other side, and if that does not know either, == gives False. Without this line, \`seat == 5\` crashes.

The value a hash is built from must not change while the object sits in a set. It would lie in the wrong drawer and never be found again. That is why lists have no hash.

You rarely write both by hand: \`@dataclass(frozen=True)\` does it for you.

Read more: [__hash__](https://docs.python.org/3/reference/datamodel.html#object.__hash__). Ramalho, *Fluent Python*, chapters 3 and 11. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

const maths: Page = {
  id: 'maths',
  title: 'Your own + and <',
  summary: 'Operators are only methods.',
  blocks: [
    {
      t: 'start',
      title: 'What does + mean here?',
      scene: 'A half and a third of a cake: how much is that together? On paper you just write a plus sign. In your program you want to do that too.',
      before: 'You write methods with names: `a.add(b).add(c)`, `a.is_less(b)`.',
      trouble: 'That is hard to read, and `sum` and `sorted` can’t use them.',
      idea: 'Every operator is a **method** with a fixed name. If your class has `__add__`, then `a + b` works.',
      like: [
        ['plus', 'The sign on paper', '`+` in your code'],
        ['calculator', 'The rule for adding fractions', '`__add__`'],
        ['scale', 'Which one is smaller?', '`__lt__`'],
      ],
      terms: [
        ['Operator', 'A sign such as `+`, `*`, `<` or `==`.'],
        ['`other`', 'The usual name for what stands on the right of the sign.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-story-cake', caption: 'Plus is easy to write. What had to be done for it?' },
    {
      t: 'reason',
      steps: [
        ['What does + do in Python?', 'With numbers it adds, with texts it joins. So the sign itself has no fixed meaning.'],
        ['Who decides, then?', 'The value on the left. Python asks it: what do you do with this other one?'],
        ['How can my class be asked?', 'As with print: by a method whose name is agreed. For + it is `__add__`.'],
        ['What should come out?', 'A **new** value of my kind. If 2 + 3 changed the 2, nobody could use it any more.'],
        ['What if the left one doesn’t know my class?', '`5 + Rs(30)`: the 5 has no idea. Then Python asks the right one, with **`__radd__`**.'],
        ['What does it bring me?', '`sum`, `sorted` and `max` use these signs too. So they now work with my class.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-plus', caption: 'Left first, then right.' },
    { t: 'syntax', id: 'ops', title: 'One sign, one method' },
    {
      t: 'recipe',
      title: 'How to give a class an operator, and why',
      steps: [
        ['Look up the name: `+` is `__add__`, `<` is `__lt__`, `*` is `__mul__`.', 'Python looks for exactly this name.'],
        ['Take two parameters: `self` and `other`.', 'self stands left of the sign, other right.'],
        ['Return a new object.', '`a + b` must not change a or b.'],
        ['For a kind you don’t know, return `NotImplemented`.', 'Python then asks the other side.'],
      ],
    },
    {
      t: 'lab',
      id: 'sorted',
      title: 'sorted needs only one',
      ask: {
        q: 'What is printed?',
        options: ['[3, 7, 9]', '[9, 7, 3]', 'TypeError'],
        miss: ['', 'Look at __lt__: smaller marks come first.', 'sorted needs only <, and that is there.'],
        answer: 0,
        why: 'sorted asks __lt__ again and again. That one method is enough.',
      },
    },
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'Money 12 plus the plain number 8. Who is asked first?',
      algo: 'pl-py-dun-plus',
      input: { m: '12', n: '8' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Adding times',
          ask: '1:50 plus 0:25. What should `__add__` give back?',
          work: ['50 and 25 minutes are 75.', 'That is one hour and 15 minutes.', 'The hours: 1 + 0 + 1.'],
          answer: 'A new time, 2:15. The rule stands in the class once, and everybody writes `a + b`.',
        },
        {
          title: 'Who is first in the list?',
          ask: 'You want to sort songs by length with `sorted(songs)`. Which sign does it use?',
          work: ['`sorted` asks again and again: is this one smaller than that one?', 'That is `<`, so the class needs `__lt__`.', 'It gives `self.sec < other.sec`.'],
          answer: '`<`. With `key=lambda s: s.sec` it works without a method.',
        },
        {
          title: 'Adding nothing',
          ask: 'Money 40 plus the number 0. Is something new made even so?',
          algo: 'pl-py-dun-plus',
          input: { m: '40', n: '0' },
          answer: 'Yes, a new `Rs(40)`. `sum` begins just like this, with 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Exact numbers', '`Decimal` and `Fraction` have these methods, so you can calculate with them as usual.'],
        ['Paths', '`Path("a") / "b"` works because Path has `__truediv__`.'],
        ['Sorting your own objects', '`sorted` needs only `__lt__`.'],
      ],
      avoid: [
        'Nobody could guess what the sign means. A method with a name is clearer.',
        'The operation changes the object. For `+`, nobody expects that.',
      ],
    },
    { t: 'breakit', id: 'in-place', title: 'Two prices', say: 'It should print 30 and then 10.' },
    {
      t: 'recap',
      mistakes: [
        ['`sum(prices)` with your own class.', '`TypeError: unsupported operand type(s) for +: \'int\' and …`', 'sum begins with 0. Give it a start: `sum(prices, Money(0))`.'],
        ['Asking for `a > b` and `a <= b` with only `__lt__`.', '`>` works, `<=` gives a `TypeError`.', '`functools.total_ordering` adds the missing ones.'],
      ],
      points: [
        '`a + b` means `a.__add__(b)`.',
        'If the left side doesn’t know, the right side gets `__radd__`.',
        'Give back something new and leave both as they are.',
      ],
    },
    { t: 'arrange', id: 'vector', title: 'Two steps, one after the other', goal: 'Add two steps, (1, 2) and (3, 4). It prints 4 6.' },
    {
      t: 'make',
      id: 'fraction',
      title: 'Fractions',
      task: 'Write the class `Frac` with **+** and **<**. The program reads two fractions and prints their sum in lowest terms, then the smaller of the two.',
      tests: [
        { input: '1/2 1/3\n', output: '5/6\n1/3\n' },
        { input: '1/4 1/4\n', output: '1/2\n1/4\n' },
        { input: '3/10 1/2\n', output: '4/5\n3/10\n' },
        { input: '2/3 1/2\n', output: '7/6\n1/2\n' },
      ],
      hints: ['a/b + c/d is (a·d + c·b) / (b·d).', 'Divide top and bottom by `math.gcd(top, bottom)`.', 'a/b < c/d is the same as a·d < c·b, without any division.'],
      slips: [
        { id: 'not-lowest', out: ['5/6\n1/3\n', '8/16\n1/4\n', '16/20\n3/10\n', '7/6\n1/2\n'], say: 'The value is right, but not in lowest terms. Divide both numbers by their gcd.' },
        { id: 'by-top', out: ['5/6\n1/2\n', '1/2\n1/4\n', '4/5\n1/2\n', '7/6\n1/2\n'], say: 'The larger one was printed as the smaller. Comparing fractions takes top and bottom.' },
        { id: 'by-bottom', out: ['5/6\n1/3\n', '1/2\n1/4\n', '4/5\n3/10\n', '7/6\n2/3\n'], say: '2/3 came out as smaller than 1/2. A larger bottom makes smaller pieces, but the top says how many there are.' },
      ],
    },
    { t: 'check', ids: ['du-ma-match', 'du-ma-sum', 'du-ma-notimpl'] },
    {
      t: 'deeper',
      title: '+= and the other comparisons',
      blocks: [
        {
          t: 'md',
          md: `\`a += b\` asks for \`__iadd__\`. If it is missing, Python makes \`a = a + b\` out of it, and a gets a new object. Lists have \`__iadd__\` and change in place.

\`@functools.total_ordering\` builds the other comparisons, <=, > and >=, from \`__eq__\` and \`__lt__\`.

Only give an operator to a class if everyone can guess what it does. Money + Money is clear. What would User + User be?

Python has real fractions: \`from fractions import Fraction\`.

Read more: [Emulating numeric types](https://docs.python.org/3/reference/datamodel.html#emulating-numeric-types). Ramalho, *Fluent Python*, chapter 16. Lutz, *Learning Python*, the chapter on operator overloading.`,
        },
      ],
    },
  ],
}

const collection: Page = {
  id: 'collection',
  title: 'Behave like a list',
  summary: 'Four small methods, and for just works.',
  blocks: [
    {
      t: 'start',
      title: 'Why does for work with your class?',
      scene: 'You look after a bus with passengers. People ask: how many are there? Who sits in seat 2? Can you read out all the names?',
      before: 'Others reach into your object: `len(bus.names)`, `for n in bus.names`.',
      trouble: 'They depend on what is inside. If you store it in another way one day, all their code breaks.',
      idea: '`len`, `[ ]`, `in` and `for` are **questions**. If your class answers them, it can be used like a list.',
      like: [
        ['number', 'How many?', '`__len__`'],
        ['hand', 'The one in seat 2', '`__getitem__`'],
        ['loud', 'Read out all the names', '`__iter__`'],
        ['question', 'Is Asha on board?', '`__contains__`'],
      ],
      terms: [
        ['Iterator', 'What `for` gets from you. It hands out one item after the other.'],
        ['Hand on', 'To pass the question to the list you keep inside.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-story-bus', caption: 'Which questions are asked? You never see the inside.' },
    {
      t: 'reason',
      steps: [
        ['What do people want from my bus?', 'How many, who sits there, is someone on board, and all the names one by one.'],
        ['Why not let them use my list?', 'Then their code depends on my list. I could never store it in another way.'],
        ['Do I need names of my own, such as `count_people`?', 'I could. But everyone knows `len(x)` and `for` already. It would be good if these worked.'],
        ['How does `len` ask my object?', 'It calls `__len__`. In the same way `x[2]` calls `__getitem__`, and `for` calls `__iter__`.'],
        ['What does `for` need?', 'Someone who hands out one after the other, and says when it is over: an **iterator**. My inner list can give me one.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-dun-iter', caption: 'Python asks. Your class answers.' },
    { t: 'syntax', id: 'box', title: 'Hand the question on' },
    {
      t: 'recipe',
      title: 'How to build it, and why',
      steps: [
        ['Keep a normal list or dict inside: `self._items`.', 'It already knows all the answers.'],
        ['`__len__` returns `len(self._items)`.', 'Now `len(x)` works, and `if x:` too.'],
        ['`__getitem__` returns `self._items[i]`.', 'Now `x[0]` and slices work.'],
        ['`__iter__` returns `iter(self._items)`.', 'A new iterator each time, so you can loop twice.'],
      ],
    },
    {
      t: 'lab',
      id: 'empty',
      title: 'Is it true?',
      ask: {
        q: 'The basket is empty. What is printed?',
        options: ['full', 'empty', 'TypeError'],
        miss: ['An object is true unless it says otherwise, and here its length does.', '', 'Every object can stand after if.'],
        answer: 1,
        why: 'With no __bool__, Python asks __len__, and 0 counts as false.',
      },
    },
    {
      t: 'worked',
      title: 'Two songs, step by step',
      goal: 'What does Python ask when a loop goes through Dhun and Taal?',
      algo: 'pl-py-dun-iter',
      input: { a: 'Dhun Taal' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A deck of cards',
          ask: 'Your class `Deck` answers `__len__` and `__getitem__`. Does `random.choice(deck)` work?',
          work: ['`choice` asks how many there are: `len(deck)`.', 'It picks a place, and asks for `deck[i]`.', 'Your class answers both questions.'],
          answer: 'Yes, though its writers never heard of your class.',
        },
        {
          title: 'An empty playlist',
          ask: '`if playlist:` stands in a program. The class has a `__len__` that gives 0. What happens?',
          work: ['Python asks whether the object counts as true.', 'It finds no `__bool__`, so it asks `__len__`.', '0 counts as false.'],
          answer: 'The block is skipped, just as with an empty list.',
        },
        {
          title: 'Two songs with the same name',
          ask: 'The list is Dhun and Dhun. How often does the loop run?',
          algo: 'pl-py-dun-iter',
          input: { a: 'Dhun Dhun' },
          answer: 'Twice. `for` asks for the next one, not for a new one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside Python itself', '`Counter`, `deque` and `Path.parents` can all be asked with `len` and `[ ]`.'],
        ['Tables and boards', '`board[2, 1]` reads more easily than `board.get_cell(2, 1)`.'],
        ['A list with rules', 'Few methods outside, a normal list inside.'],
      ],
      avoid: [
        'A plain list would do. Then don’t wrap it.',
        'It isn’t clear what `len` would count.',
      ],
    },
    { t: 'breakit', id: 'one-shot', title: 'Twice through the team', say: 'It should print the two names on both lines.' },
    {
      t: 'recap',
      mistakes: [
        ['Letting `__iter__` return the list itself.', '`TypeError: iter() returned non-iterator of type \'list\'`', '`return iter(self._items)`'],
        ['Calling `x.__len__()` yourself.', 'It works, but is hard to read.', 'Write `len(x)`. Python makes the call.'],
      ],
      points: [
        '`len(x)`, `x[i]`, `for` and `in` are calls of your methods.',
        'The easiest way is to hand the question on to a list inside.',
        'Something of length 0 counts as false.',
      ],
    },
    {
      t: 'make',
      id: 'matrix',
      title: 'A table with a corner',
      task: 'Write the class `Table`: `t[row, col]` reads, `t[row, col] = v` writes, and cells never written are **0**. `len(t)` is how many cells were written.',
      tests: [
        { input: '3\n0 0 5\n2 1 7\n0 0 9\n2 1\n', output: '7 0 2\n' },
        { input: '1\n4 4 1\n4 4\n', output: '1 0 1\n' },
      ],
      hints: ['`t[2, 1]` calls `__getitem__((2, 1))`: the key is a tuple.', 'Keep a dict inside, with the tuple as the key.', '`self._cells.get(key, 0)` gives 0 for the others, and stores nothing.'],
      slips: [
        { id: 'read-stores', out: ['7 0 3\n', '1 0 2\n'], say: 'One cell too many. Reading an empty cell must not store anything: a defaultdict does.' },
        { id: 'counts-writes', out: ['7 0 3\n', '1 0 1\n'], say: 'A cell that was written twice is counted twice. How many different ones are there?' },
      ],
    },
    { t: 'check', ids: ['du-co-match', 'du-co-in', 'du-co-iter'] },
    {
      t: 'deeper',
      title: 'A few more',
      blocks: [
        {
          t: 'md',
          md: `| You write | Python asks |
|---|---|
| \`x in p\` | \`__contains__\`, else it goes through \`__iter__\` |
| \`p[1:3]\` | \`__getitem__\` with \`slice(1, 3)\` |
| \`p()\` | \`__call__\` |
| \`with p:\` | \`__enter__\` and \`__exit__\` |

Never call them yourself. Write \`len(p)\`, not \`p.__len__()\`.

If you want a whole dict or list with a small change, look at \`collections.abc\`: give five methods, and \`MutableMapping\` adds the rest.

Read more: [Data model](https://docs.python.org/3/reference/datamodel.html). Ramalho, *Fluent Python*, chapters 1 and 12. Beazley and Jones, *Python Cookbook*, recipes 4.2 and 8.14.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [show, equal, maths, collection]
