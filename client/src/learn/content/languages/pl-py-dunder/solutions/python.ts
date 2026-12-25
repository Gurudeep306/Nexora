import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  song: prog`
class Length:
    def __init__(self, seconds):
        self.seconds = seconds

    def __str__(self):
        m, s = divmod(self.seconds, 60)
        return f"{m}:{s:02d}"

    def __repr__(self):
        return f"Length({self.seconds})"

x = Length(int(input()))
print(x)
print([x])
`,
  words: prog`
class Word:
    def __init__(self, text):
        self.text = text

    def __eq__(self, other):
        return self.text.lower() == other.text.lower()

    def __hash__(self):
        return hash(self.text.lower())

words = [Word(w) for w in input().split()]
print(words[0] == words[1], len(set(words)))
`,
  fraction: prog`
from math import gcd

class Frac:
    def __init__(self, top, bottom):
        g = gcd(top, bottom)
        self.top = top // g
        self.bottom = bottom // g

    def __repr__(self):
        return f"{self.top}/{self.bottom}"

    def __add__(self, other):
        return Frac(self.top * other.bottom + other.top * self.bottom,
                    self.bottom * other.bottom)

    def __lt__(self, other):
        return self.top * other.bottom < other.top * self.bottom

a, b = (Frac(*map(int, p.split("/"))) for p in input().split())
print(a + b)
print(min(a, b))
`,
  matrix: prog`
class Table:
    def __init__(self):
        self._cells = {}

    def __getitem__(self, key):
        return self._cells.get(key, 0)

    def __setitem__(self, key, value):
        self._cells[key] = value

    def __len__(self):
        return len(self._cells)

t = Table()
for _ in range(int(input())):
    row, col, v = map(int, input().split())
    t[row, col] = v
row, col = map(int, input().split())
print(t[row, col], t[99, 99], len(t))
`,
}
export default solutions
