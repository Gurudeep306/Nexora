import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Lists in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-arr-index': prog`
# a: the numbers in the picture   @start
print(a[i])            # @where,read
# the next line          @after
`,
    'pl-arr-bounds': prog`
a = [3, 1, 4, 1, 5]    # @start
print(a[i])            # @ask,read,stop
`,
    'pl-arr-insert': prog`
# xs: the list in the picture   @start
xs.insert(at, 15)      # @shift,put
print(xs)              # @after
`,
    'pl-arr-grow': prog`
xs = []                      # @start
for x in range(1, n + 1):
    # full? a bigger block     @full,bigger,copy,free
    xs.append(x)             # @push
print(len(xs))               # @after
`,
  },
  syntax: {
    fixed: [
      ['a', 'one name for the whole row'],
      ' = ',
      ['[3, 1, 4, 1, 5]', 'a list: square brackets, commas between the items'],
      '\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      '\nprint(',
      ['len(a)', 'how many items: 5'],
      ', ',
      ['a[-1]', 'a minus counts from the end: the last item'],
      ')',
    ],
    safe: [
      'if ',
      ['0 <= i', 'not below 0, or Python counts from the end'],
      [' < len(a)', 'and not past the last one'],
      ':\n    ',
      ['print(a[i])', 'safe: the position exists'],
      '\nelse:\n    ',
      ['print("no item", i)', 'the list was never asked'],
    ],
    ops: [
      ['xs = []', 'an empty list'],
      '\n',
      ['xs.append(20)', 'add at the end'],
      '\n',
      ['xs.insert(0, 10)', 'put 10 at position 0; the rest move right'],
      '\n',
      ['xs.pop(0)', 'take out position 0; the rest move left'],
      '\n',
      ['xs.pop()', 'no position: take out the last one'],
    ],
    reserve: [
      ['xs', 'a list that has all its places from the start'],
      ' = ',
      ['[0]', 'one zero'],
      ['* 1000', 'repeated 1000 times, in one go'],
      '\n',
      ['xs[0] = 7', 'so fill the places; do not append'],
    ],
  },
  bridge: {
    fixed: {
      code: 'a = [3, 1, 4, 1, 5]\na[2] = 9\nprint(len(a))',
      rows: {
        make: { code: 'a = [3, 1, 4, 1, 5]', look: '[…]', means: 'grows', note: 'This is a list: it can grow. Python has no everyday fixed array.' },
        zeros: { code: '[0] * 5', look: '[0]*' },
        length: { code: 'len(a)', look: 'len' },
        last: { code: 'a[-1]', look: '[-1]' },
        copy: { code: 'b = a', look: '=', means: 'shared', note: 'Two names, one list. For a copy, write `a.copy()`.' },
      },
    },
    safe: {
      code: 'if 0 <= i < len(a):\n    print(a[i])',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'exception', note: 'IndexError.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'last', note: 'The last item. No error, even when −1 was a mistake.' },
        checked: { code: 'if 0 <= i < len(a):', look: 'chain' },
      },
    },
    ops: {
      code: 'xs = []\nxs.append(20)\nxs.insert(1, 15)\nxs.pop(1)\nxs.pop()',
      rows: {
        empty: { code: 'xs = []', look: '[]' },
        add: { code: 'xs.append(20)', look: 'append', note: 'Changes xs and hands back nothing.' },
        insert: { code: 'xs.insert(1, 15)', look: 'insert(,)' },
        remove: { code: 'xs.pop(1)', look: 'pop(1)', note: '`xs.remove(1)` looks for the **value** 1.' },
        pop: { code: 'xs.pop()', look: 'pop()' },
        value: { code: 'xs.remove(7)', look: 'remove()', means: 'first', note: 'Only the first 7 goes. No 7 at all is an error.' },
      },
    },
    reserve: {
      code: 'xs = [0] * 1000\nxs[0] = 7',
      rows: {
        see: { none: true, instead: 'Python hides it. You only see `len(xs)`.' },
        ask: { code: '[0] * 1000', look: '[0]*', note: 'These are 1000 real items, not empty places.' },
        factor: { code: 'about 1/8 more', look: 'eighth', note: 'And a few places extra, so short lists grow faster.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
a = [3, 1, 4, 1, 5]
a[2] = 9
print(*a)
print("length", len(a))
print("last", a[-1])
`,
      out: '3 1 9 1 5\nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
a = [3, 1, 4, 1, 5]
i = int(input())
if 0 <= i < len(a):
    print(a[i])
else:
    print("no item", i)
