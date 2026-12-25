import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  shapes: prog`
import math
import sys

class Shape:
    def __init__(self, size):
        self.size = size

    def describe(self):
        return f"{type(self).__name__} {self.area():.1f}"

class Square(Shape):
    def area(self):
        return self.size ** 2

class Circle(Shape):
    def area(self):
        return math.pi * self.size ** 2

kinds = {"square": Square, "circle": Circle}
for line in sys.stdin:
    kind, size = line.split()
    print(kinds[kind](int(size)).describe())
`,
  'loud-list': prog`
class Marks(list):
    def append(self, x):
        if not 0 <= x <= 100:
            print("refused", x)
            return
        super().append(x)

marks = Marks()
for x in input().split():
    marks.append(int(x))
print(marks, sum(marks))
`,
  mixins: prog`
class Plain:
    def __init__(self, s):
        self.s = s

    def text(self):
        return self.s

class Upper:
    def text(self):
        return super().text().upper()

class Stars:
    def text(self):
        return "*" + super().text() + "*"

class Title(Stars, Upper, Plain):
    pass

print(Title(input()).text())
print(*[c.__name__ for c in Title.__mro__[1:-1]])
`,
  playlist: prog`
import sys
from collections import deque

class Player:
    def __init__(self):
        self._songs = deque()

    def add(self, song):
        self._songs.append(song)

    def next(self):
        return self._songs.popleft() if self._songs else "silence"

p = Player()
for line in sys.stdin:
    what, *song = line.split()
    if what == "add":
        p.add(song[0])
    else:
        print(p.next())
`,
}
export default solutions
