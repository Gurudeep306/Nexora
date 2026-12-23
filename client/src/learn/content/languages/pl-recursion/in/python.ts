import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-rec-fact': prog`
def fact(n):
    if n <= 1:
        return 1                 # @base
    rest = fact(n - 1)           # @call,ret
    return n * rest              # @give

print(fact({=n}))                # @start,done`,
    'pl-rec-sum': prog`
def total(xs):
    if not xs:
        return 0                 # @base
    rest = total(xs[1:])         # @call,ret
    return xs[0] + rest          # @give

print(total(xs))                 # @start,done`,
    'pl-rec-order': prog`
def steps(n):
    if n == 0:
        return                   # @base
    print("down", n)             # @before
    steps(n - 1)
    print("up", n)               # @after

steps({=n})                      # @start,done`,
    'pl-rec-fib': prog`
def fib(n):
    if n < 2:
        return n                 # @base
    return (fib(n - 1)           # @call
            + fib(n - 2))        # @ret

print(fib({=n}))                 # @start,done`,
    'pl-rec-depth': prog`
def up_to(n):
    if n == 0:
        return 0                 # @base
    return n + up_to(n - 1)      # @call,full

total = 0                        # @loop
for k in range(1, {=n} + 1):
    total += k                   # @add
print(total)                     # @done`,
  },
  syntax: {
    basics: [
      'def fact(n):\n    ',
      ['if n <= 1:\n        return 1', 'the smallest problem, answered at once'],
      '\n    return ',
      ['n *', 'this call\'s own small part'],
      ' ',
      ['fact(n - 1)', 'the same question, one step smaller'],
    ],
    thinking: [
      'return ',
      ['xs[0]', 'the first number'],
      ' + total(',
      ['xs[1:]', 'a new list: everything but the first'],
      ')',
    ],
    order: [
      ['print("down", n)', 'runs on the way down'],
      '\n',
      ['steps(n - 1)', 'everything smaller happens here'],
      '\n',
      ['print("up", n)', 'runs on the way back up'],
    ],
    tree: [
      'if ',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ':\n    return n\nreturn ',
      ['fib(n - 1)', 'runs to its very end first'],
      ' + ',
      ['fib(n - 2)', 'starts only after that'],
    ],
    limits: [
      ['total = 0', 'one box, instead of one per call'],
      '\nfor k in ',
      ['range(1, n + 1)', 'its end takes the base case\'s place'],
      ':\n    ',
      ['total += k', 'the waiting work, done at once'],
    ],
  },
  bridge: {
    basics: {
      code: prog`
def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)`,
      rows: {
        stop: { code: 'if n <= 1: return 1', look: 'if …: return' },
        call: { code: 'fact(n - 1)', look: 'fact(n - 1)' },
        types: { none: true, instead: 'Nothing to write.' },
      },
    },
    thinking: {
      code: prog`
def total(xs):
    if not xs:
        return 0
    return xs[0] + total(xs[1:])`,
      rows: {
        empty: { code: 'not xs', look: 'not xs' },
        rest: { code: 'xs[1:]', look: 'xs[1:]', means: 'copies', note: 'Makes a new list every time.' },
      },
    },
    order: {
      code: prog`
def steps(n):
    if n == 0:
        return
    print(n, end=" ")
    steps(n - 1)
    print(n, end=" ")`,
      rows: {
        early: { code: 'return', look: 'return' },
        line: { code: 'print(n, end=" ")', look: 'end=" "' },
      },
    },
    tree: {
      code: prog`
from functools import cache

@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
      rows: {
        keep: { code: '@cache', look: '@cache', note: 'One line above the function, and it remembers.' },
        seen: { none: true, instead: '@cache looks it up for you.' },
      },
    },
    limits: {
      code: prog`
total = 0
for k in range(1, n + 1):
    total += k`,
      rows: {
        full: { code: 'RecursionError', look: 'RecursionError', means: 'error', note: 'Can be caught. After about 1,000 calls.' },
        loop: { code: 'for k in range(1, n + 1):', look: 'for … in range' },
      },
    },
  },
  labs: {
    basics: {
      code: prog`
def up_to(n):
    if n == 0:
        return 0
    return n + up_to(n - 1)


print(up_to(4))
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)


print(digit_sum(508))
`,
      out: '13\n',
    },
    order: {
      code: prog`
def show(n):
    if n == 0:
        return
    show(n - 1)
    print(n)


show(3)
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
def calls(n):
    if n < 2:
        return 1
    return 1 + calls(n - 1) + calls(n - 2)


print(calls(5))
`,
      out: '15\n',
    },
    limits: {
      code: prog`
def halvings(n):
    if n <= 1:
        return 0
    return 1 + halvings(n // 2)


print(halvings(1_000_000))
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
def fact(n):
    if n == 0:
        return 0
    return n * fact(n - 1)


print(fact(4))
`,
      kind: 'wrong',
      line: 3,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)


print(fact(4))
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
def digit_sum(n):
    if n < 10:
        return n
    digit_sum(n // 10)
    return n % 10


print(digit_sum(508))
`,
      kind: 'wrong',
      line: [4, 5],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)


print(digit_sum(508))
`,
      out: '13\n',
    },
    order: {
      code: prog`
def countdown(n):
    if n == 0:
        return
    countdown(n - 1)
    print(n)


countdown(3)
`,
      kind: 'wrong',
      line: [4, 5],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
def countdown(n):
    if n == 0:
        return
    print(n)
    countdown(n - 1)


countdown(3)
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
calls = 0


def fib(n):
    global calls
    memo = [0] * 21
    calls += 1
    if n < 2:
        return n
    if memo[n] == 0:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]


print(fib(20))
print(calls, "calls")
`,
      kind: 'wrong',
      line: 6,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
calls = 0
memo = [0] * 21


def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    if memo[n] == 0:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]


