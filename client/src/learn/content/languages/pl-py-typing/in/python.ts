import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Type hints. Outputs are recorded from real runs, the checker's messages from mypy. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-typ-two': prog`
def double(n: int) -> int: # @start,note,skip
    return n * 2

print(double({=x}))        # @check,run
`,
    'pl-py-typ-none': prog`
ages = {"asha": 19, "zoya": 21}

def older(k: str) -> int | None:
    a = ages.get(k)      # @get
    if a is None:        # @inside
        return None      # @left
    return a + 1         # @use

print(older("{=k}")   # @after
      or "unknown")
`,
    'pl-py-typ-letter': prog`
def last[T](xs: list[T]) -> T: # @start
    return xs[-1]        # @back,str

a = last([{=n}, 8])      # @fill
b = last(["om"])         # @again
# T, not object   @after
`,
  },
  syntax: {
    hints: [
      'def price(',
      ['name: str', 'a parameter and its type'],
      ', ',
      ['count: int = 1', 'with a default'],
      ') ',
      ['-> float', 'what comes back'],
      ':\n    ',
      ['prices: dict[str, float] = {}', 'a variable, where the checker cannot guess'],
      '\n    ...',
    ],
    none: [
      'def find(x: str) -> ',
      ['int | None', 'an int, or None'],
      ': ...\n\n',
      ['i = find("om")', 'here i can be both'],
      '\n',
      ['if i is not None:', 'rules None out'],
      '\n    ',
      ['print(i + 1)', 'here i is an int'],
    ],
    gen: [
      'from collections.abc import Callable, Iterable\n\ndef last',
      ['[T]', 'T stands for any type (Python 3.12)'],
      '(xs: ',
      ['list[T]', 'a list of them'],
      ') -> ',
      ['T', 'one of the same kind'],
      ': ...\n\ndef each(f: ',
      ['Callable[[int], str]', 'a function: int in, str out'],
      ', xs: ',
      ['Iterable[int]', 'anything you can loop over'],
      '): ...',
    ],
  },
  bridge: {},
  labs: {
    'no-check': {
      code: prog`
count: int = "hello"
print(count)
`,
      out: 'hello\n',
    },
    zero: {
      code: prog`
ages = {"asha": 19, "om": 0}
print(ages.get("om")
      or "unknown")
`,
      out: 'unknown\n',
    },
    'both-work': {
      code: prog`
from typing import TypeVar

T = TypeVar("T")

def last(xs: list[T]) -> T:
    return xs[-1]

print(last([4, 9]),
      last(["zoya", "om"]))
`,
      out: '9 om\n',
    },
  },
  breaks: {
    'float-in': {
      code: prog`
def rows(pupils: int) -> int:
    return pupils / 10

for i in range(rows(30)):
    row = i + 1
print(row)
`,
      line: 2,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 4, in <module>\n    for i in range(rows(30)):\n             ~~~~~^^^^^^^^^^\nTypeError: 'float' object cannot be interpreted as an integer",
      match: "TypeError: 'float' object cannot be interpreted as an integer",
      why: 'A / always gives a float, also 30 / 10. Python notices it only at range. The checker points at the line that is wrong.',
      fix: prog`
def rows(pupils: int) -> int:
    return pupils // 10

for i in range(rows(30)):
    row = i + 1
print(row)
`,
      out: '3\n',
    },
    forgot: {
      code: prog`
ages = {"asha": 19}

def next_age(name: str) -> str:
    age = ages.get(name)
    return str(age + 1)

print(next_age("om"))
`,
      line: [5, 4],
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 7, in <module>\n    print(next_age(\"om\"))\n          ~~~~~~~~^^^^^^\n  File \"main.py\", line 5, in next_age\n    return str(age + 1)\n               ~~~~^~~\nTypeError: unsupported operand type(s) for +: 'NoneType' and 'int'",
      match: "unsupported operand type(s) for +: 'NoneType' and 'int'",
      why: 'get gives None for a name that is not there. Nobody asked for that case before calculating.',
      fix: prog`
ages = {"asha": 19}

def next_age(name: str) -> str:
    age = ages.get(name)
    if age is None:
        return "None known"
    return str(age + 1)

print(next_age("om"))
`,
      out: 'None known\n',
    },
    'call-type': {
      code: prog`
from collections.abc import Callable

def twice(
    f: Callable[[int], int],
    x: int,
) -> int:
    return f(f(x))

def double(n: int) -> int:
    return n * 2

print(twice(double(5), 5))
`,
      line: 12,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 12, in <module>\n    print(twice(double(5), 5))\n          ~~~~~^^^^^^^^^^^^^^\n  File \"main.py\", line 7, in twice\n    return f(f(x))\n             ~^^^\nTypeError: 'int' object is not callable",
      match: "TypeError: 'int' object is not callable",
      why: 'double(5) is a number, 10. twice wants the function itself: double, without brackets.',
      fix: prog`
from collections.abc import Callable

def twice(
    f: Callable[[int], int],
    x: int,
) -> int:
    return f(f(x))

def double(n: int) -> int:
    return n * 2

print(twice(double, 5))
`,
      out: '20\n',
    },
  },
  arrange: {
    average: {
      lines: ['def average(xs: list[int]) {{->|:}} float:', '    total = sum(xs)', '    return total / {{len(xs)|xs}}', 'print(average([1, 2, 3]))'],
      out: '2.0\n',
    },
    first: {
      lines: ['def first(xs: list[int]) -> int | None:', '    if {{not xs|xs}}:', '        return {{None|0}}', '    return xs[0]'],
      after: '\nprint(first([7, 8]), first([]))',
      out: '7 None\n',
    },
  },
  makes: {
    checker: {
      starter: 'import json\n\ndef repeat(n: int, text: str):\n    return text * n\n\ndef check(f, *args):\n    print("ok")  # your code here\n\ncheck(repeat, *[json.loads(p) for p in input().split()])\n',
      idiom: 'The library `typeguard` does this for real programs, for lists and unions as well.',
    },
    longest: {
      starter: 'def longest(words: list[str], limit: int) -> str | None:\n    return None  # your code here\n\nlimit = int(input())\nword = longest(input().split(), limit)\nprint("none fits")  # and here\n',
      idiom: '`max(…, default=None)` and `next(…, None)` give None instead of an error for an empty list.',
    },
    group: {
      starter: 'from collections.abc import Callable, Iterable\nfrom typing import TypeVar\n\nT = TypeVar("T")\nK = TypeVar("K")\n\ndef group(xs: Iterable[T], key: Callable[[T], K]) -> dict[K, list[T]]:\n    return {}  # your code here\n\nprint(group(input().split(), lambda w: w[0]))\nprint(group(map(int, input().split()), lambda n: n % 2))\n',
      idiom: 'Since Python 3.12: `def group[T, K](xs: Iterable[T], …)`, without the two TypeVar lines.',
    },
  },
}
export default pack
