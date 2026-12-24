import type { Page } from '@/learn/types'

/* Special methods: the shared words. The Python is in in/python.ts. */

const show: Page = {
  id: 'show',
  title: 'An object that shows itself',
  summary: 'Text that you can read.',
  blocks: [
    { t: 'viz', algo: 'pl-py-dun-show', caption: 'Try it with __str__ as well: write yes.' },
    { t: 'syntax', id: 'both', title: 'One for people, one for programmers' },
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
    { t: 'breakit', id: 'returns', title: 'A bus', say: 'It should print Bus 42.' },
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
    { t: 'viz', algo: 'pl-py-dun-hash', caption: 'First the drawer, then the comparison.' },
    { t: 'syntax', id: 'pair', title: 'Always the two together' },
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
    { t: 'breakit', id: 'no-hash', title: 'Seats in a set', say: 'It should print 1: both are the same seat.' },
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
    { t: 'viz', algo: 'pl-py-dun-plus', caption: 'Left first, then right.' },
    { t: 'syntax', id: 'ops', title: 'One sign, one method' },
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
    { t: 'breakit', id: 'in-place', title: 'Two prices', say: 'It should print 30 and then 10.' },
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
    { t: 'viz', algo: 'pl-py-dun-iter', caption: 'Python asks. Your class answers.' },
    { t: 'syntax', id: 'box', title: 'Hand the question on' },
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
    { t: 'breakit', id: 'one-shot', title: 'Twice through the team', say: 'It should print the two names on both lines.' },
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
