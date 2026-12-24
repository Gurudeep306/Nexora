import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const HEAVIEST = 'def heaviest(parcels):\n'
const load = prog`
from dataclasses import dataclass


@dataclass
class Parcel:
    name: str
    kilos: int


parcels = []
for _ in range(int(input())):
    name, kilos = input().split()
    parcels.append(Parcel(name, int(kilos)))

print(f"Total: {sum(p.kilos for p in parcels)} kg")
print("Parcels:", *[p.name for p in parcels])
`
const heaviest =
  swap(load, ['\n\nparcels = []\n', `


def heaviest(parcels):
    best = parcels[0]
    for p in parcels:
        if p.kilos > best.kilos:
            best = p
    return best


parcels = []
`]) + `
top = heaviest(parcels)
print(f"Heaviest: {top.name}, {top.kilos} kg")
`
const scans =
  swap(
    heaviest,
    ['import dataclass\n\n\n', `import dataclass
from enum import Enum


class Status(Enum):
    WAITING = 1
    ON_THE_WAY = 2
    DELIVERED = 3


`],
    ['    kilos: int\n', '    kilos: int\n    status: Status = Status.WAITING\n'],
    [HEAVIEST, `def scan(parcel):
    if parcel.status == Status.WAITING:
        parcel.status = Status.ON_THE_WAY
    else:
        parcel.status = Status.DELIVERED


def count(parcels, status):
    return sum(p.status == status for p in parcels)


${HEAVIEST}`],
  ) + `
for number in input().split():
    scan(parcels[int(number) - 1])
waiting = count(parcels, Status.WAITING)
on_the_way = count(parcels, Status.ON_THE_WAY)
delivered = count(parcels, Status.DELIVERED)
print(f"Waiting {waiting}, on the way {on_the_way}, delivered {delivered}")
`
const tomorrow =
  swap(scans, [HEAVIEST, `def left_over(parcels):
    left = []
    for p in parcels:
        if p.status != Status.DELIVERED:
            left.append(Parcel(p.name, p.kilos))
    return left


${HEAVIEST}`]) + `
left = left_over(parcels)
print("Tomorrow:", *[p.name for p in left])
print(f"Waiting tomorrow {count(left, Status.WAITING)}, today {count(parcels, Status.WAITING)}")
`

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
days = [int(w) for w in input().split()]

changes = [0]
for i in range(1, len(days)):
    changes.append(days[i] - days[i - 1])
print(*days)
print(*changes)
`,
  credit: prog`
from dataclasses import dataclass


@dataclass
class Person:
    name: str
    owes: int


def find(people, name):
    for p in people:
        if p.name == name:
            return p
    people.append(Person(name, 0))
    return people[-1]


people = []
for _ in range(int(input())):
    name, amount = input().split()
    find(people, name).owes += int(amount)

for p in people:
    if p.owes != 0:
        print(p.name, p.owes)
`,
}
export default solutions
