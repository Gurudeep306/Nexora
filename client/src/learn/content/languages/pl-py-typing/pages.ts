import type { Page } from '@/learn/types'

/* Type hints: the shared words. The Python is in in/python.ts. */

const hints: Page = {
  id: 'hints',
  title: 'Hints: notes on types',
  summary: 'Hints for people, and for a checker.',
  blocks: [
    {
      t: 'start',
      title: 'What goes in here?',
      scene: 'A box for a machine has two holes, one round and one square, each with a label. Nobody has to try which part fits where.',
      before: 'Without hints, a function says only `seats(rows, per_row)`. You must read its code to learn what it wants.',
      trouble: 'A wrong value shows up only when that line runs. That may be weeks later, at a user’s computer.',
      idea: 'A **type hint** is a label: `n` is an `int`. Another program, the **checker**, reads the labels before you run anything.',
      like: [
        ['tag', 'The label on the hole', '`n: int`'],
        ['route', 'What comes out at the end', '`-> str`'],
        ['eye', 'The inspector who compares parts and labels', 'the **checker**'],
      ],
      but: 'A square part doesn’t go into a round hole. Python lets a wrong value in all the same.',
      terms: [
        ['Type', 'The kind of a value: `int`, `str`, `list`.'],
        ['Checker', 'A program such as mypy or Pyright. It reads your code without running it.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-typ-story-holes', caption: 'When do you notice the mistake: with the label, or without?' },
    {
      t: 'reason',
      steps: [
        ['When does a wrong value show itself?', 'Only when the line that uses it runs. If that line runs seldom, it can take weeks.'],
        ['Could someone see it earlier?', 'Someone who reads the code could, if it said what each value is meant to be.'],
        ['Where would I write that?', 'Right at the function: what goes in, and what comes out. That is where everybody looks.'],
        ['Who reads it?', 'People do. But a program could do it too, every time, and it never gets tired.'],
        ['Does Python itself stop a wrong value, then?', 'No. It keeps the note and goes on. Comparing is the work of another program, the **checker**.'],
        ['What are these notes called?', '**Type hints**: `n: int` for what goes in, `-> str` for what comes out.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-typ-two', caption: 'Two programs read the same file.' },
    { t: 'syntax', id: 'hints', title: 'After a colon, after an arrow' },
    {
      t: 'recipe',
      title: 'Where to write hints, and why',
      steps: [
        ['After each parameter, a colon and the type: `n: int`.', 'Whoever calls the function sees what it wants.'],
        ['After the brackets, an arrow and the result: `-> str`.', 'Whoever uses the result knows what they get.'],
        ['For lists, say what is inside: `list[int]`.', 'Only then can the checker look at the items.'],
        ['Run the checker over the file.', 'Python itself does nothing with the hints.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A number goes in',
      goal: 'Now x is 21. What does each of the two programs say?',
      algo: 'pl-py-typ-two',
      input: { x: '21' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Reading a label',
          ask: '`def bill(prices: list[int], name: str) -> str:` What may you hand in, and what do you get?',
          work: ['First a list with whole numbers in it.', 'Then a text, the name.', 'After the arrow: a text comes back.'],
          answer: '`bill([40, 25], "Om")` fits. You didn’t need to read one line of its code.',
        },
        {
          title: 'Which call is wrong?',
          ask: '`area(w: int, h: int) -> int` is called as `area(3, 4)` and as `area("3", 4)`. What happens?',
          work: ['The first one fits.', 'In the second, `"3"` is a `str`, and w is an `int`. The checker reports it.', 'Python runs it all the same: `"3" * 4` is `"3333"`.'],
          answer: 'The second. No error when it runs, only a silly area.',
        },
        {
          title: 'Zero',
          ask: 'Now x is 0. Does either of the two complain?',
          algo: 'pl-py-typ-two',
          input: { x: '0' },
          answer: 'Neither. 0 is an `int`, and 0 · 2 is 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['While you type', 'Your editor knows the type, and offers the right methods after the dot.'],
        ['Large programs with many people', 'The label is still true when the author is away.'],
        ['Tools that use the hints', 'FastAPI reads them to check what a web page sends.'],
      ],
      avoid: [
        'Ten lines that you throw away tomorrow.',
        'As protection against bad input. Hints check nothing while the program runs.',
      ],
    },
    { t: 'breakit', id: 'float-in', title: 'Seats for a class', say: 'The checker says: "Incompatible return value type (got "float", expected "int")". It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `def f(int n)` as in C or Java.', '`SyntaxError`', 'The name first, then the type: `n: int`.'],
        ['Writing `def f(n=int)` with an equals sign.', 'n is the type `int` itself when nothing is given.', 'A colon for the type, `=` for a default.'],
      ],
      points: [
        'Colon after a name, arrow before the result.',
        'Python runs the program with or without hints.',
        'The checker finds mistakes in lines that haven’t run yet.',
      ],
    },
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
    {
      t: 'start',
      title: 'And if there is nothing?',
      scene: 'You look for a phone number in a list. Maybe the person isn’t in it. Then you must not dial, you must first look whether there is a number.',
      before: 'You use the result at once, because it was always there when you tried it.',
      trouble: 'One day someone isn’t in the list. `None + 1` stops the program, at a user’s computer.',
      idea: '`int | None` says openly: here comes a number **or nothing**. The checker then insists that you look first.',
      like: [
        ['search', 'Looking someone up', 'a function that returns `int | None`'],
        ['eye', '“Is there one?”', '`if x is None:`'],
        ['phone', 'Only now you dial', 'using x as an `int`'],
      ],
      terms: [
        ['`None`', 'The value for “nothing there”. It has a type of its own.'],
        ['Narrow', 'After your test, the checker knows more: of “int or None”, only int is left.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-typ-story-phone', caption: 'Call asha too. What do you know after you have asked?' },
    {
      t: 'reason',
      steps: [
        ['What can come out when I look something up?', 'What I looked for, or nothing. Both are normal.'],
        ['Why do I forget the second one?', 'Because it didn’t happen when I tried it. The names I tried were all in the list.'],
        ['Who could remind me?', 'The function, if its label says: “a number, or nothing”.'],
        ['What must I do with such an answer?', 'Ask which of the two it is, before I use it.'],
        ['And after I have asked?', 'Then I know. In the branch behind the `if` it is a number, and I may do what I do with numbers.'],
        ['How is that written?', '**`int | None`**. After `if x is None: return`, the checker knows that x is an `int`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-typ-none', caption: 'The checker thinks along with your if.' },
    { t: 'syntax', id: 'none', title: 'This or that' },
    {
      t: 'recipe',
      title: 'How to treat a maybe, and why',
      steps: [
        ['Write it into the result: `-> int | None`.', 'The caller is warned.'],
        ['Keep the answer in a name.', 'You will need it for the test and afterwards.'],
        ['Ask `if x is None:` and deal with that case at once.', 'From there on, x is surely a number.'],
        ['Then use x as usual.', 'The checker agrees, and the program can’t fail here.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Someone who isn’t there',
      goal: 'Ask for zoya. What happens on the way?',
      algo: 'pl-py-typ-none',
      input: { k: 'zoya' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A nickname',
          ask: '`nick: str | None`. You want to print it in capitals. What is missing in `print(nick.upper())`?',
          work: ['nick may be `None`, and `None` has no `upper`.', 'So first ask: `if nick is not None:`.', 'Inside, nick is a `str`.'],
          answer: 'The question. The checker marks this line until you ask.',
        },
        {
          title: 'Zero is not nothing',
          ask: '`marks: int | None`. Somebody writes `if marks:` to see whether there are any. The mark is 0. What happens?',
          work: ['0 counts as false.', 'So a real mark of 0 is treated like “no mark”.', '`if marks is not None:` asks the right question.'],
          answer: 'The 0 is lost. Say `is None` when you mean it.',
        },
        {
          title: 'Asha is there',
          ask: 'Ask for asha. Which way does the code go?',
          algo: 'pl-py-typ-none',
          input: { k: 'asha' },
          answer: 'Past the `if`, to `a + 1`: 20.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching', '`re.search` and `dict.get` give None when there is nothing.'],
        ['Values nobody has filled in yet', 'An end date, a second phone number.'],
        ['Database fields that may be empty', 'NULL arrives in Python as `None`.'],
      ],
      avoid: [
        'Something missing is really a mistake. Raise an error that says so.',
        'An empty list would also do. Then the caller needs no test.',
      ],
    },
    { t: 'breakit', id: 'forgot', title: 'Next birthday', say: 'The checker says: Unsupported operand types for + ("None" and "int"). It should print None known.' },
    {
      t: 'recap',
      mistakes: [
        ['Testing with `if x == "None"`.', 'The test is never true.', 'None isn’t a text. Write `if x is None`.'],
        ['Forgetting `return` on one of the paths.', 'The function gives None there, without a word.', 'With `-> int`, the checker reports it.'],
      ],
      points: [
        '`int | None` means a number or nothing.',
        'Ask with `is None`, because 0 and `""` count as false too.',
        'After the test, the checker knows which one it is.',
      ],
    },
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
    {
      t: 'start',
      title: 'Whatever you put in, you get out',
      scene: 'A cloakroom takes coats, bags and umbrellas. Give a coat, and you get a coat back. The rule is the same for everything.',
      before: 'You write `list` in and `object` out, or no hints at all.',
      trouble: 'The checker then no longer knows that a list of numbers gives a number, and misses your mistakes.',
      idea: 'A **letter** such as `T` stands for any type. A list of `T` goes in, one `T` comes out: from numbers, a number.',
      like: [
        ['ticket', 'The same number on both halves', 'the same letter `T` twice'],
        ['umbrella', 'What you hand in', '`list[T]`'],
        ['hand', 'What you get back', '`-> T`'],
      ],
      terms: [
        ['Type parameter', 'The letter in square brackets behind the name: `def last[T]`.'],
        ['Generic', 'Written for any type, and still exact.'],
        ['`Callable`', 'The type of a function. `Callable[[int], str]` takes an int and gives a str.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-typ-story-cloak', caption: 'Compare the two rules, the one with T and the one with “a thing”.' },
    {
      t: 'reason',
      steps: [
        ['My function gives the last item of a list. Which type is that?', 'It depends on the list. From numbers a number, from texts a text.'],
        ['Can I write one hint for all of these?', '`object` fits everything. But then the checker knows nothing about the result any more.'],
        ['Should I write one function for each type?', 'The code would be the same each time. That can’t be right.'],
        ['What do I really want to say?', '“Whatever is in the list, the same comes out.” It is about two places being **equal**, not about one type.'],
        ['How do you say that two places are equal?', 'As in maths: use the same letter twice. T here, and T there.'],
        ['What is that called?', 'A **type parameter**, and the function is **generic**: `def last[T](xs: list[T]) -> T`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-typ-letter', caption: 'Look at the three cells. They change together.' },
    { t: 'syntax', id: 'gen', title: 'Square brackets behind the name' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Write the function for one type first.', 'You see what it needs.'],
        ['Does it never use what the type can do? Then put a letter.', 'The code doesn’t change, only the hints.'],
        ['Put the letter in brackets after the name: `def last[T](…)`.', 'So the checker knows it is a letter and no class.'],
        ['Use the same letter wherever the type must be the same.', 'That is the whole message.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'Call it with 3. What is T, and what may you do with the result?',
      algo: 'pl-py-typ-letter',
      input: { n: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Turning a pair round',
          ask: '`swap(("Om", 19))` gives `(19, "Om")`. How many letters does its hint need?',
          work: ['The two values may have different types. So one letter isn’t enough.', 'In: a tuple of A and B. Out: a tuple of B and A.', '`def swap[A, B](p: tuple[A, B]) -> tuple[B, A]`'],
          answer: 'Two.',
        },
        {
          title: 'Does it need a letter?',
          ask: '`def count(xs: list[int]) -> int` gives the number of items. Should it also take a list of texts?',
          work: ['It never looks at the items, so any list will do.', 'The result is always an `int`. Nothing has to be equal to it.', '`list[object]` would refuse a `list[str]`, so use `Sequence[object]`.'],
          answer: 'Yes, but no letter is needed: a letter that stands only once says nothing.',
        },
        {
          title: 'Another number',
          ask: 'Call it with 0. Is T still int?',
          algo: 'pl-py-typ-letter',
          input: { n: '0' },
          answer: 'Yes. T comes from the type, not from the value.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists and dicts', '`list[int]` and `dict[str, int]` work in the same way.'],
        ['Helpers for everything', '`max`, `sorted`, or your own `group`.'],
        ['Your own containers', 'A `Stack[int]` gives back numbers.'],
      ],
      avoid: [
        'The letter would stand there only once. Then it links nothing; use `object`.',
        'Only two types are possible. `int | str` says that better.',
      ],
    },
    { t: 'breakit', id: 'call-type', title: 'Do it twice', say: 'The checker says: Argument 1 to "twice" has incompatible type "int"; expected "Callable[[int], int]". It should print 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `Any` instead of T.', 'The checker stops finding mistakes in what comes out.', 'Use T: it remembers the type.'],
        ['Running the brackets on an old Python.', 'Before 3.12, a `SyntaxError`.', 'There you write `T = TypeVar("T")` first.'],
      ],
      points: [
        'The same letter means the same type.',
        'The checker fills in the letter at each call.',
        'At run time, nothing changes.',
      ],
    },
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
