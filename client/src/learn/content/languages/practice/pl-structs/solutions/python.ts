import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
from dataclasses import dataclass


@dataclass
class Rect:
    width: int
    height: int


def fits(parcel, box):
    straight = parcel.width <= box.width and parcel.height <= box.height
    turned = parcel.height <= box.width and parcel.width <= box.height
    return straight or turned


# This part reads the parcel and the box.
a, b, c, d = map(int, input().split())
parcel = Rect(a, b)
box = Rect(c, d)

print("yes" if fits(parcel, box) else "no")
`,
  compass: prog`
from enum import Enum


class Direction(Enum):
    NORTH = 0
    EAST = 1
    SOUTH = 2
    WEST = 3


def turned(d, step):
    steps = 1 if step == "R" else 3
    return Direction((d.value + steps) % 4)


# This part reads the steps, one letter after the other.
d = Direction.NORTH
for step in input():
    d = turned(d, step)
print(d.name.lower())
`,
  points: prog`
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

teams.sort(key=lambda t: (t.points, t.runs), reverse=True)
for t in teams:
    print(t.name)
`,
  rooms: prog`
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
    for room in rooms:
        if not room.taken and room.beds >= group:
            if best is None or room.beds < best.beds:
                best = room
    if best is None:
        print("none")
    else:
        print(best.number)
        best.taken = True
`,
}
export default solutions
