import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const READ = 'units = int(input())\n'
const energy = prog`
def energy(units):
    if units <= 100:
        return units * 3
    if units <= 300:
        return 300 + (units - 100) * 5
    return 1300 + (units - 300) * 8


units = int(input())
print(f"Energy: {energy(units)}")
`
const total = swap(energy, [READ, `def fixed(kind):
    if kind == "shop":
        return 120
    return 50


${READ}kind = input()
`]) + `total = energy(units) + fixed(kind)
print(f"Fixed: {fixed(kind)}")
print(f"Total: {total}")
`
const late = swap(total, [READ, `def late(amount, months):
    if months == 0:
        return amount
    return late(amount + amount * 2 // 100, months - 1)


${READ}`], ['kind = input()\n', 'kind = input()\nmonths = int(input())\n']) + `amount = late(total, months)
print(f"After {months} months: {amount}")
`
const offer = swap(late, [READ, `def hundred_off(amount):
    return amount - 100


def tenth_off(amount):
    return amount - amount // 10


def cheaper(amount, first, second):
    return min(first(amount), second(amount))


${READ}`]) + `print(f"To pay: {cheaper(amount, hundred_off, tenth_off)}")
`

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
def tile(a, b):
    if b == 0:
        return a
    return tile(b, a % b)


w, h = map(int, input().split())
print(tile(w, h))
`,
  repair: prog`
def repair(xs):
    for i in range(1, len(xs)):
        if xs[i] == -1:
            xs[i] = xs[i - 1]


readings = [int(w) for w in input().split()]
repair(readings)
print(*readings)
`,
}
export default solutions
