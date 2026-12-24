import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* itertools and functools. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-itt-lazy': prog`
numbers = count({=a}, {=s})   # @start
few = islice(numbers, {=n})  # @start

print(list(few))         # @ask,after
`,
    'pl-py-itt-pairs': prog`
players = "{=w}"      # @start

for a, b in combinations(
        players, 2):  # @pair
    print(a + b)      # @pair
# each pair once   @after
`,
    'pl-py-itt-runs': prog`
word = "{=w}"            # @start

for k, g in groupby(word):
    n = len(list(g))     # @group
    print(k, n)          # @group
# the text is over   @after
`,
    'pl-py-itt-cache': prog`
@cache                   # @hit,keep
def fib(n):              # @call
    if n < 2:
        return n         # @base
    return (fib(n - 1)
          + fib(n - 2))  # @keep

print(fib({=n}))         # @after
`,
  },
  syntax: {
    lazy: [
      'from itertools import (\n    ',
      ['count, cycle, chain, islice', 'all four hand out values one by one'],
      ')\n\n',
      ['count(1)', '1, 2, 3 and so on, without end'],
      '\n',
      ['cycle("ab")', 'a, b, a, b, without end'],
      '\n',
      ['chain(xs, ys)', 'all of xs, then all of ys, nothing copied'],
      '\n',
      ['islice(count(1), 3)', 'at most three; works where [:3] does not'],
    ],
    three: [
      ['combinations("ABC", 2)', 'AB AC BC: order does not matter'],
      '\n',
      ['permutations("ABC", 2)', 'AB and BA are two different ones'],
      '\n',
      ['product("AB", "12")', 'each from the left with each from the right'],
      '\n',
      ['product("AB", repeat=2)', 'with itself: AA AB BA BB'],
    ],
    groupby: [
      'for ',
      ['key', 'what the items of this group share'],
      ', ',
      ['group', 'the items, one by one; use them now'],
      ' in groupby(\n        ',
      ['sorted(words, key=len)', 'sort first if you want one group per key'],
      ',\n        ',
      ['key=len', 'what to compare; leave out for the item itself'],
      '):\n    print(key, list(group))',
    ],
    tools: [
      'from functools import cache, partial, reduce\n\n',
      ['@cache', 'keeps every answer of the function below'],
      '\ndef price(code):\n    return look_up(code)\n\n',
      ['partial(print, end=" ")', 'print with this argument already filled in'],
      '\n',
      ['reduce(max, nums)', 'max of two, again and again, until one is left'],
    ],
  },
  bridge: {},
  labs: {
    'goes-on': {
      code: prog`
from itertools import count, islice

nums = count(1)
first = list(islice(nums, 2))
second = list(islice(nums, 2))
print(first, second)
`,
      out: '[1, 2] [3, 4]\n',
    },
    'how-many': {
      code: prog`
from itertools import (
    combinations, permutations,
    product)

a = combinations("ABC", 2)
b = permutations("ABC", 2)
c = product("ABC", repeat=2)
print(len(list(a)),
      len(list(b)),
      len(list(c)))
`,
      out: '3 6 9\n',
    },
    'by-length': {
      code: prog`
from itertools import groupby

words = ["to", "be",
         "mango", "cat"]
by = groupby(words, key=len)
for n, group in by:
    print(n, *group)
`,
      out: '2 to be\n5 mango\n3 cat\n',
    },
    once: {
      code: prog`
from functools import cache

@cache
def square(x):
    print("work", end=" ")
    return x * x

square(4)
square(5)
print(square(4))
`,
      out: 'work work 16\n',
    },
  },
  breaks: {
    cut: {
      code: prog`
from itertools import count

numbers = count(10)
print(*numbers[:3])
`,
      line: 4,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 4, in <module>\n    print(*numbers[:3])\n           ~~~~~~~^^^^\nTypeError: 'itertools.count' object is not subscriptable",
      match: "TypeError: 'itertools.count' object is not subscriptable",
      why: 'Brackets need something that is all there already. count only knows its next number, so ask for three with islice.',
      fix: prog`
from itertools import count, islice

