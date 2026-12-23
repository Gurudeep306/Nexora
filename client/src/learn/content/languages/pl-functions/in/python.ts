import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-fn-call': prog`
def square(x):
    return x * x                 # @run

y = square(a) + square(b)        # @start,call,ret,add
print(y)                         # @done`,
    'pl-fn-args': prog`
def divide(total, size):         # @bind
    q = total // size            # @work1
    r = total % size             # @work2
    return q, r                  # @pack

q, r = divide({=a}, {=b})        # @start,call,unpack
print(q, r)                      # @done`,
    'pl-fn-stack': prog`
def max2(a, b):
    return a if a > b else b     # @m2,ret2

def max3(a, b, c):
    first = max2(a, b)           # @m3,got1
    return max2(first, c)        # @got2

print(max3(a, b, c))             # @start,done`,
    'pl-fn-overload': prog`
def area(side):                  # @one
    return side * side

def area(w, h):                  # @two
    return w * h

print(area({=args}))                # @call,stop`,
    'pl-fn-default': prog`
def total(price, percent=18):    # @bind,fill
    tax = price * percent // 100 # @work
    return price + tax

print(total({=a}))               # @call1,done1
print(total({=a}, {=b}))         # @call2,done2`,
  },
  syntax: {
    define: [
      ['def', 'starts a definition'],
      ' ',
      ['square', 'the name you will call'],
      '(',
      ['x', 'the parameter: a name for what comes in'],
      ')',
      [':', 'the body follows, indented'],
      '\n    ',
      ['return', 'ends the call and hands a value back'],
      ' ',
      ['x * x', 'the value handed back'],
    ],
    params: [
      ['q, r', 'two names, filled in order'],
      ' = ',
      ['divide', 'the function to call'],
      '(',
      ['17', 'first argument: goes to total'],
      ', ',
      ['5', 'second argument: goes to size'],
      ')',
    ],
    stack: [
      ['got', 'filled only after b returns'],
      ' = ',
      ['b', 'the function to run now'],
      ['()', 'the call: this function waits here'],
    ],
    overloading: [
      'def ',
      ['area_square', 'one name for one job'],
      '(side): ...\n',
      'def ',
      ['area_circle', 'another job, another name'],
      '(r): ...',
    ],
    defaults: [
      'def greet(',
      ['name', 'must be given at every call'],
      ', ',
      ['greeting', 'may be left out'],
      '=',
      ['"Hello"', 'used when it is left out'],
      '):',
    ],
  },
  bridge: {
    define: {
      code: prog`
def square(x):
    return x * x

def hello():
    print("hello")`,
      rows: {
        start: { code: 'def', look: 'def' },
        param: { none: true, instead: 'Leave it out. x: int is only a hint for people and tools.' },
        result: { none: true, instead: 'Leave it out. -> int is only a hint for people and tools.' },
        give: { code: 'return x * x', look: 'return x * x' },
        nothing: { code: 'no return', look: 'no return', means: 'empty value', note: 'The call then gives None.' },
      },
    },
    params: {
      code: prog`
def divide(total, size):
    return total // size, total % size

q, r = divide(17, 5)`,
      rows: {
        two: { code: 'return a, b', look: 'return a, b', means: 'one pair', note: 'It makes a tuple, one value holding both.' },
        apart: { code: 'q, r = …', look: 'q, r =' },
        names: { code: 'divide(size=5, total=17)', look: 'name=value' },
      },
    },
    overloading: {
      code: prog`
def area_square(side):
    return side * side

def area_rect(w, h):
    return w * h`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'newer wins', note: 'Allowed, but the second replaces the first.' },
        names: { code: 'area_square', look: 'area_square' },
      },
    },
    defaults: {
      code: prog`
def greet(name, greeting="Hello"):
    print(greeting, name)

greet("Asha")`,
      rows: {
        value: { code: 'greeting="Hello"', look: 'name = value' },
        list: { code: 'bag=[]', look: 'bag = []', means: 'shared', note: 'One list, made once, shared by every call.' },
        rest: { code: '*xs', look: '*xs' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
def square(x):
    return x * x


def rule(width):              # no return: gives back None
    print("-" * width)


print(square(3) + square(4))
print(square(square(2)))
rule(5)
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
def divide(total, size):
    return total // size, total % size


q, r = divide(17, 5)
print(q, r)
q, r = divide(5, 17)          # same values, other order
print(q, r)
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
def b():
    x = 3
    return x * 10


def a():
    x = 2
    got = b()                 # a waits here
    print("a:", x, got)
    return x + got


x = 1
got = a()
print("main:", x, got)
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
import math


def area_square(side):
    return side * side


def area_circle(r):
    return math.pi * r * r


print(area_square(4))
print(f"{area_circle(4.0):.2f}")
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
def greet(name, greeting="Hello"):
    print(greeting, name)


greet("Asha")
greet("Ravi", "Namaste")
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
def square(x):
    x * x


print(square(7))
`,
      kind: 'wrong',
      line: 2,
      shows: 'None\n',
      why: '49 is worked out, then thrown away. A function without return gives None.',
      fix: prog`
def square(x):
    return x * x


print(square(7))
`,
      out: '49\n',
    },
    params: {
      code: prog`
def quotient(total, size):
    return total // size


print(quotient(17))
`,
      kind: 'runtime',
      line: 5,
      shows: "TypeError: quotient() missing 1 required positional argument: 'size'",
      match: 'missing 1 required positional argument',
      why: 'Two parameters need two arguments. Python only notices when the call runs.',
      fix: prog`
def quotient(total, size):
    return total // size


print(quotient(17, 5))
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
def area(side):
    return side * side


def area(w, h):
    return w * h


print(area(4))
`,
      kind: 'runtime',
      line: [1, 5, 9],
      shows: "TypeError: area() missing 1 required positional argument: 'h'",
      match: 'missing 1 required positional argument',
      why: 'The second def replaced the first. The one-parameter area is gone.',
      fix: prog`
def area_square(side):
    return side * side


def area_rect(w, h):
    return w * h


print(area_square(4))
`,
      out: '16\n',
    },
    defaults: {
      code: prog`
def add(item, bag=[]):
    bag.append(item)
    return bag


add("pen")
print(add("book"))
`,
      kind: 'wrong',
      line: 1,
      shows: '[\'pen\', \'book\']\n',
      why: 'The list is made once, when def runs. Every call shares it.',
      fix: prog`
def add(item, bag=None):
    if bag is None:
        bag = []
    bag.append(item)
    return bag


add("pen")
print(add("book"))
`,
      out: '[\'book\']\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
def square(x):
    return x * x
`,
      lines: [
        'def sum_squares(a, b):',
        '    left = square(a)',
        '    total = left + {{square(b)|square(a)|b}}',
        '    return total',
        'print(sum_squares(3, 4))',
      ],
      out: '25\n',
    },
    minutes: {
      lines: [
        'def split(time):',
        '    minutes = {{time // 60|time % 60}}',
        '    seconds = time % 60',
        '    return {{minutes, seconds|seconds, minutes}}',
        'm, s = split(130)',
        'print(m, s)',
      ],
      free: [[1, 2]],
      out: '2 10\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
def cube(n):
    # write the body here
    return 0


n = int(input())
print(cube(n))
`,
      idiom: 'Python has a sign for powers: `n ** 3`.',
    },
    order: {
      starter: prog`
def order(a, b):
    # give back the smaller, then the larger
    return a, b


a, b = map(int, input().split())
low, high = order(a, b)
print(low, high)
`,
      idiom: '`return min(a, b), max(a, b)`, or `sorted((a, b))`.',
    },
    total: {
      starter: prog`
def total(price, percent):
    # make percent optional: 18 when it is left out
    return price


numbers = [int(word) for word in input().split()]
if len(numbers) == 1:
    print(total(numbers[0], 0))      # then leave the 0 out
else:
    print(total(numbers[0], numbers[1]))
`,
      idiom: '`percent=18` in the definition is all it takes.',
    },
    four: {
      starter: prog`
def max2(a, b):
    if a > b:
        return a
    return b


def max4(a, b, c, d):
    # only call max2 in here
    return max2(a, b)


a, b, c, d = map(int, input().split())
print(max4(a, b, c, d))
`,
      idiom: '`max(a, b, c, d)` takes as many as you like.',
    },
    area: {
      starter: prog`
def area_rect(w, h):
    return w * h


def area_square(side):
    return side


sizes = [int(word) for word in input().split()]
if len(sizes) == 2:
    print(area_rect(sizes[0], sizes[1]))
else:
    print(area_square(sizes[0]))
`,
      idiom: 'Many would write one function: `def area(w, h=None)`.',
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
def f():
    x = 50
    return x

x = 1
y = f()
print(x + y)` },
    'fn-def-void': { answer: 0, explain: 'A Python function always hands something back. Without return it is None.' },
    'fn-def-c': { answer: 1, explain: 'A def is a line that runs. Until it has run, the name square does not exist, so the call raises NameError.' },
    'fn-ovl-which': { answer: 1, explain: 'The name area now means the two-parameter function. One argument is too few: TypeError.' },
    'fn-par-two': { options: ['`low, high = order(9, 4)`', '`low = order(9, 4), high`', '`order(9, 4) = low, high`'], answer: 0, miss: ['', 'That puts both numbers into low, and high does not exist yet.', 'The names go on the left of the =.'], explain: 'The tuple is taken apart in order: low is 4, high is 9.' },
  },
}
export default pack
