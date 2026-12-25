import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-pass-copy': prog`
def grow(n):
    n = n + {=add}               # @change
    return n                     # @give

x = {=x}                         # @start
grow(x)                          # @call1,ret1
x = grow(x)                      # @call2,ret2
print(x)                         # @done`,
    'pl-pass-swap': prog`
def swapped(p, q):               # @call
    return q, p                  # @give

a, b = swapped(a, b)             # @start,first,second
print(a, b)                      # @done`,
    'pl-pass-share': prog`
def change(xs):                  # @call
    xs[0] = 9                    # @put
    xs = [0]                     # @point

change(nums)                     # @start
print(nums)                      # @done`,
    'pl-pass-lend': prog`
def total(xs):                   # @call
    result = 0
    for x in xs:
        result += x              # @add
    return result                # @give

print(total(nums))               # @start,done`,
    'pl-pass-string': prog`
def shout(s):                    # @call
    s = s + "!"                  # @add

shout(word)                      # @start
print(word)                      # @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s name: gets the new value'],
      ' = ',
      ['grow', 'works with its own n'],
      '(',
      ['x', 'read here, and passed in'],
      ')',
    ],
    references: [
      ['a, b', 'two names, filled in order'],
      ' = ',
      ['swapped(a, b)', 'hands two values back'],
      '\n\ndef swapped(p, q):\n    return ',
      ['q, p', 'the other way round'],
    ],
    sharing: [
      'def change(xs):\n    ',
      ['xs[0] = 9', 'writes into the caller\'s list'],
      '\n    ',
      ['xs = [0]', 'moves only this name'],
    ],
    readonly: [
      'own = ',
      ['sorted(xs)', 'a new, sorted list: xs stays'],
      '\nown = ',
      ['list(xs)', 'a copy to do with as you like'],
      '\n',
      ['xs.sort()', 'sorts the shared list itself'],
    ],
    strings: [
      'def shout(s):\n    return ',
      ['s + "!"', 'builds a new text'],
      '\n\n',
      ['word', 'now leads to the new text'],
      ' = shout(word)',
    ],
  },
  bridge: {
    values: {
      code: prog`
def grow(n):
    n += 10
    return n

