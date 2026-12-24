import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
def rounds(n):
    if n <= 1:
        return 0
    return 1 + rounds((n + 1) // 2)


# This part reads n.
n = int(input())

print(rounds(n))
`,
  brackets: prog`
def draw(n):
    if n == 0:
        return
    print("(", end="")
    draw(n - 1)
    print(")", end="")


# This part reads n.
n = int(input())

draw(n)
print()
`,
  mirror: prog`
def same(word):
    if len(word) <= 1:
        return True
    return word[0] == word[-1] and same(word[1:-1])


# This part reads word.
word = input()

print("yes" if same(word) else "no")
`,
  'exact-change': prog`
def can_pay(notes, i, price):
    if price == 0:
        return True
    if i == len(notes) or price < 0:
        return False
    return can_pay(notes, i + 1, price - notes[i]) or can_pay(notes, i + 1, price)


# This part reads price and notes.
price = int(input())
notes = [int(word) for word in input().split()]

paid = can_pay(notes, 0, price)
print("yes" if paid else "no")
`,
}
export default solutions
