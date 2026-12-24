import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  marks: prog`
class Report:
    def __init__(self):
        self.marks = []

    @property
    def average(self):
        if not self.marks:
            return 0
        return round(sum(self.marks) / len(self.marks), 1)

    @property
    def best(self):
        return max(self.marks, default=0)

r = Report()
print(r.average, r.best)
for m in input().split():
    r.marks.append(int(m))
    print(r.average, r.best)
`,
  'both-ways': prog`
import sys

class Temp:
    def __init__(self):
        self.c = 0.0

    @property
    def f(self):
        return self.c * 9 / 5 + 32

    @f.setter
    def f(self, value):
        self.c = (value - 32) * 5 / 9

t = Temp()
for line in sys.stdin:
    unit, value = line.split()
    if unit == "c":
        t.c = float(value)
    else:
        t.f = float(value)
    print(f"{t.c:.1f} {t.f:.1f}")
`,
  orders: prog`
import sys
from dataclasses import dataclass

@dataclass
class Order:
    item: str
    price: int
    count: int = 1

    @property
    def total(self):
        return self.price * self.count

orders = []
for line in sys.stdin:
    item, *rest = line.split()
    orders.append(Order(item, *map(int, rest)))
    print(orders[-1])
print(sum(o.total for o in orders))
`,
  route: prog`
from dataclasses import dataclass

STEPS = {"N": (0, 1), "S": (0, -1), "E": (1, 0), "W": (-1, 0)}

@dataclass(frozen=True)
class Pos:
    x: int
    y: int

    def step(self, d):
        dx, dy = STEPS[d]
        return Pos(self.x + dx, self.y + dy)

pos = Pos(0, 0)
seen = {pos}
for d in input():
    pos = pos.step(d)
    seen.add(pos)
print(pos, len(seen))
`,
}
export default solutions