x = grow(x)`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'The caller\'s x is safe.' },
        change: { code: 'n += 10', look: 'n += 10' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
def swapped(p, q):
    return q, p

a, b = swapped(a, b)`,
      rows: {
        takes: { none: true, instead: 'Take plain values and hand the new ones back.' },
        call: { code: 'a, b = swapped(a, b)', look: 'a, b =' },
        touch: { none: true, instead: 'The caller stores what comes back.' },
      },
    },
    sharing: {
      code: prog`
def change(xs):
    xs[0] = 9

change(nums)`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'shares', note: 'Both names lead to one list.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'seen', note: 'The caller sees it.' },
        copy: { code: 'list(nums)', look: 'list(nums)', note: 'Or nums[:] or nums.copy().' },
      },
    },
    readonly: {
      code: prog`
def total(xs):
    result = 0
    for x in xs:
        result += x
    return result`,
      rows: {
        promise: { none: true, instead: 'Pass a tuple, or trust the function.' },
        fixed: { code: 'nums = (1, 2)', look: 'tuple', note: 'A tuple never changes.' },
      },
    },
    strings: {
      code: prog`
def shout(s):
    return s + "!"

word = shout(word)`,
      rows: {
        inplace: { none: true, instead: 'Build a new text: "H" + s[1:]' },
        join: { code: 's + "!"', look: 's + "!"' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
def grow(n):
    n += 10
    return n


x = 5
grow(x)
print(x)
x = grow(x)
print(x)
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
def added(total, n):
    return total + n


total = 5
total = added(total, 3)
total = added(total, 4)
print(total)
`,
      out: '12\n',
      ask: { why: 'Each result is stored in total before the next call: 5, 8, 12.' },
    },
    sharing: {
      code: prog`
def change(xs):
    xs[0] = 9
    xs = [0]
    print("inside:", *xs)


nums = [1, 2, 3]
change(nums)
print(*nums)
`,
      out: 'inside: 0\n9 2 3\n',
    },
    readonly: {
      code: prog`
def smallest(xs):
    own = list(xs)            # a copy to sort
    own.sort()
    return own[0]


nums = [3, 1, 2]
print("smallest", smallest(nums))
print(*nums)
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
def shout(s):
    s = s + "!"
    print(s)


word = "hi"
shout(word)
print(word)
`,
      out: 'hi!\nhi\n',
    },
  },
  breaks: {
    values: {
      code: prog`
def half_off(price):
    price = price // 2
    print("sale:", price)


price = 80
half_off(price)
print("to pay:", price)
`,
      kind: 'wrong',
      line: [2, 7],
      shows: 'sale: 40\nto pay: 80\n',
      why: 'half_off changed its own price. The two only share a name.',
      fix: prog`
def half_off(price):
    return price // 2


price = 80
price = half_off(price)
print("to pay:", price)
`,
      out: 'to pay: 40\n',
    },
    references: {
      code: prog`
def swap(a, b):
    a, b = b, a
    print("inside:", a, b)


a, b = 1, 2
swap(a, b)
print("outside:", a, b)
`,
      kind: 'wrong',
      line: [1, 7],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'swap changed its own two names. The caller\'s names still lead to the old numbers.',
      fix: prog`
def swapped(a, b):
    return b, a


a, b = 1, 2
a, b = swapped(a, b)
print("outside:", a, b)
`,
      out: 'outside: 2 1\n',
    },
    double: {
      code: prog`
def double_sum(xs):
    for i in range(len(xs)):
        xs[i] *= 2
    return sum(xs)


prices = [10, 20]
print("double:", double_sum(prices))
print("first price:", prices[0])
`,
      kind: 'wrong',
      line: 3,
      shows: 'double: 60\nfirst price: 20\n',
      why: 'Working out the sum also doubled the caller\'s prices.',
      fix: prog`
def double_sum(xs):
    return sum(x * 2 for x in xs)


prices = [10, 20]
print("double:", double_sum(prices))
print("first price:", prices[0])
`,
      out: 'double: 60\nfirst price: 10\n',
    },
    readonly: {
      code: prog`
def first(xs):
    xs[0] = 0
    return xs[0]


nums = (3, 1, 2)              # a tuple
print(first(nums))
`,
      kind: 'runtime',
      line: 2,
      shows: "TypeError: 'tuple' object does not support item assignment",
      match: 'does not support item assignment',
      why: 'A tuple cannot change. It guards the caller, but only when the line runs.',
      fix: prog`
def first(xs):
    return xs[0]


nums = (3, 1, 2)              # a tuple
print(first(nums))
`,
      out: '3\n',
    },
    upper: {
      code: prog`
word = "hi"
word.upper()
print(word)
`,
      kind: 'wrong',
      line: 2,
      shows: 'hi\n',
      why: 'upper makes a new text and hands it back. Nobody stored it.',
      fix: prog`
word = "hi"
word = word.upper()
print(word)
`,
      out: 'HI\n',
    },
  },
  arrange: {
    twice: {
      before: prog`
word = "hi"
`,
      lines: [
        'def shout(s):',
        '    return {{s + "!"|s|"!"}}',
        'word = shout(word)',
        'word = shout(word)',
        'print(word)',
      ],
      out: 'hi!!\n',
    },
    swap: {
      lines: [
        'def swapped(p, q):',
        '    return {{q, p|p, q|q}}',
        'a, b = 1, 2',
        'a, b = swapped(a, b)',
        'print(a, b)',
      ],
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
def grow(n):
    return n + 10


x = int(input())
grow(x)
grow(x)
grow(x)
print(x)
`,
      idiom: 'A loop does it: `for _ in range(3): x = grow(x)`.',
    },
    swap: {
      starter: prog`
def swapped(p, q):
    p = q
    q = p
    return p, q


a, b = map(int, input().split())
a, b = swapped(a, b)
print(a, b)
`,
      idiom: '`a, b = b, a` needs no function at all.',
    },
    raise: {
      starter: prog`
def raise_all(xs, k):
    for x in xs:
        x += k


k = int(input())
xs = [int(word) for word in input().split()]
raise_all(xs, k)
print(*xs)
`,
      idiom: 'Many would build a new list instead: `[x + k for x in xs]`.',
    },
    middle: {
      starter: prog`
def middle(xs):
    xs.sort()
    return xs[len(xs) // 2]


xs = [int(word) for word in input().split()]
print(middle(xs))
print(*xs)
`,
      idiom: '`sorted(xs)` makes a new list, `xs.sort()` changes yours. `statistics.median` is ready-made.',
    },
    cheer: {
      starter: prog`
def shout(s):
    return s + "!"


word, n = input().split()
for _ in range(int(n)):
    shout(word)
print(word)
`,
      idiom: '`word + "!" * n` adds them all at once.',
    },
  },
  questions: {
    'pa-val-out': { explain: 'twice gives its own n a new value. x still leads to 7.', code: prog`
def twice(n):
    n = n * 2

x = 7
twice(x)
print(x)` },
    'pa-sh-after': { code: prog`
def change(xs):
    xs[0] = 9

nums = [1, 2, 3]
change(nums)
print(nums[0])` },
    'pa-sh-rebind': { code: prog`
def change(xs):
    xs = list(xs)
    xs[0] = 9

nums = [1, 2, 3]
change(nums)
print(nums[0])` },
    'pa-str-out': { code: prog`
def loud(s):
    s = s + "!"

word = "ok"
loud(word)
print(word)` },
  },
}
export default pack
