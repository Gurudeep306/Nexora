import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-rec-snap': prog`
name = "Asha"                    # @loose

@dataclass
class Student:
    name: str
    mark: int

s = Student(name, mark)    # @make
s.mark += 5                      # @change
print(s.name, s.mark)            # @done`,
    'pl-rec-copy': prog`
s = Student("Asha", 82)          # @start
t = s                            # @copy
t.mark = mark                    # @change
print(s.mark, t.mark)            # @read`,
    'pl-rec-scan': prog`
best = students[0]               # @start
for s in students[1:]:
    if s.mark > best.mark:       # @look
        best = s                 # @better
print(best.name)                 # @done`,
    'pl-enum-light': prog`
light = Light.RED                # @start
for _ in range(n):
    if light == Light.RED:
        light = Light.GREEN      # @green
    elif light == Light.GREEN:
        light = Light.YELLOW     # @yellow
    else:
        light = Light.RED        # @red
print(light.value)               # @done`,
  },
  syntax: {
    record: [
      ['@dataclass', 'writes the making and printing for you'],
      '\nclass ',
      ['Student', 'the name of the new type'],
      ':\n    ',
      ['name: str', 'a field and its type'],
      '\n    mark: int\n\ns = ',
      ['Student("Asha", 82)', 'makes one, fields in this order'],
      '\n',
      ['s.mark', 'the mark inside s'],
      ' += 5',
    ],
    copies: [
      't = ',
      ['replace', 'from dataclasses: makes a new record'],
      '(',
      ['s', 'where the fields are taken from'],
      ', ',
      ['mark=95', 'the one field that differs'],
      ')',
    ],
    lists: [
      'students = [\n    ',
      ['Student("Asha", 82)', 'one record, number 0'],
      ',\n    Student("Ravi", 74),\n]\nfor ',
      ['s', 'leads to one record each time round'],
      ' in students:\n    print(',
      ['s.name', 'a field of that record'],
      ')',
    ],
    enums: [
      'class Light(',
      ['Enum', 'from enum: a fixed set of choices'],
      '):\n    ',
      ['RED', 'the name of a choice'],
      ' = ',
      ['"red"', 'its value, for printing or saving'],
      '\n    GREEN = "green"\n    YELLOW = "yellow"\n\nlight = ',
      ['Light.RED', 'written with the name of the set'],
    ],
  },
  bridge: {
    record: {
      code: prog`
@dataclass
class Student:
    name: str
    mark: int

s = Student("Asha", 82)
s.mark = 87`,
      rows: {
        define: { code: '@dataclass class', look: 'dataclass' },
        make: { code: 'Student("Asha", 82)', look: 'call the type' },
        read: { code: 's.mark', look: 'dot' },
        change: { code: 's.mark = 87', look: 'dot =', note: 'With `frozen=True` it is refused.' },
      },
    },
    copies: {
      code: prog`
t = s
u = replace(s)
print(u == s)`,
      rows: {
        assign: { code: 't = s', look: 't = s', means: 'shares' },
        copy: { code: 'replace(s)', look: 'replace' },
        equal: { code: 'u == s', look: '==', note: 'A dataclass compares the fields; `is` compares the arrows.' },
      },
    },
    lists: {
      code: prog`
students = [Student("Asha", 82)]
students.append(Student("Ravi", 74))
for s in students:
    print(s.name)`,
      rows: {
        type: { code: 'list[Student]', look: 'list' },
        add: { code: 'students.append(…)', look: 'append' },
        each: { code: 'for s in students:', look: 'for in', means: 'leads to each' },
      },
    },
    enums: {
      code: prog`
class Light(Enum):
    RED = "red"
    GREEN = "green"
    YELLOW = "yellow"

light = Light.RED`,
      rows: {
        define: { code: 'class Light(Enum):', look: 'class Enum' },
        use: { code: 'Light.RED', look: 'Light.RED' },
        under: { code: 'an object with a name and a value', look: 'object' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

asha = Student("Asha", 82)
ravi = Student("Ravi", 74)
asha.mark += 5
print(asha.name, asha.mark)
print(ravi.name, ravi.mark)
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
from dataclasses import dataclass, replace

@dataclass
class Student:
    name: str
    mark: int

s = Student("Asha", 82)
t = s
t.mark = 95
u = replace(s, mark=60)
print(s.mark)
print(t.mark)
print(u.mark)
`,
      out: '95\n95\n60\n',
    },
    lists: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [
    Student("Asha", 82),
    Student("Ravi", 74),
    Student("Meena", 91),
]
for s in students:
    if s.mark >= 80:
        print(s.name)
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
from enum import Enum

class Light(Enum):
    RED = "red"
    GREEN = "green"
    YELLOW = "yellow"

def after(light):
    if light == Light.RED:
        return Light.GREEN
    if light == Light.GREEN:
        return Light.YELLOW
    return Light.RED

light = Light.RED
for _ in range(4):
    light = after(light)
print(light.value)
`,
      out: 'green\n',
    },
  },
  breaks: {
    record: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

s = Student("Asha", 82)
print(s.marks)
`,
      kind: 'runtime',
      line: 9,
      shows: "AttributeError: 'Student' object has no attribute 'marks'. Did you mean: 'mark'?",
      match: "has no attribute 'marks'",
      why: 'The field is called mark. Python only notices when this line runs.',
      fix: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

s = Student("Asha", 82)
print(s.mark)
`,
      out: '82\n',
    },
    copies: {
      code: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

asha = Student("Asha", 82)
ravi = asha
ravi.name = "Ravi"
print(asha.name, ravi.name)
`,
      kind: 'wrong',
      line: 9,
      shows: 'Ravi Ravi\n',
      why: 'ravi = asha made no second student. There is one record, and it has been renamed.',
      fix: prog`
from dataclasses import dataclass, replace

@dataclass
class Student:
    name: str
    mark: int

asha = Student("Asha", 82)
ravi = replace(asha, name="Ravi")
print(asha.name, ravi.name)
`,
      out: 'Asha Ravi\n',
    },
    lists: {
      code: prog`
from dataclasses import dataclass, replace

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74)]
for s in students:
    s = replace(s, mark=s.mark + 5)
for s in students:
    print(s.name, s.mark)
`,
      kind: 'wrong',
      line: [10, 9],
      shows: 'Asha 82\nRavi 74\n',
      why: 's = … points the name s at a new record. The list still leads to the old ones.',
      fix: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74)]
for s in students:
    s.mark += 5
for s in students:
    print(s.name, s.mark)
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
from enum import Enum

class Light(Enum):
    RED = "red"
    GREEN = "green"
    YELLOW = "yellow"

light = Light("gren")
print(light.name)
`,
      kind: 'runtime',
      line: 8,
      shows: "ValueError: 'gren' is not a valid Light",
      match: "'gren' is not a valid Light",
      why: 'No choice has that value. As plain text, the slip would have gone unnoticed.',
      fix: prog`
from enum import Enum

class Light(Enum):
    RED = "red"
    GREEN = "green"
    YELLOW = "yellow"

light = Light("green")
print(light.name)
`,
      out: 'GREEN\n',
    },
  },
  arrange: {
    good: {
      before: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int
`,
      lines: [
        'students = [Student("Asha", 82), Student("Ravi", 74), Student("Meena", 80)]',
        'for s in students:',
        '    if {{s.mark >= 80|s.mark > 80|mark >= 80}}:',
        '        print({{s.name|s.mark|s}})',
      ],
      out: 'Asha\nMeena\n',
    },
    box: {
      before: prog`
from dataclasses import dataclass

@dataclass`,
      lines: [
        'class Box:',
        '    width: int',
        '    height: int',
        'b = Box({{4, 3|3, 4}})',
        'b.{{width|height}} += 1',
        'print({{b.width|width|Box.width}}, "x", b.height)',
      ],
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: 'A small `area(r)` function lets you write `max(a, b, key=area)`.',
      starter: prog`
from dataclasses import dataclass

@dataclass
class Rect:
    width: int
    height: int

def bigger(a, b):
    # hand back the one with the larger area
    return a

w, h = map(int, input().split())
a = Rect(w, h)
w, h = map(int, input().split())
b = Rect(w, h)
r = bigger(a, b)
print(r.width, r.height)
`,
    },
    raised: {
      idiom: '`replace(s, mark=…)` copies the record and changes one field.',
      starter: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

def raised(s):
    # this changes the old student; make a new one instead
    s.mark += 5
    return s

name, mark = input().split()
s = Student(name, int(mark))
t = raised(s)
print(s.name, s.mark)
print(t.name, t.mark)
`,
    },
    top: {
      idiom: '`max(students, key=lambda s: s.mark)` hands back the first best one.',
      starter: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

def top(students):
    # find the one with the highest mark
    return students[-1]

students = []
for _ in range(int(input())):
    name, mark = input().split()
    students.append(Student(name, int(mark)))
best = top(students)
print(best.name, best.mark)
`,
    },
    seconds: {
      idiom: 'A dictionary `{Light.RED: 30, …}` often replaces the ifs.',
      starter: prog`
from enum import Enum

class Light(Enum):
    RED = 0
    GREEN = 1
    YELLOW = 2

def seconds(light):
    # 30 for red, 25 for green, 5 for yellow
    return 0

total = 0
lights = list(Light)
for i in range(int(input())):
    total += seconds(lights[i % 3])
print(total)
`,
    },
  },
  questions: {
    'rec-out': { code: prog`
@dataclass
class Point:
    x: int
    y: int

p = Point(1, 3)
p.x += 7
print(p.x + p.y)` },
    'rec-cp-out': { code: prog`
p = Point(1, 3)
q = p
q.x = 9
print(p.x)` },
  },
}
export default pack
