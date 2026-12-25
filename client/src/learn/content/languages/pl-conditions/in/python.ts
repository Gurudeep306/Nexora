import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions, in Python. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-cond-question': prog`
marks = int(input())            # @start
passed = marks >= 40            # @ask,answer,store
`,
    'pl-cond-range': prog`
ok = (3 <= x                    # @start,low,out
      and x <= 7)               # @high,both,!out
`,
    'pl-cond-leap': prog`
leap = ((y % 4 == 0             # @start,d4,skip100
         and y % 100 != 0)      # @d100,and,skip400,!skip100
        or y % 400 == 0)        # @d400,done,!skip400
`,
    'pl-cond-short': prog`
big = (x != 0                   # @start,left,skip,off,done
       and 10 / x >= 2)         # @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
left1 = not (a and b)           # @start1,row1
right1 = (not a) or (not b)     # @row1,same1
left2 = not (a or b)            # @start2,row2
right2 = (not a) and (not b)    # @row2,same2
`,
    'pl-cond-truthy': prog`
truth = bool(value)             # @start,test,done
`,
  },
  syntax: {
    store: [['passed', 'the name for the answer'], ' ', ['=', 'stores what is on its right'], ' ', ['marks >= 40', 'a question; its answer is True or False']],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['==', 'equal'], '   ', ['!=', 'not equal']],
    range: [['3 <=', 'first question: is x at least 3?'], ' ', ['x', 'written once, used in both questions'], ' ', ['<= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat or sun', 'true when at least one is'], ') ', ['and', 'true when both sides are'], ' ', ['not exam', 'turns True into False, False into True']],
    guard: [['x != 0', 'the guard, always checked first'], ' ', ['and', 'stops here when the guard is false'], ' ', ['10 / x >= 2', 'runs only when dividing is safe']],
    empty: ['typed = ', ['name', 'the text to test'], ' ', ['!=', 'is different from'], ' ', ['""', 'text with nothing in it']],
  },
  bridge: {
    store: {
      code: prog`
passed = marks >= 40
print(passed)`,
      rows: {
        name: { code: 'passed = …', look: 'x =', note: 'No type to write.' },
        prints: { code: 'True', look: 'True', note: 'With a capital, in code too: True and False.' },
      },
    },
    range: {
      code: 'ok = 3 <= x and x <= 7',
      rows: {
        both: { code: '3 <= x and x <= 7', look: 'and' },
        chain: { code: '3 <= x <= 7', look: 'chain', means: 'range', note: 'Works as in maths.' },
        equal: { code: 'x == 9', look: '==' },
      },
    },
    logic: {
      code: 'free = (sat or sun) and not exam',
      rows: {
        and: { code: 'sat and sun', look: 'and', note: 'Words, not symbols.' },
        or: { code: 'sat or sun', look: 'or' },
        not: { code: 'not exam', look: 'not' },
      },
    },
    guard: {
      code: 'big = x != 0 and 10 / x >= 2',
      rows: {
        stop: { code: 'a and b', look: 'and' },
        fallback: { code: 'name or "guest"', look: 'or', means: 'value', note: 'Gives name, or "guest" when name is empty.' },
      },
    },
    empty: {
      code: 'typed = name != ""',
      rows: {
        number: { code: 'if count:', look: 'if count:', note: '0 is false, every other number is true.' },
        text: { code: 'name != ""', look: '!= ""', note: 'if name: asks the same.' },
        list: { code: 'bool([])', look: 'truth of []', means: 'false', note: 'False: an empty list counts as false.' },
      },
    },
  },
  labs: {
    store: {
      code: prog`
marks = 72
passed = marks >= 40
topper = marks > 90
print(passed)
print(topper)
`,
      out: 'True\nFalse\n',
      ask: { options: ['`False`, then `True`', '`True`, then `False`', '`1`, then `0`', '`72`, then `72`'], miss: ['It is the other way round: 72 >= 40 is a yes.', '', 'That is how C prints them. Python prints the words.', 'A comparison gives an answer, not the number.'], why: '72 is at least 40 but not above 90. Python prints the answers with capitals.' },
    },
    edges: {
      code: prog`
x = 10
print(x < 10)
print(x <= 10)
print(x != 10)
`,
      out: 'False\nTrue\nFalse\n',
      ask: { options: ['`True`, then `True`, then `False`', '`False`, then `True`, then `True`', '`False`, then `True`, then `False`', '`False`, then `False`, then `True`'], miss: ['10 is not below 10. It stands right on the edge.', '`!=` asks whether they differ, and 10 is 10.', '', '`<=` includes the edge itself.'] },
    },
    not: {
      code: prog`
rain = False
cold = False
print(not rain and cold)
print(not (rain and cold))
`,
      out: 'False\nTrue\n',
      ask: { options: ['`False`, then `True`', '`True`, then `True`', '`False`, then `False`', '`True`, then `False`'], miss: ['', 'Without brackets, `not` flips rain only. Then `and` still needs cold.', '`not` flips the whole answer in the second line, from False to True.', 'The two lines are the wrong way round.'], why: 'not binds before and. Without brackets it flips rain alone; with them, the whole answer.' },
    },
    guard: {
      code: prog`