`,
      out: 'no item 5\n',
    },
    follow: {
      code: prog`
xs = [10, 20, 30]
xs.insert(1, 15)
xs.pop(0)
xs.append(40)
print(xs)
`,
      out: '[15, 20, 30, 40]\n',
    },
    copies: {
      code: prog`
# Python hides its capacity, so this counts the same steps by hand.
length = 0
capacity = 0
copied = 0
for x in range(10):
    if length == capacity:
        copied += length            # everything moves
        capacity = 1 if capacity == 0 else capacity * 2
        print("room for", capacity)
    length += 1
print("copied", copied)
`,
      out: 'room for 1\nroom for 2\nroom for 4\nroom for 8\nroom for 16\ncopied 15\n',
    },
  },
  breaks: {
    'from-one': {
      code: prog`
a = [3, 1, 4, 1, 5]
total = 0
for i in range(1, len(a)):
    total += a[i]
print(total)
`,
      line: 3,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
a = [3, 1, 4, 1, 5]
total = 0
for i in range(len(a)):
    total += a[i]
print(total)
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
a = [3, 1, 4, 1, 5]
for i in range(len(a) + 1):
    print(a[i])
`,
      line: 2,
      kind: 'runtime',
      shows: '3\n1\n4\n1\n5\nTraceback (most recent call last):\n  File "main.py", line 3, in <module>\n    print(a[i])\n          ~^^^\nIndexError: list index out of range\n',
      match: 'IndexError: list index out of range',
      why: 'The five items were printed first. Then the loop asked for position 5, and there is none.',
      fix: prog`
a = [3, 1, 4, 1, 5]
for x in a:
    print(x)
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
xs = [1, 2, 3]
xs = xs.append(4)
print(xs)
`,
      line: 2,
      kind: 'wrong',
      shows: 'None\n',
      why: '`append` changes the list and hands back `None`. The `xs =` then threw the list away.',
      fix: prog`
xs = [1, 2, 3]
xs.append(4)
print(xs)
`,
      out: '[1, 2, 3, 4]\n',
    },
    'one-more': {
      code: prog`
length = 0
capacity = 1
copied = 0
for x in range(100):
    if length == capacity:
        copied += length
        capacity += 1
    length += 1
print("copied", copied)
`,
      line: 7,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
length = 0
capacity = 1
copied = 0
for x in range(100):
    if length == capacity:
        copied += length
        capacity *= 2
    length += 1
print("copied", copied)
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: { before: 'a = [3, 1, 4, 1, 5]', lines: ['keep = a[{{0|1}}]', 'a[0] = a[{{-1|1}}]', 'a[-1] = {{keep|a[0]}}'], after: 'print(a[0])\nprint(a[-1])', out: '5\n3\n' },
    steps: { before: 'a = [5, 9, 2, 8]', lines: ['for i in range({{len(a) - 1|len(a)}}):', '    step = a[{{i + 1|i}}] - a[i]', '    print(step)'], out: '4\n-7\n6\n' },
    pile: { lines: ['xs = []', 'xs.append(4)', 'xs.append(8)', 'xs.{{pop()|pop(0)}}', 'xs.append(6)', 'print(xs)'], out: '[4, 6]\n' },
    rule: {
      before: 'length = 0\ncapacity = 1\nfor x in range(5):',
      lines: ['    if length {{==|<}} capacity:', '        capacity = capacity {{* 2|+ 2}}', '    length += 1', 'print(capacity)'],
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: '`for x in reversed(xs):` says it without positions. `xs[::-1]` makes a copy.', starter: 'xs = [int(w) for w in input().split()]\n\n# your code here\n' },
    lookup: { idiom: '`0 <= i < len(xs)` is one test. Few languages can write it this way.', starter: 'i, *xs = [int(w) for w in input().split()]\n\n# your code here\n' },
    undo: { idiom: '`if kept:` is how Python asks whether a list has anything in it.', starter: 'xs = [int(w) for w in input().split()]\n\n# your code here\n' },
    room: { idiom: 'Lists do this by themselves. Python programmers never ask for the capacity.', starter: 'n = int(input())\n\n# your code here\n' },
  },
  questions: {
    'ar-fix-second': { code: 'a = [3, 1, 4]\nb = a\nb[0] = 99\nprint(a[0])', explain: '`b = a` made a second name, not a second row. For a copy, write `a.copy()`.' },
    'ar-bnd-three': { explain: 'Python stops with an IndexError. The positions are 0, 1 and 2.' },
  },
}
export default pack
