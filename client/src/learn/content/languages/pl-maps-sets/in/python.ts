import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* dict and set in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-map-put': prog`
m = {}                   # @start
for key in keys:
    # hash(key) → bucket   @hash
    m[key] = value       # @put
print(len(m))            # @after
`,
    'pl-set-add': prog`
seen = set()       # @start
for x in xs:
    seen.add(x)    # @add
print(len(seen))   # @after
`,
    'pl-map-count': prog`
count = {}         # @start
for c in word:
    count[c] = count.get(c, 0) + 1  # @count
# count is ready     @after
`,
    'pl-map-tree': prog`
# marks: name → mark   @start
names = sorted(marks)  # @sort
for name in names:     # @after
    print(name)
`,
    'pl-map-get': prog`
# hash(key) → bucket    @start,hash
# then == inside it     @equal,found
if key in m:
    print("yes")
else:
    print("no")       # @missing
`,
  },
  syntax: {
    maps: [
      'marks = ',
      ['{"asha": 91}', 'key, colon, value'],
      '\n',
      ['marks["ravi"] = 78', 'put, or replace what was there'],
      '\nprint(',
      ['marks["asha"]', 'get; a missing key is an error'],
      ')\nprint(',
      ['marks.get("john", 0)', 'get, or 0 if it is missing'],
      ')\nif ',
      ['"ravi" in marks', 'is this key there?'],
      ':\n    ',
      ['del marks["ravi"]', 'take the key out'],
    ],
    sets: [
      'seen = ',
      ['{3, 1, 3}', 'a set: braces, no colons; it holds 1 and 3'],
      '\nempty = ',
      ['set()', 'the empty set; {} is an empty dict'],
      '\n',
      ['seen.add(2)', 'put it in, if it is new'],
      '\nif ',
      ['2 in seen', 'one step, however big the set'],
      ':\n    print(',
      ['len(seen)', 'how many different ones'],
      ')',
    ],
    count: [
      'count = {}\nfor c in "banana":\n    ',
      ['count[c]', 'the place for this letter'],
      ' = ',
      ['count.get(c, 0)', 'the old count, or 0 the first time'],
      ' + 1\nfor ',
      ['c, n', 'the key and its value'],
      ' in ',
      ['count.items()', 'all pairs, in the order they were added'],
      ':\n    print(c, n)',
    ],
    ordered: [
      'marks = {"ravi": 2, "asha": 5}\nfor name in ',
      ['sorted(marks)', 'a new list of the keys, in order'],
      ':\n    print(name, ',
      ['marks[name]', 'look the value up again'],
      ')\nprint(',
      ['min(marks)', 'the smallest key'],
      ')',
    ],
    keys: [
      'board = {}\n',
      ['board[(0, 1)]', 'the key is a tuple: a pair that never changes'],
      ' = "X"\nif ',
      ['(1, 0)', 'another pair, so another key'],
      ' not in board:\n    print("empty")',
    ],
  },
  bridge: {
    maps: {
      code: 'marks = {}\nmarks["asha"] = 91\nprint(marks["asha"])',
      rows: {
        empty: { code: '{}', look: '{}' },
        put: { code: 'm[k] = v', look: 'm[k] = v' },
        get: { code: 'm[k]', look: 'm[k]', means: 'strict' },
        missing: { code: 'm["john"]', look: 'm[k]', means: 'exception', note: 'KeyError. `m.get("john")` gives None.' },
        has: { code: 'k in m', look: 'in' },
        remove: { code: 'del m[k]', look: 'del' },
      },
    },
    sets: {
      code: 's = {1, 2, 3}\ns.add(4)\nprint(4 in s)',
      rows: {
        make: { code: '{1, 2, 3}', look: '{1, 2, 3}' },
        add: { code: 's.add(x)', look: 'add' },
        has: { code: 'x in s', look: 'in' },
        size: { code: 'len(s)', look: 'len' },
        both: { code: 'a & b', look: '&' },
      },
    },
    count: {
      code: 'for c in word:\n    count[c] = count.get(c, 0) + 1',
      rows: {
        more: { code: 'count[c] = count.get(c, 0) + 1', look: 'get(c, 0) + 1', note: '`collections.Counter(word)` does the whole job.' },
        each: { code: 'for c, n in count.items():', look: 'items' },
        order: { code: 'for c in count:', look: 'for in', means: 'added', note: 'The order they were added.' },
        group: { code: 'groups.setdefault(k, []).append(x)', look: 'setdefault' },
      },
    },
    ordered: {
      code: 'for name in sorted(marks):\n    print(name, marks[name])',
      rows: {
        sorted: { none: true, instead: 'Sort the keys when you need them.' },
        walk: { code: 'for k in sorted(m):', look: 'sorted' },
        smallest: { code: 'min(m)', look: 'min' },
        plain: { code: '{}', look: '{}', means: 'added', note: 'Keeps the order of adding.' },
      },
    },
    keys: {
      code: 'seen = set()\nseen.add((1, 2))\nprint((1, 2) in seen)',
      rows: {
        pair: { code: '(1, 2)', look: '(1, 2)' },
        list: { none: true, instead: 'TypeError: a list can change. Use a tuple.' },
        equal: { code: '[1, 2] == [1, 2]', look: '==', means: 'content', note: 'True: it compares what is inside.' },
      },
    },
  },
  labs: {
    marks: {
      code: prog`
