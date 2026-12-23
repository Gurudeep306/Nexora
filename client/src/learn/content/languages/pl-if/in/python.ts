import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch, in Python. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-if-gate': prog`
if marks >= 40:   # @start,ask
    print("pass")   # @yes,!no
else:   # @!yes
    print("fail")   # @no,!yes
print("done")   # @after
`,
    'pl-if-ladder': prog`
if marks >= 90:   # @start,t0
    print("A")   # @y0
elif marks >= 75:   # @t1,!y0
    print("B")   # @y1,!y0
elif marks >= 60:   # @t2,!y0,!y1
    print("C")   # @y2,!y0,!y1
elif marks >= 40:   # @t3,!y0,!y1,!y2
    print("D")   # @y3,!y0,!y1,!y2
else:   # @!y0,!y1,!y2,!y3
    print("F")   # @y4,!y0,!y1,!y2,!y3
`,
    'pl-if-nested': prog`
if ticket == 1:   # @start,q1
    if age >= 18:   # @q2,!buy
        print("come in")   # @in,!young,!buy
    else:   # @!in,!buy
        print("too young")   # @young,!in,!buy
else:   # @!in,!young
    print("buy a ticket")   # @buy,!in,!young
`,
    'pl-if-jump': prog`
match place:                      # @start
    case 1: print("gold")         # @c0,l0
    case 2: print("silver")       # @c1,l1
    case 3: print("bronze")       # @c2,l2
    case _: print("thanks")    # @c3,l3
# carry on here                   # @end
`,
    'pl-if-choose': prog`
bigger = a if a > b else b        # @start,fill,answer,pick
`,
  },
  syntax: {
    if: [['if', 'the lines below run only on a yes'], ' ', ['marks >= 40', 'the question'], [':', 'the indented lines under it are the block'], '  …  ', ['else:', 'otherwise: its lines run on a no'], '  …'],
    chain: [['elif', 'else and if in one word: asked only after a no'], ' ', ['marks >= 40', 'the next question'], [':', 'its block follows, indented']],
    case: [['case', 'one of the choices'], ' ', ['6 | 7', 'the values it is for: 6 or 7'], [':', 'its block follows, indented']],
    choose: [['"item"', 'the value on a yes'], ' ', ['if count == 1', 'the question, in the middle'], ' ', ['else', 'otherwise'], ' ', ['"items"', 'the value on a no']],
    both: ['if ', ['ticket == 1', 'the outer question'], ' ', ['and', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ':'],
  },
  bridge: {
    if: {
      code: prog`
if marks >= 40:
    print("pass")
else:
    print("fail")`,
      rows: {
        question: { code: 'if marks >= 40:', look: 'if c:', note: 'No ( ), but a colon at the end.' },
        block: { code: 'indented lines', look: 'indent', note: 'The spaces at the start are the block.' },
        what: { code: 'if 3:', look: 'if 3:', note: 'A number is accepted; anything but 0 is a yes.' },
      },
    },
    chain: {
      code: prog`
if marks >= 75:
    print("B")
elif marks >= 40:
    print("D")
else:
    print("F")`,
      rows: {
        next: { code: 'elif', look: 'elif', note: 'One word.' },
        last: { code: 'else:', look: 'else:' },
      },
    },
    switch: {
      code: prog`
match day:
    case 6 | 7:
        print("weekend")
    case _:
        print("weekday")`,
      rows: {
        word: { code: 'match day:', look: 'match x:' },
        many: { code: 'case 6 | 7:', look: 'case a | b:' },
        end: { code: 'case 1: …', look: 'case 1: …', means: 'stops', note: 'Stops by itself. No break needed.' },
        other: { code: 'case _:', look: 'case _:' },
      },
    },
    choose: {
      code: 'word = "item" if count == 1 else "items"',
      rows: {
        pick: { code: 'a if c else b', look: 'a if c else b', note: 'The yes value comes first, the question second.' },
      },
    },
    nested: {
      code: prog`