x = 0
print(x != 0 and 10 / x >= 2)
print("still running")
`,
      out: 'False\nstill running\n',
      ask: { options: ['`True`, then `still running`', '`False`, then `still running`', 'it crashes: division by zero'], miss: ['x is 0, so the first question already says no.', '', 'It would, with the sides swapped. The guard goes first.'], why: 'x != 0 is false, so and already knows the answer. The division never runs.' },
    },
    truthy: {
      code: prog`
print(bool(0))
print(bool("0"))
print(bool([]))
`,
      out: 'False\nTrue\nFalse\n',
      ask: { options: ['`False`, then `False`, then `False`', '`False`, then `True`, then `True`', '`False`, then `True`, then `False`', '`True`, then `True`, then `False`'], miss: ['`"0"` is text with a character in it, so it is not empty.', '`[]` has nothing in it, and empty things are false.', '', 'The number 0 is the false one among numbers.'], why: 'The number 0 and the empty list are false. "0" is text with one character in it, so it is true.' },
    },
  },
  breaks: {
    spelling: {
      kind: 'runtime',
      line: 1,
      code: prog`
passed = true
print(passed)
`,
      shows: prog`
Traceback (most recent call last):
  File "main.py", line 1, in <module>
    passed = true
             ^^^^
NameError: name 'true' is not defined. Did you mean: 'True'?`,
      match: "NameError: name 'true' is not defined. Did you mean: 'True'?",
      why: 'Python spells them True and False, with capitals.',
      fix: prog`
passed = True
print(passed)
`,
      out: 'True\n',
    },
    assign: {
      kind: 'compile',
      line: 2,
      code: prog`
x = 3
same = (x = 5)
print(same)
print("x is", x)
`,
      shows: prog`
  File "main.py", line 2
    same = (x = 5)
            ^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?`,
      match: "SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?",
      why: 'One = stores. Two == ask. Python stops you before anything runs.',
      fix: prog`
x = 3
same = (x == 5)
print(same)
print("x is", x)
`,
      out: 'False\nx is 3\n',
    },
    either: {
      kind: 'wrong',
      line: 2,
      code: prog`
day = 2
weekend = day == 6 or 7
print(weekend)
`,
      shows: '7\n',
      why: 'day == 6 is false, so or hands over its right side: just 7, which counts as true. Ask the full question twice.',
      fix: prog`
day = 2
weekend = day == 6 or day == 7
print(weekend)
`,
      out: 'False\n',
    },
    order: {
      kind: 'runtime',
      line: 2,
      code: prog`
x = int(input())
print(10 / x >= 2 and x != 0)
`,
      shows: prog`
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(10 / x >= 2 and x != 0)
          ~~~^~~
ZeroDivisionError: division by zero`,
      match: 'ZeroDivisionError: division by zero',
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
x = int(input())
print(x != 0 and 10 / x >= 2)
`,
      out: 'False\n',
    },
    truthy: {
      kind: 'wrong',
      line: 2,
      code: prog`
answer = "False"
print(bool(answer))
`,
      shows: 'True\n',
      why: 'bool only asks "is the text empty?". It does not read the word. Compare with the text you expect.',
      fix: prog`
answer = "False"
print(answer == "True")
`,
      out: 'False\n',
    },
  },
  arrange: {
    range: {
      before: prog`
youngest, oldest = map(int, input().split())`,
      lines: [
        'above = youngest {{>=|>}} 13',
        'below = oldest {{<=|<}} 19',
        'teens = above and below',
        'print("yes" if teens else "no")',
      ],
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
marks = int(input())`,
      lines: [
        'marks = marks + 5',
        'passed = marks {{>=|>}} 40',
        'print("yes" if passed else "no")',
      ],
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
marks = int(input())
passed = False   # change this
print("yes" if passed else "no")
`,
      idiom: 'Yes-or-no names often start with `is_` or `has_`: `is_pass = marks >= 40`.',
    },
    leap: {
      starter: prog`
year = int(input())
leap = year % 4 == 0   # not the whole rule yet
print("yes" if leap else "no")
`,
      idiom: 'It comes with Python: `calendar.isleap(year)`.',
    },
    average: {
      starter: prog`
total, count = map(int, input().split())
good = total / count >= 40   # unsafe when count is 0
print("yes" if good else "no")
`,
      idiom: 'You may meet `count and total / count >= 40`. For a count of 0 it gives 0, not False.',
    },
    digits: {
      starter: prog`
n = int(input())
two = n >= 10
print("yes" if two else "no")
`,
      idiom: 'Python lets you write it as in maths: `10 <= n <= 99`.',
    },
    left: {
      starter: prog`
left = int(input())
some = left != 0
print("yes" if some else "no")
`,
      idiom: 'For a list, Python programmers just write `if tickets:`. An empty one counts as false.',
    },
  },
}
export default pack
