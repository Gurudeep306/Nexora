import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The collections module. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-col-front': prog`
a = [{=a}]          # @start
d = deque(a)        # @start

a.pop(0)            # @pop0,shift

d.popleft()         # @left,after
`,
    'pl-py-col-window': prog`
last = deque(maxlen={=k})   # @start

for x in [{=a}]:
    last.append(x)     # @push
    print(sum(last))   # @push
# the rest is gone   @after
`,
    'pl-py-col-counter': prog`
word = "{=w}"            # @start
c = Counter(word)        # @count

top = c.most_common(1)   # @top
print(*top[0])           # @top
`,
    'pl-py-col-default': prog`
groups = defaultdict(list) # @start

words = "{=w}"
for w in words.split():
    g = groups[w[0]]       # @make
    g.append(w)            # @add
# no if for a new key   @after
`,
  },
  syntax: {
    deque: [
      ['from collections import deque', 'it comes with Python'],
      '\n\nd = deque([1, 2, 3])\n',
      ['d.append(4)', 'in at the right end, as in a list'],
      '\n',
      ['d.appendleft(0)', 'in at the left end'],
      '\n',
      ['d.popleft()', 'takes the first one out: 0'],
      '\n',
      ['d[0]', 'only looks at the front'],
    ],
    maxlen: [
      'last = deque(',
      ['maxlen=3', 'never more than three items'],
      ')\n',
      ['last.append(x)', 'full? The one on the left falls out'],
      '\n',
      ['last.rotate(1)', 'everyone moves right, the last comes to the front'],
      '\n',
      ['list(last)', 'a plain list, when you need slices'],
    ],
    count: [
      ['from collections import Counter', 'it comes with Python'],
      '\n\nc = ',
      ['Counter(votes)', 'counts anything a for loop can walk over'],
      '\n',
      ['c["asha"]', 'how often; 0 if it never came'],
      '\n',
      ['c.update(more)', 'counts more on top'],
      '\n',
      ['c.most_common(2)', 'the two highest, as pairs, largest first'],
    ],
    factory: [
      ['from collections import defaultdict', 'it comes with Python'],
      '\n\ngroups = defaultdict(',
      ['list', 'called for each new key; no brackets here'],
      ')\n',
      ['groups[key]', 'the list of this key, new if needed'],
      '.append(word)\n\n',
      ['"x" in groups', 'asks without making a key'],
    ],
  },
  bridge: {},
  labs: {
    'both-ends': {
      code: prog`
from collections import deque

d = deque([1, 2, 3])
d.appendleft(0)
d.pop()
print(d)
`,
      out: 'deque([0, 1, 2])\n',
    },
    rotate: {
      code: prog`
from collections import deque

d = deque([1, 2, 3, 4])
d.rotate(1)
print(d)
`,
      out: 'deque([4, 1, 2, 3])\n',
    },
    missing: {
      code: prog`
from collections import Counter

c = Counter("banana")
print(c["z"], "z" in c)
`,
      out: '0 False\n',
    },
    looking: {
      code: prog`
from collections import defaultdict

stock = defaultdict(int)
if stock["pen"] > 0:
    print("we have pens")
print(len(stock))
`,
      out: '1\n',
    },
  },
  breaks: {
    'wrong-end': {
      code: prog`
from collections import deque

queue = deque()
queue.append("asha")
queue.append("ravi")
print("now:", queue.pop())
`,
      line: 6,
      kind: 'wrong',
      shows: 'now: ravi\n',
      why: 'pop takes from the right, where the newest stands. For a queue, people leave on the left.',
      fix: prog`
from collections import deque

queue = deque()
queue.append("asha")
queue.append("ravi")
print("now:", queue.popleft())
`,
      out: 'now: asha\n',
    },
    'left-out': {
      code: prog`
from collections import deque

pages = deque(maxlen=3)
for page in "abcde":
    pages.append(page)
print(*pages[0:3])
`,
      line: 6,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 6, in <module>\n    print(*pages[0:3])\n           ~~~~~^^^^^\nTypeError: sequence index must be integer, not \'slice\'',
      match: "TypeError: sequence index must be integer, not 'slice'",
      why: 'A deque gives single items, but no slices. Here the whole deque is what we want; otherwise make a list first.',
      fix: prog`
from collections import deque

pages = deque(maxlen=3)
for page in "abcde":
    pages.append(page)
print(*pages)
`,
      out: 'c d e\n',
    },
    update: {
      code: prog`
from collections import Counter

names = ["asha", "om", "asha"]
votes = Counter(names)
votes.update("asha")
print(votes["asha"])
`,
      line: 5,
      kind: 'wrong',
      shows: '2\n',
      why: 'A text is walked letter by letter, so this counted a, s, h and a. One vote is a list with one name in it.',
      fix: prog`
from collections import Counter

names = ["asha", "om", "asha"]
votes = Counter(names)
votes.update(["asha"])
print(votes["asha"])
`,
      out: '3\n',
    },
    called: {
      code: prog`
from collections import defaultdict

friends = defaultdict(list())
friends["asha"].append("ravi")
print(*friends["asha"])
`,
      line: 3,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    friends = defaultdict(list())\nTypeError: first argument must be callable or None',
      match: 'TypeError: first argument must be callable or None',
      why: 'list() is a finished empty list. The defaultdict wants the function, so that it can call it for each new key.',
      fix: prog`
from collections import defaultdict

friends = defaultdict(list)
friends["asha"].append("ravi")
print(*friends["asha"])
`,
      out: 'ravi\n',
    },
  },
  arrange: {
    counter: {
      before: 'from collections import deque\n',
      lines: ['queue = deque(["asha", "ravi"])', 'queue.{{appendleft|append}}("meena")', 'print(queue.{{popleft|pop}}())', 'print(*queue)'],
      out: 'meena\nasha ravi\n',
    },
    top: {
      before: 'from collections import Counter\n\nvotes = ("ravi asha ravi "\n         "meena asha ravi")',
      lines: ['names = votes.{{split|strip}}()', 'count = {{Counter|set}}(names)', 'for name, n in count.most_common({{2|1}}):', '    print(name, n)'],
      out: 'ravi 3\nasha 2\n',
    },
  },
  makes: {
    queue: {
      starter: 'import sys\nfrom collections import deque\n\nqueue = deque()\nfor line in sys.stdin:\n    what, *name = line.split()\n    # name is a list: empty for serve\n    print(what)\n',
      idiom: 'The `if queue` test is common. For a queue between threads, use `queue.Queue`, which can wait.',
    },
    average: {
      starter: 'from collections import deque\n\nk = int(input())\nreadings = [int(x) for x in input().split()]\n# your code here\n',
      idiom: 'Use `deque(maxlen=k)` whenever you catch yourself writing `if len(a) > k: a.pop(0)`.',
    },
    basket: {
      starter: 'from collections import Counter\n\nneed = input().split()\nhave = input().split()\n# your code here\n',
      idiom: 'Since Python 3.10, `need <= have` between two Counters asks at once whether everything is there.',
    },
    marks: {
      starter: 'import sys\nfrom collections import defaultdict\n\nfor line in sys.stdin:\n    name, mark = line.split()\n    # collect the marks\n# print the averages\n',
      idiom: 'For averages, `statistics.mean(m)` says what it does.',
    },
  },
}
export default pack