if ticket == 1:
    if age >= 18:
        print("come in")`,
      rows: {
        flat: { code: 'ticket == 1 and age >= 18', look: 'and', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: 'else:', look: 'else:', note: 'Belongs to the if with the same indentation.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
marks = 35
if marks >= 40:
    print("pass")
else:
    print("fail")
    print(f"needs {40 - marks} more")
print("done")
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
marks = 82
if marks >= 40:
    print("D")
elif marks >= 60:
    print("C")
elif marks >= 75:
    print("B")
else:
    print("F")
`,
      out: 'D\n',
    },
    days: {
      code: prog`
day = 6
match day:
    case 6 | 7:
        print("weekend")
    case _:
        print("weekday")
`,
      out: 'weekend\n',
    },
    plural: {
      code: prog`
count = 0
word = "item" if count == 1 else "items"
print(f"{count} {word}")
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
ticket = 1
age = 12
if ticket == 1:
    if age >= 18:
        print("come in")
    else:
        print("too young")
else:
    print("buy a ticket")
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'wrong',
      line: 4,
      code: prog`
marks = 72
if marks < 40:
    print("fail")
print("try again")
print("done")
`,
      shows: 'try again\ndone\n',
      why: 'The indentation is the block. This line stands outside the if, so it always runs.',
      fix: prog`
marks = 72
if marks < 40:
    print("fail")
    print("try again")
print("done")
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [4, 6],
      code: prog`
marks = 82
if marks >= 75:
    print("B")
if marks >= 60:
    print("C")
if marks >= 40:
    print("D")
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. elif asks only after a no.',
      fix: prog`
marks = 82
if marks >= 75:
    print("B")
elif marks >= 60:
    print("C")
elif marks >= 40:
    print("D")
`,
      out: 'B\n',
    },
    stop: {
      kind: 'wrong',
      line: 3,
      code: prog`
day = 6
match day:
    case 6, 7:
        print("weekend")
    case _:
        print("weekday")
`,
      shows: 'weekday\n',
      why: 'A comma means a pair of values, and day is only one. | means or.',
      fix: prog`
day = 6
match day:
    case 6 | 7:
        print("weekend")
    case _:
        print("weekday")
`,
      out: 'weekend\n',
    },
    half: {
      kind: 'compile',
      line: 2,
      code: prog`
count = 1
word = "item" if count == 1
print(f"{count} {word}")
`,
      shows: prog`
  File "main.py", line 2
    word = "item" if count == 1
           ^^^^^^^^^^^^^^^^^^^^
SyntaxError: expected 'else' after 'if' expression`,
      match: "expected 'else' after 'if' expression",
      why: 'The choice needs both values: what if the answer is no?',
      fix: prog`
count = 1
word = "item" if count == 1 else "items"
print(f"{count} {word}")
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [6, 7],
      code: prog`
ticket = 1
age = 12
if ticket == 1:
    if age >= 18:
        print("come in")
    else:
        print("buy a ticket")
print("done")
`,
      shows: 'buy a ticket\ndone\n',
      why: 'The indentation decides which if an else belongs to. This one belongs to the inner if.',
      fix: prog`
ticket = 1
age = 12
if ticket == 1:
    if age >= 18:
        print("come in")
else:
    print("buy a ticket")
print("done")
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
marks = int(input())`,
      lines: [
        'if marks >= 75:',
        '    print("B")',
        'elif marks {{>=|>}} 40:',
        '    print("D")',
        'else:',
        '    print("F")',
      ],
      out: 'D\n',
    },
    price: {
      before: prog`
age = int(input())`,
      lines: [
        'price = 20',
        'if age {{<|<=}} 5:',
        '    price = 0',
        'print(price)',
      ],
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
marks = int(input())
# add the other half
if marks >= 40:
    print("pass")
`,
      idiom: 'Give the 40 a name at the top, `PASS_MARK = 40`. Capitals say: this never changes.',
    },
    fare: {
      starter: prog`
age = int(input())
if age < 5:
    print("0")
else:
    print("20")
`,
      idiom: '`elif` keeps the whole chain at one indentation. That is what it was made for.',
    },
    days: {
      starter: prog`
day = int(input())
match day:
    case 7:
        print("weekend")
    case _:
        print("weekday")
`,
      idiom: 'With numbers in a row, `if 1 <= day <= 5:` is just as common as `match`.',
    },
    bigger: {
      starter: prog`
a, b = map(int, input().split())
bigger = a   # not always
print(bigger)
`,
      idiom: 'It is built in: `max(a, b)`.',
    },
    door: {
      starter: prog`
ticket, age = map(int, input().split())
if ticket == 1 and age >= 18:
    print("come in")
else:
    print("buy a ticket")
`,
      idiom: 'Often written flat, special cases first: `if ticket != 1:`, then `elif age < 18:`, then `else:`.',
    },
  },
}
export default pack
