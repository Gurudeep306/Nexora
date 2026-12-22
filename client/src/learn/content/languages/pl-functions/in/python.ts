import { prog } from '../../prog'
import type { InLanguage } from '../draft'

export const python: InLanguage = {
  viz: {
    call: prog`
def square(x):
    return x * x                 # @run

y = square(a) + square(b)        # @start,call,ret,add
print(y)                         # @done`,
    args: prog`
def divide(total, size):         # @bind
    return total // size, total % size   # @work,pack

q, r = divide(a, b)              # @start,call,unpack
print(q, r)                      # @done`,
    stack: prog`
def max2(a, b):
    return a if a > b else b     # @m2,ret2

def max3(a, b, c):
    first = max2(a, b)           # @m3,got1
    return max2(first, c)        # @got2,ret3

print(max3(a, b, c))             # @start,done`,
    overload: prog`
def area(side):                  # @one
    return side * side

def area(w, h):                  # @two
    return w * h

print(area(3, 5))                # @callTwo
print(area(4))                   # @callOne,stop`,
    defaults: prog`
def total(price, percent=18):    # @bind,fill
    return price + price * percent // 100   # @work

print(total(a))                  # @call1,done1
print(total(a, b))               # @call2,done2`,
  },
  syntax: {
    define: [['def', 'starts a definition'], [' '], ['square', 'the name you will call'], ['('], ['x', 'the parameter: a name for what comes in'], [')'], [':', 'the body follows, indented'], ['\n    '], ['return', 'ends the call and hands a value back'], [' '], ['x * x', 'the value handed back']],
    params: [['q, r', 'two names, filled in order'], [' = '], ['divide', 'the function to call'], ['('], ['17', 'first argument: goes to total'], [', '], ['5', 'second argument: goes to size'], [')']],
    stack: [['got', 'filled only after b returns'], [' = '], ['b', 'the function to run now'], ['()', 'the call: this function waits here']],
    overloading: [['def '], ['area_square', 'one name for one job'], ['(side): ...\n'], ['def '], ['area_circle', 'another job, another name'], ['(r): ...']],
    defaults: [['def greet('], ['name', 'must be given at every call'], [', '], ['greeting', 'may be left out'], ['='], ['"Hello"', 'used when it is left out'], ['):']],
  },
  bridge: {
    define: {
      Start: { text: 'def', means: 'keyword starts it' },
      'Parameter type': { text: null, means: 'type', note: 'Leave it out. x: int is only a hint.' },
      'Result type': { text: null, means: 'type', note: 'Leave it out. -> int is only a hint.' },
      Body: { text: 'indented lines', means: 'body' },
      'Give a value back': { text: 'return x * x', means: 'hand back' },
      'Nothing to give back': { text: 'no return', means: 'a value that means nothing', note: 'The call gives None.' },
    },
    params: {
      'Two results': { text: 'return q, r', means: 'tuple' },
      'Take them apart': { text: 'q, r = divide(17, 5)', means: 'names in order' },
      'Arguments by name': { text: 'divide(size=5, total=17)', means: 'by name' },
    },
    overloading: {
      'Two functions named area': { text: 'allowed', means: 'the second replaces the first' },
      'What to write': { text: 'area_square, area_rect', means: 'a name each' },
    },
    defaults: {
      'A default value': { text: 'greeting="Hello"', means: 'default' },
      'When it is worked out': { text: 'once', means: 'at the def', note: 'A list as a default is shared by all calls.' },
      'Any number of arguments': { text: '*xs', means: 'rest' },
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
      shows: 'None\n',
      why: '49 is worked out, then thrown away. A function without return gives None.',
      fixed: prog`
def square(x):
    return x * x


print(square(7))
`,
      out: '49\n',
    },
    params: {
      code: prog`
def divide(total, size):
    return total // size, total % size


q, r = divide(17)
print(q, r)
`,
      kind: 'run',
      shows: "TypeError: divide() missing 1 required positional argument: 'size'",
      why: 'Two parameters need two arguments. Python only notices when the call runs.',
      fixed: prog`
def divide(total, size):
    return total // size, total % size


q, r = divide(17, 5)
print(q, r)
`,
      out: '3 2\n',
    },
    overloading: {
      code: prog`
def area(side):
    return side * side


def area(w, h):
    return w * h


print(area(4))
`,
      kind: 'run',
      shows: "TypeError: area() missing 1 required positional argument: 'h'",
      why: 'The second def replaced the first. The one-parameter area is gone.',
      fixed: prog`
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
      shows: "['pen', 'book']\n",
      why: 'The list is made once, when def runs. Every call shares it.',
      fixed: prog`
def add(item, bag=None):
    if bag is None:
        bag = []
    bag.append(item)
    return bag


add("pen")
print(add("book"))
`,
      out: "['book']\n",
    },
  },
  arrange: {
    before: prog`
def square(x):
    return x * x

`,
    lines: ['def sum_squares(a, b):', '    left = square(a)', '    total = left + square(b)', '    return total', 'print(sum_squares(3, 4))'],
    after: '',
    blank: { line: 2, answer: 'square(b)', others: ['square(a)', 'b'] },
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
      solution: prog`
def cube(n):
    return n * n * n


n = int(input())
print(cube(n))
`,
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
      solution: prog`
def order(a, b):
    if a < b:
        return a, b
    return b, a


a, b = map(int, input().split())
low, high = order(a, b)
print(low, high)
`,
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
      solution: prog`
def total(price, percent=18):
    return price + price * percent // 100


numbers = [int(word) for word in input().split()]
if len(numbers) == 1:
    print(total(numbers[0]))
else:
    print(total(numbers[0], numbers[1]))
`,
    },
  },
}
