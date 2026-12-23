import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
from dataclasses import dataclass

@dataclass
class Rect:
    width: int
    height: int

def bigger(a, b):
    if b.width * b.height > a.width * a.height:
        return b
    return a

w, h = map(int, input().split())
a = Rect(w, h)
w, h = map(int, input().split())
b = Rect(w, h)
r = bigger(a, b)
print(r.width, r.height)
`,
  raised: prog`
from dataclasses import dataclass, replace

@dataclass
class Student:
    name: str
    mark: int

def raised(s):
    return replace(s, mark=min(s.mark + 5, 100))

name, mark = input().split()
s = Student(name, int(mark))
t = raised(s)
print(s.name, s.mark)
print(t.name, t.mark)
`,
  top: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

def top(students):
    best = students[0]
    for s in students:
        if s.mark > best.mark:
            best = s
    return best

students = []
for _ in range(int(input())):
    name, mark = input().split()
    students.append(Student(name, int(mark)))
best = top(students)
print(best.name, best.mark)
`,
  seconds: prog`
from enum import Enum

class Light(Enum):
    RED = 0
    GREEN = 1
    YELLOW = 2

def seconds(light):
    if light == Light.RED:
        return 30
    if light == Light.GREEN:
        return 25
    return 5

total = 0
lights = list(Light)
for i in range(int(input())):
    total += seconds(lights[i % 3])
print(total)
`,
}
export default solutions
