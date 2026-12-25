import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    mark: int

students = [Student("Asha", 82), Student("Ravi", 74), Student("Meena", 91)]

def find(name):
    for s in students:
        if s.name == name:
            return s
    return None

for _ in range(int(input())):
    s = find(input().strip())
    print("unknown" if s is None else s.mark)
`,
  repeat: prog`
def smallest(xs):
    best = xs[0]
    for x in xs:
        if x < best:
            best = x
    return best

input()
print(smallest([int(word) for word in input().split()]))
`,
  look: prog`
def streak(marks):
    run = 0
    best = 0
    for m in marks:
        if m >= 40:
            run += 1
            if run > best:
                best = run
        else:
            run = 0
    return best

input()
print(streak([int(word) for word in input().split()]))
`,
  halve: prog`
def subtotal(count, price):
    return count * price

def discount(amount):
    if amount >= 100:
        return amount - amount // 10
    return amount

def delivery(amount):
    if amount >= 200:
        return amount
    return amount + 20

count, price = map(int, input().split())
print(delivery(discount(subtotal(count, price))))
`,
  tests: prog`
def price(age):
    if age < 5:
        return 0
    if age < 18:
        return 50
    if age < 65:
        return 100
    return 70

print(price(int(input())))
`,
}
export default solutions