numbers = count(10)
print(*islice(numbers, 3))
`,
      out: '10 11 12\n',
    },
    dice: {
      code: prog`
from itertools import combinations

faces = range(1, 7)
dice = combinations(faces, 2)
fours = [t for t in dice
         if sum(t) == 4]
print(len(fours))
`,
      line: 4,
      kind: 'wrong',
      shows: '1\n',
      why: 'combinations gives each pair once and never 2 with 2. Two dice are two separate throws, so every face meets every face.',
      fix: prog`
from itertools import product

faces = range(1, 7)
dice = product(faces, repeat=2)
fours = [t for t in dice
         if sum(t) == 4]
print(len(fours))
`,
      out: '3\n',
    },
    unsorted: {
      code: prog`
from itertools import groupby

cities = [("MH", "Pune"),
          ("KA", "Mysuru"),
          ("MH", "Nashik")]
state = lambda c: c[0]
count = {}
groups = groupby(cities, state)
for key, g in groups:
    count[key] = len(list(g))
for key, n in count.items():
    print(key, n)
`,
      line: [8, 3],
      kind: 'wrong',
      shows: 'MH 1\nKA 1\n',
      why: 'MH came in two groups, and the second one overwrote the first. Sort by state, and all of MH stand together.',
      fix: prog`
from itertools import groupby

cities = [("MH", "Pune"),
          ("KA", "Mysuru"),
          ("MH", "Nashik")]
state = lambda c: c[0]
count = {}
cities.sort(key=state)
groups = groupby(cities, state)
for key, g in groups:
    count[key] = len(list(g))
for key, n in count.items():
    print(key, n)
`,
      out: 'KA 1\nMH 2\n',
    },
    lists: {
      code: prog`
from functools import cache

@cache
def total(nums):
    return sum(nums)

print(total([1, 2, 3]))
`,
      line: 7,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 7, in <module>\n    print(total([1, 2, 3]))\n          ~~~~~^^^^^^^^^^^\nTypeError: unhashable type: 'list'",
      match: "TypeError: unhashable type: 'list'",
      why: 'The cache is a dict, and the argument is its key. A list can change, so it cannot be a key. A tuple can.',
      fix: prog`
from functools import cache

@cache
def total(nums):
    return sum(nums)

print(total((1, 2, 3)))
`,
      out: '6\n',
    },
  },
  arrange: {
    menu: {
      before: 'from itertools import product\n',
      lines: ['drinks = ["tea", "milk"]', 'snacks = ["bun", "roll"]', 'for {{d, s|s, d}} in product({{drinks, snacks|snacks, drinks}}):', '    print(d + "-" + s)'],
      out: 'tea-bun\ntea-roll\nmilk-bun\nmilk-roll\n',
      free: [[0, 1]],
    },
    streak: {
      before: 'from itertools import groupby\n\ngames = "WWLWWWLLLL"',
      lines: ['best = 0', 'for result, run in {{groupby|sorted}}(games):', '    n = len({{list(run)|result}})', '    if result == "{{W|L}}":', '        best = max(best, n)', 'print(best)'],
      out: '3\n',
    },
  },
  makes: {
    turns: {
      starter: 'from itertools import cycle\n\nnames = input().split()\njobs = input().split()\n# your code here\n',
      idiom: 'cycle beats counting with `i % len(names)`: no index, and nothing to get wrong.',
    },
    voucher: {
      starter: 'from itertools import combinations\n\nvoucher = int(input())\nprices = [int(x) for x in input().split()]\n# your code here\n',
      idiom: 'For very long lists, a dict of prices already seen finds the partners in a single walk.',
    },
    squeeze: {
      starter: 'from itertools import groupby\n\nword = input()\n# your code here\n',
      idiom: '`sum(1 for _ in run)` counts a run without building a list.',
    },
    stairs: {
      starter: 'from functools import cache\n\ndef ways(n):\n    return 0  # your code here\n\nprint(ways(int(input())))\n',
      idiom: 'Recursion plus `@cache` is dynamic programming from the top. The DSA course goes on from here.',
    },
  },
}
export default pack
