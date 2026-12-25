import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    fits: {
      starter: prog`
from dataclasses import dataclass


@dataclass
class Rect:
    width: int
    height: int


def fits(parcel, box):
    return parcel == box  # your code here


# This part reads the parcel and the box.
a, b, c, d = map(int, input().split())
parcel = Rect(a, b)
box = Rect(c, d)

print("yes" if fits(parcel, box) else "no")
`,
      idiom: 'A function that answers yes or no hands back the condition itself. No `if` is needed.',
    },
    compass: {
      starter: prog`
from enum import Enum


class Direction(Enum):
    NORTH = 0
    EAST = 1
    SOUTH = 2
    WEST = 3


def turned(d, step):
    return Direction.EAST if step == "R" else d  # your code here


# This part reads the steps, one letter after the other.
d = Direction.NORTH
for step in input():
    d = turned(d, step)
print(d.name.lower())
`,
      idiom: '`Direction(3)` finds the member with that value. In Python `-1 % 4` is 3, so `d.value - 1` works too.',
    },
    points: {
      starter: prog`
from dataclasses import dataclass


@dataclass
class Team:
    name: str
    points: int
    runs: int


# This part reads the teams.
teams = []
for _ in range(int(input())):
    name, points, runs = input().split()
    teams.append(Team(name, int(points), int(runs)))

# your code here
for t in teams:
    print(t.name)
`,
      idiom: 'A tuple as key holds both questions: Python looks at the second part only when the first is equal.',
    },
    rooms: {
      starter: prog`
import sys
from dataclasses import dataclass


@dataclass
class Room:
    number: int
    beds: int
    taken: bool = False


# This part reads the rooms.
numbers = [int(word) for word in sys.stdin.read().split()]
n = numbers.pop(0)
rooms = [Room(numbers.pop(0), numbers.pop(0)) for _ in range(n)]

# What is left are the groups.
for group in numbers:
    best = None  # the best room so far
    # your code here
    if best is None:
        print("none")
    else:
        print(best.number)
        # and here
`,
      idiom: '`min((r for r in rooms if …), key=lambda r: r.beds, default=None)` finds the best one in one line.',
    },
  },
}
export default pack
