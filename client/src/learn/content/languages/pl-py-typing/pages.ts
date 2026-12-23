import type { Page } from '@/learn/types'

/* Type hints: the shared words. The Python is in in/python.ts. */

const hints: Page = {
  id: 'hints',
  title: 'Hints: notes on types',
  summary: 'Hints for people, and for a checker.',
  blocks: [
    { t: 'viz', algo: 'pl-py-typ-two', caption: 'Two programs read the same file.' },
    { t: 'syntax', id: 'hints', title: 'After a colon, after an arrow' },
    {
      t: 'lab',
      id: 'no-check',
      title: 'A wrong hint',
      ask: {
        q: 'The hint says int. What does Python do?',
        options: ["TypeError", "It prints hello", 'SyntaxError'],
        miss: ['Python does not check hints.', '', 'The line is correct Python.'],
        answer: 1,
        why: 'For the running program, a hint is only a note.',
      },
    },
    { t: 'breakit', id: 'float-in', title: 'Seats for a class', say: 'The checker says: "Incompatible return value type (got "float", expected "int")". It should print 3.' },
    { t: 'arrange', id: 'average', title: 'With hints', goal: 'A function takes a list of numbers and gives their average. It prints 2.0.' },
    {
      t: 'make',
      id: 'checker',
      title: 'Your own small checker',
      task: 'Python keeps the hints in `f.__annotations__`. Write `check(f, *args)`: for each argument of the wrong type print `name: expected int, got str`. If all are right, print `ok`.',
      tests: [
        { input: '1 "ab"\n', output: 'ok\n' },
        { input: '"x" 5\n', output: 'n: expected int, got str\ntext: expected str, got int\n' },
        { input: '2 7\n', output: 'text: expected str, got int\n' },
      ],
      hints: ['`f.__annotations__` is a dict: name to type, in order.', '`zip(f.__annotations__.items(), args)` pairs them with the arguments.', 'A type has a name: `wanted.__name__`, and `type(x).__name__`.'],
      slips: [
        { id: 'stops', out: ['ok\n', 'n: expected int, got str\n', 'text: expected str, got int\n'], say: 'Both arguments are wrong, but only the first is reported. Go on after a mistake.' },
        { id: 'both', out: ['ok\n', 'n: expected int, got str\ntext: expected str, got int\nok\n', 'text: expected str, got int\nok\n'], say: 'ok is printed even after a mistake. Remember whether there was one.' },
      ],
    },
    { t: 'check', ids: ['ty-hi-run', 'ty-hi-read', 'ty-hi-where'] },
    {
      t: 'deeper',
      title: 'Which checker, and where to begin',
      blocks: [
        {
          t: 'md',
          md: `Install one and point it at your file:

\`\`\`
$ pip install mypy
$ mypy main.py
main.py:4: error: Argument 1 to "double" has incompatible type "str"; expected "int"  [arg-type]
\`\`\`

Pyright does the same job, and VS Code runs it while you type.

You need not write hints everywhere. Begin with the parameters and results of functions. The checker works out the variables inside by itself. A function without any hints is not checked.

Read more: [typing](https://docs.python.org/3/library/typing.html), [mypy](https://mypy.readthedocs.io/en/stable/getting_started.html), [PEP 484](https://peps.python.org/pep-0484/). Ramalho, *Fluent Python*, chapter 8. Slatkin, *Effective Python*, "Consider Static Analysis via typing to Obviate Bugs".`,
        },
      ],
    },
  ],
}