marks = {}
marks["asha"] = 91
marks["ravi"] = 78
marks["ravi"] = 80
print("keys", len(marks))
print("ravi", marks["ravi"])
del marks["asha"]
print("asha", "yes" if "asha" in marks else "no")
`,
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: prog`
xs = [3, 1, 3, 2, 1]
seen = set()
for x in xs:
    seen.add(x)
print("different", len(seen))
print("2", "yes" if 2 in seen else "no")
print("9", "yes" if 9 in seen else "no")
`,
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: prog`
a = {1, 2, 3}
b = {2, 3, 4}
print("both", len(a & b))
print("any", len(a | b))
`,
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: prog`
count = {}
for c in "mississippi":
    count[c] = count.get(c, 0) + 1
for c in "misp":
    print(c, count[c])
`,
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: prog`
groups = {}
for w in ["ant", "bee", "ape", "bat", "cow"]:
    groups.setdefault(w[0], []).append(w)
print(*groups["a"])
`,
      out: 'ant ape\n',
    },
    names: {
      code: prog`
marks = {"ravi": 2, "asha": 5, "meena": 1}
for name in sorted(marks):
    print(name, marks[name])
`,
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: prog`
board = {(0, 1): "X"}
print("0 1", board.get((0, 1), "empty"))
print("1 0", board.get((1, 0), "empty"))
`,
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': { none: true, instead: '`dict` is a hash table already.' },
  },
  breaks: {
    missing: {
      code: prog`
marks = {"asha": 91}
print("john", marks["john"])
`,
      line: 2,
      kind: 'runtime',
      shows: `Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    print("john", marks["john"])\n                  ~~~~~^^^^^^^^\nKeyError: 'john'\n`,
      match: "KeyError: 'john'",
      why: 'Square brackets insist that the key is there. The message names the key that was missing.',
      fix: prog`
marks = {"asha": 91}
if "john" in marks:
    print("john", marks["john"])
else:
    print("john is not here")
`,
      out: 'john is not here\n',
    },
    'first-set': {
      code: prog`
seen = {}
seen.add(3)
seen.add(3)
print(len(seen))
`,
      line: 1,
      kind: 'runtime',
      shows: `Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    seen.add(3)\n    ^^^^^^^^\nAttributeError: 'dict' object has no attribute 'add'\n`,
      match: "'dict' object has no attribute 'add'",
      why: '`{}` is an empty **dict**. Dicts had the braces first, so an empty set is written `set()`.',
      fix: prog`
seen = set()
seen.add(3)
seen.add(3)
print(len(seen))
`,
      out: '1\n',
    },
    'first-time': {
      code: prog`
count = {}
for c in "banana":
    count[c] += 1