print(fib(20))
print(calls, "calls")
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
def pairs(n):
    if n == 0:
        return 0
    return 1 + pairs(n - 2)


print(pairs(7))
`,
      kind: 'runtime',
      line: 2,
      shows: 'RecursionError: maximum recursion depth exceeded',
      match: 'maximum recursion depth exceeded',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
def pairs(n):
    if n < 2:
        return 0
    return 1 + pairs(n - 2)


print(pairs(7))
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      lines: [
        'def gcd(a, b):',
        '    if b == 0:',
        '        return a',
        '    return gcd({{b, a % b|b % a, a|a, a % b}})',
      ],
      after: prog`
print(gcd(12, 18))
`,
      out: '6\n',
    },
    binary: {
      lines: [
        'def binary(n):',
        '    if n >= 2:',
        '        binary({{n // 2|n - 1|n % 2}})',
        '    print(n % 2, end="")',
      ],
      after: prog`
binary(6)
print()
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
def power(b, e):
    if e == 0:
        return 1
    return b


b, e = map(int, input().split())
print(power(b, e))
`,
      idiom: '`b ** e`. The built-in `pow(b, e, m)` even takes the remainder on the way.',
    },
    digits: {
      starter: prog`
def digits(n):
    if n < 10:
        return 1
    return digits(n // 10)


print(digits(int(input())))
`,
      idiom: '`len(str(n))` is the short way.',
    },
    there: {
      starter: prog`
def there_and_back(n):
    print(n)
    if n == 1:
        return
    there_and_back(n - 1)


there_and_back(int(input()))
`,
      idiom: 'Two loops do it as well. For lists and trees, the way back is free.',
    },
    climb: {
      starter: prog`
def climb(n):
    if n <= 1:
        return 1
    return climb(n - 1)


print(climb(int(input())))
`,
      idiom: 'Put `@cache` from `functools` above it, and even n = 300 is quick.',
    },
    loop: {
      starter: prog`
# if n is 0: 0, else n + up_to(n - 1)
def up_to(n):
    total = 0
    total += n
    return total


print(up_to(int(input())))
`,
      idiom: '`sum(range(1, n + 1))` is what everyone writes.',
    },
  },
  questions: {
    'rc-ord-out': { code: prog`
def p(n):
    if n == 0:
        return
    p(n - 1)
    print(n, end=" ")

p(4)` },
    'rc-bas-out': { code: prog`
def f(n):
    if n == 0:
        return 0
    return 2 + f(n - 1)` },
    'rc-lim-python': { answer: 1, explain: 'After about 1,000 calls Python raises a `RecursionError`.' },
    'rc-lim-match': { code: prog`
RecursionError: maximum recursion depth exceeded` },
  },
}
export default pack