const none: Page = {
  id: 'none',
  title: 'Maybe None',
  summary: 'The most useful thing a checker can find.',
  blocks: [
    { t: 'viz', algo: 'pl-py-typ-none', caption: 'The checker thinks along with your if.' },
    { t: 'syntax', id: 'none', title: 'This or that' },
    {
      t: 'lab',
      id: 'zero',
      title: 'if a, or if a is None?',
      ask: {
        q: 'Om is 0 years old. What is printed?',
        options: ['0', 'unknown', 'None'],
        miss: ['0 counts as false, so `or` takes the right side.', '', 'get finds the key.'],
        answer: 1,
        why: '0 or "unknown" is "unknown". Ask with `is None` if 0 is a real value.',
      },
    },
    { t: 'breakit', id: 'forgot', title: 'Next birthday', say: 'The checker says: Unsupported operand types for + ("None" and "int"). It should print None known.' },
    { t: 'arrange', id: 'first', title: 'The first, or None', goal: 'Give the first number, or None for an empty list. It prints 7 None.' },
    {
      t: 'make',
      id: 'longest',
      title: 'The longest word, if there is one',
      task: 'Write `longest(words: list[str], limit: int) -> str | None`: the longest word with **at most** limit letters, the first one if several, or None. Print it with its length, or `none fits`.',
      tests: [
        { input: '4\ntea milk rice\n', output: 'milk 4\n' },
        { input: '2\ntea milk\n', output: 'none fits\n' },
        { input: '3\ntea sugar bun\n', output: 'tea 3\n' },
      ],
      hints: ['`fits = [w for w in words if len(w) <= limit]`.', '`max(fits, key=len, default=None)` takes care of the empty list.', 'Outside: `if word is None:` before you use len.'],
      slips: [
        { id: 'last', out: ['rice 4\n', 'none fits\n', 'bun 3\n'], say: 'If several have the same length, the first one counts.' },
        { id: 'below', out: ['tea 3\n', 'none fits\n', 'none fits\n'], say: 'At most 4 letters: a word with exactly 4 is allowed.' },
        { id: 'nothing-fits', out: ['milk 4\n', { stops: 'ValueError' }, 'tea 3\n'], say: 'With limit 2 no word is left, and max of nothing is an error. What should the function give back then?' },
      ],
    },
    { t: 'check', ids: ['ty-no-write', 'ty-no-narrow', 'ty-no-list'] },
    {
      t: 'deeper',
      title: 'Other ways to narrow a type',
      blocks: [
        {
          t: 'md',
          md: `The checker also understands \`isinstance(x, str)\`, \`x == "a"\` for a \`Literal\`, \`assert x is not None\`, and match.

\`Optional[int]\` in older code is the same as \`int | None\`. It does **not** mean that the argument can be left out.

Try not to give back None for every trouble. If a missing value is a mistake of the caller, raise an exception. If it is normal, None is fine, and the hint says so.

\`Any\` switches the checking off for a value. Use it seldom.

Read more: [Type narrowing](https://mypy.readthedocs.io/en/stable/type_narrowing.html). Ramalho, *Fluent Python*, chapter 8. Slatkin, *Effective Python*, "Prefer Raising Exceptions to Returning None".`,
        },
      ],
    },
  ],
}

const generics: Page = {
  id: 'generics',
  title: 'A letter for any type',
  summary: 'What goes in comes out, and the checker knows it.',
  blocks: [
    { t: 'viz', algo: 'pl-py-typ-letter', caption: 'Look at the three cells. They change together.' },
    { t: 'syntax', id: 'gen', title: 'Square brackets behind the name' },
    {
      t: 'lab',
      id: 'both-work',
      title: 'One function, two types',
      ask: {
        q: 'What is printed?',
        options: ['9 om', 'TypeError', '9 zoya'],
        miss: ['', 'T can be any type. Nothing is checked at run time anyway.', 'last takes the one at the end.'],
        answer: 0,
        why: 'The function does the same for all lists. Only the checker makes a difference between them.',
      },
    },
    { t: 'breakit', id: 'call-type', title: 'Do it twice', say: 'The checker says: Argument 1 to "twice" has incompatible type "int"; expected "Callable[[int], int]". It should print 20.' },
    {
      t: 'make',
      id: 'group',
      title: 'Group anything',
      task: 'Write `group(xs: Iterable[T], key: Callable[[T], K]) -> dict[K, list[T]]`. The program uses it twice: for words by **first letter**, and for numbers by **even or odd**.',
      tests: [
        { input: 'bus bat car\n4 7 10\n', output: "{'b': ['bus', 'bat'], 'c': ['car']}\n{0: [4, 10], 1: [7]}\n" },
        { input: 'tea\n1 3\n', output: "{'t': ['tea']}\n{1: [1, 3]}\n" },
      ],
      hints: ['`groups: dict[K, list[T]] = {}`.', 'For each x, `key(x)` is the group it belongs to.', '`groups.setdefault(key(x), []).append(x)`.'],
      slips: [
        { id: 'only-last', out: ["{'b': ['bat'], 'c': ['car']}\n{0: [10], 1: [7]}\n", "{'t': ['tea']}\n{1: [3]}\n"], say: 'Each group has only its last element. Add to the list, do not replace it.' },
        { id: 'keys', out: ["{'b': ['b', 'b'], 'c': ['c']}\n{0: [0, 0], 1: [1]}\n", "{'t': ['t']}\n{1: [1, 1]}\n"], say: 'The groups hold the keys again. Put x itself into the list.' },
      ],
    },
    { t: 'check', ids: ['ty-ge-same', 'ty-ge-call', 'ty-ge-wide'] },
    {
      t: 'deeper',
      title: 'The old way, and ready-made shapes',
      blocks: [
        {
          t: 'md',
          md: `\`def last[T](…)\` needs Python 3.12. Before that you wrote \`T = TypeVar("T")\` first, and you will still see it in many libraries.

Take the widest type you can work with, and give back the narrowest: a parameter \`Iterable[int]\` accepts lists, sets and generators. A result \`list[int]\` tells the caller all there is to know.

More to know about: \`TypedDict\` for dicts with fixed keys, \`Literal["a", "b"]\` for a few allowed values, \`type Point = tuple[int, int]\` for a name of your own.

Read more: [Generics](https://typing.python.org/en/latest/reference/generics.html), [PEP 695](https://peps.python.org/pep-0695/). Ramalho, *Fluent Python*, chapters 8 and 15. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [hints, none, generics]