print("a", count["a"])
`,
      line: 3,
      kind: 'runtime',
      shows: `Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    count[c] += 1\n    ~~~~~^^^\nKeyError: 'b'\n`,
      match: "KeyError: 'b'",
      why: '`+= 1` reads the old count first. At the very first b there is no old count.',
      fix: prog`
count = {}
for c in "banana":
    count[c] = count.get(c, 0) + 1
print("a", count["a"])
`,
      out: 'a 3\n',
    },
    'ten-nine': {
      code: prog`
floors = {"9": "roof", "10": "sky"}
for f in sorted(floors):
    print(f)
`,
      line: 1,
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'The keys are texts, and texts are compared letter by letter. “1” comes before “9”.',
      fix: prog`
floors = {9: "roof", 10: "sky"}
for f in sorted(floors):
    print(f)
`,
      out: '9\n10\n',
    },
    'same-place': {
      code: prog`
seen = set()
seen.add([1, 2])
seen.add([1, 2])
print(len(seen))
`,
      line: 2,
      kind: 'runtime',
      shows: `Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    seen.add([1, 2])\n    ~~~~~~~~^^^^^^^^\nTypeError: unhashable type: 'list'\n`,
      match: "unhashable type: 'list'",
      why: 'A list can change, and then its hash would change too. Python doesn’t let you try. A tuple stays the same.',
      fix: prog`
seen = set()
seen.add((1, 2))
seen.add((1, 2))
print(len(seen))
`,
      out: '1\n',
    },
  },
  arrange: {
    stock: { lines: ['stock = {}', 'stock["apple"] = 5', 'stock["apple"] = {{stock["apple"] + 3|3}}', 'print(stock["apple"])'], out: '8\n' },
    'first-repeat': {
      before: 'xs = [3, 1, 2, 1, 3]\nseen = set()',
      lines: ['for x in xs:', '    if x {{in|not in}} seen:', '        print(x)', '        break', '    seen.add(x)'],
      out: '1\n',
    },
    most: {
      before: 'count = {"b": 1, "a": 3, "n": 2}',
      lines: ['best = "b"', 'for c in count:', '    if count[c] {{>|<}} count[best]:', '        best = c', 'print({{best|count[best]}})'],
      out: 'a\n',
    },
    'in-order': {
      lines: ['stock = {"pear": 3, "apple": 7, "fig": 5}', 'names = {{sorted(stock)|list(stock)}}', 'for name in names:', '    print(name)'],
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: 'xs = [1, 2, 1]\nys = [2, 1, 2]',
      lines: ['seen = set()', 'for i in range(3):', '    place = {{(xs[i], ys[i])|xs[i] + ys[i]}}', '    seen.add(place)', 'print(len(seen))'],
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: '`book.get(name, "none")` says it all in one call.', starter: 'n = int(input())\n\n# your code here: name, number = input().split() reads one line\n' },
    'no-repeats': { idiom: '`list(dict.fromkeys(xs))` does it in one line: a dict keeps the order.', starter: 'xs = [int(w) for w in input().split()]\n\n# your code here\n' },
    anagram: { idiom: '`Counter(a) == Counter(b)`, from `collections`, is the whole answer.', starter: 'a, b = input().split()\n\n# your code here\n' },
    'word-count': { idiom: '`Counter(words)` counts, and `sorted(count.items())` gives the pairs in order.', starter: 'words = input().split()\n\n# your code here\n' },
    walk: { idiom: 'A tuple can be a key. A list can’t, because it might change later.', starter: 'moves = input()\n\n# your code here\n' },
  },
  questions: {
    'ms-map-none': { code: 'm["john"]' },
    'ms-cnt-walk': { prompt: 'A `dict` counts the words of “the cat and the dog”. Then a loop walks over it. In which order do the words come?', answer: 0, miss: ['', 'That is the alphabet. Nobody has sorted the keys.', 'The language promises an order here.'], explain: 'A dict keeps the order in which keys came first. That is a promise since Python 3.7.' },
    'ms-key-twice': { code: 's = {(1, 2), (1, 2)}\nprint(len(s))', explain: 'Tuples are compared by what is in them. The two are equal, so one stays.' },
  },
}
export default pack
