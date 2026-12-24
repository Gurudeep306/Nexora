import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Decorators. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-dec-wrap': prog`
def loud(f):             # @call
    def wrapper():       # @make
        s = f()          # @inner
        return s.upper() + "!" # @after
    return wrapper       # @make

@loud                    # @call,name
def hello():             # @def
    return "{=w}"

print(hello())           # @inner
`,
    'pl-py-dec-args': prog`
def log(f):
    def wrapper(*args,   # @pack
                **kwargs):
        print(f.__name__) # @before
        return f(*args,  # @unpack,back
                 **kwargs)
    return wrapper       # @start

@log
def total(price, n):
    return price * n     # @result

print(total({=a}, n={=n})) # @pack,after
`,
    'pl-py-dec-params': prog`
def repeat(n):           # @one
    def deco(f):         # @three
        def wrapper():
            for i in range(n):
                f()      # @run
        return wrapper   # @three
    return deco          # @two

@repeat({=k})            # @one
def knock():
    print("knock")

knock()                  # @after
`,
    'pl-py-dec-stack': prog`
# bold puts on <b> … </b>
# star puts on * … *

@{=o}                  # @top
@{=u}                # @low
def word():           # @start
    return "{=w}"

print(word())         # @after
`,
  },
  syntax: {
    at: [
      'def ',
      ['loud(f)', 'gets a function'],
      ':\n    def ',
      ['wrapper()', 'the new function around it'],
      ':\n        return f().upper()\n    ',
      ['return wrapper', 'without brackets: the function itself'],
      '\n\n',
      ['@loud', 'short for hello = loud(hello)'],
      '\ndef hello(): ...',
    ],
    pattern: [
      'from functools import wraps\n\ndef log(f):\n    ',
      ['@wraps(f)', 'keeps name and description'],
      '\n    def wrapper(',
      ['*args, **kwargs', 'takes whatever comes'],
      '):\n        print(f.__name__)\n        ',
      ['return', 'hands the result on'],
      ' ',
      ['f(*args, **kwargs)', 'gives all of it to the real one'],
      '\n    return wrapper',
    ],
    three: [
      'def ',
      ['repeat(times)', 'gets the setting'],
      ':\n    def ',
      ['deco(f)', 'gets the function'],
      ':\n        @wraps(f)\n        def ',
      ['wrapper(*args)', 'gets the arguments'],
      ':\n            ...\n        return wrapper\n    return deco\n\n',
      ['@repeat(3)', 'calls repeat, then deco'],
      '\ndef knock(): ...',
    ],
    stack: [
      ['@bold', 'second, around everything'],
      '\n',
      ['@star', 'first, right around word'],
      '\ndef word(): ...\n\n',
      ['wrapper.calls = 0', 'a function can have attributes, too'],
    ],
  },
  bridge: {},
  labs: {
    when: {
      code: prog`
def note(f):
    print("wrapping",
          f.__name__)
    return f

@note
def hello():
    print("hi")

print("end")
`,
      out: 'wrapping hello\nend\n',
    },
    name: {
      code: prog`
def plain(f):
    def wrapper(*args):
        return f(*args)
    return wrapper

@plain
def add(a, b):
    return a + b

print(add.__name__)
`,
      out: 'wrapper\n',
    },
    unit: {
      code: prog`
def unit(name):
    def deco(f):
        def wrapper(*args):
            n = f(*args)
            return f"{n} {name}"
        return wrapper
    return deco

@unit("km")
def way(a, b):
    return b - a

print(way(3, 8))
`,
      out: '5 km\n',
    },
    'shared-count': {
      code: prog`
def counted(f):
    def wrapper():
        wrapper.calls += 1
    wrapper.calls = 0
    return wrapper

@counted
def a(): pass

@counted
def b(): pass

a(), a(), b()
print(a.calls, b.calls)
`,
      out: '2 1\n',
    },
  },
  breaks: {
    called: {
      code: prog`
def polite(f):
    def wrapper():
        return "please " + f()
    return wrapper()

@polite
def order():
    return "sit"

print(order())
`,
      line: 4,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 10, in <module>\n    print(order())\n          ~~~~~^^\nTypeError: 'str' object is not callable",
      match: "TypeError: 'str' object is not callable",
      why: 'With brackets, the wrapper runs at once, and its text gets the name order. Give back the function itself.',
      fix: prog`
def polite(f):
    def wrapper():
        return "please " + f()
    return wrapper

@polite
def order():
    return "sit"

print(order())
`,
      out: 'please sit\n',
    },
    'no-return': {
      code: prog`
from functools import wraps

def counted(f):
    @wraps(f)
    def wrapper(*args):
        wrapper.calls += 1
        f(*args)
    wrapper.calls = 0
    return wrapper

@counted
def add(a, b):
    return a + b

print(add(2, 3))
`,
      line: 7,
      kind: 'wrong',
      shows: 'None\n',
      why: 'The real function gives 5, but the wrapper drops it. It needs a return of its own.',
      fix: prog`
from functools import wraps

def counted(f):
    @wraps(f)
    def wrapper(*args):
        wrapper.calls += 1
        return f(*args)
    wrapper.calls = 0
    return wrapper

@counted
def add(a, b):
    return a + b

print(add(2, 3))
`,
      out: '5\n',
    },
    'no-brackets': {
      code: prog`
def repeat(times=2):
    def deco(f):
        def wrapper():
            xs = [f()] * times
            return " ".join(xs)
        return wrapper
    return deco

@repeat
def bell():
    return "ding"

print(bell())
`,
      line: 9,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 13, in <module>\n    print(bell())\n          ~~~~^^\nTypeError: repeat.<locals>.deco() missing 1 required positional argument: 'f'",
      match: "deco() missing 1 required positional argument: 'f'",
      why: 'Without brackets, repeat gets the function as times. Even if you want the default, it must be called: @repeat().',
      fix: prog`
def repeat(times=2):
    def deco(f):
        def wrapper():
            xs = [f()] * times
            return " ".join(xs)
        return wrapper
    return deco

@repeat()
def bell():
    return "ding"

print(bell())
`,
      out: 'ding ding\n',
    },
    'wrong-order': {
      code: prog`
def positive(f):
    return lambda n: (
        f(n) if n > 0
        else "no")

def absolute(f):
    return lambda n: f(abs(n))

@absolute
@positive
def square(n):
    return n * n

print(square(2), square(-3))
`,
      line: [9, 10],
      kind: 'wrong',
      shows: '4 9\n',
      why: 'absolute is on the outside, so it turns −3 into 3 before the check sees it. What may refuse goes on top.',
      fix: prog`
def positive(f):
    return lambda n: (
        f(n) if n > 0
        else "no")

def absolute(f):
    return lambda n: f(abs(n))

@positive
@absolute
def square(n):
    return n * n

print(square(2), square(-3))
`,
      out: '4 no\n',
    },
  },
  arrange: {
    excl: {
      lines: ['def excl({{f|text}}):', '    def wrapper():', '        return {{f()|f}} + "!"', '    return {{wrapper|wrapper()}}', '@excl', 'def go():', '    return "go"', 'print(go())'],
      out: 'go!\n',
    },
    'at-most': {
      lines: ['def at_most({{top|f}}):', '    def deco(f):', '        def wrapper(*args):', '            return {{min|max}}(top, f(*args))', '        return wrapper', '    return {{deco|wrapper}}'],
      after: '\n@at_most(100)\ndef points(n):\n    return n * 30\n\nprint(points(5))',
      out: '100\n',
    },
  },
  makes: {
    register: {
      starter: 'commands = {}\n\ndef command(f):\n    return f  # your code here\n\n@command\ndef hello():\n    print("namaste")\n\n@command\ndef bye():\n    print("see you")\n\nfor name in input().split():\n    print(name)  # and here\nhello()\n',
      idiom: 'A new command is one function with one line above it. Nobody has to add it to a list.',
    },
    cache: {
      starter: 'from functools import wraps\n\ndef remember(f):\n    @wraps(f)\n    def wrapper(*args):\n        return f(*args)  # your code here\n    return wrapper\n\ncalls = 0\n\n@remember\ndef square(n):\n    global calls\n    calls += 1\n    return n * n\n\nprint(*[square(int(x)) for x in input().split()])\nprint("calls:", calls)\n',
      idiom: 'It exists already: `@functools.cache`, or `lru_cache(maxsize=1000)` if memory must stay small.',
    },
    retry: {
      starter: 'from functools import wraps\n\ndef retry(times):\n    def deco(f):\n        @wraps(f)\n        def wrapper(*args, **kwargs):\n            return f(*args, **kwargs)  # your code here\n        return wrapper\n    return deco\n\ntimes = int(input())\nresults = iter(input().split())\ntry_nr = 0\n\n@retry(times)\ndef fetch():\n    global try_nr\n    try_nr += 1\n    print("try", try_nr)\n    x = int(next(results))\n    if x == 0:\n        raise ValueError("no answer")\n    return x\n\ntry:\n    print("got", fetch())\nexcept ValueError:\n    print("gave up")\n',
      idiom: 'For real network calls, wait longer after each failure. The library `tenacity` does it all.',
    },
    limit: {
      starter: 'from functools import wraps\n\ndef limit(n):\n    def deco(f):\n        @wraps(f)\n        def wrapper():\n            return f()  # your code here\n        return wrapper\n    return deco\n\n@limit(2)\ndef a():\n    return "a"\n\n@limit(1)\ndef b():\n    return "b"\n\nfor name in input().split():\n    print({"a": a, "b": b}[name]())\n',
      idiom: 'For more than one value to remember, a small class with `__call__` is easier to read.',
    },
  },
}
export default pack
