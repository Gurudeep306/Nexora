import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
secret = int(input())

found = False
while not found:
    guess = int(input())
    if guess > secret:
        print(f"{guess}: too high")
    elif guess < secret:
        print(f"{guess}: too low")
    else:
        print(f"{guess}: correct")
        found = True
`
const seven =
  swap(again, ['found = False\n', 'used = 0\nfound = False\n'], ['while not found:', 'while not found and used < 7:'], ['    guess = int(input())\n', '    guess = int(input())\n    used += 1\n']) +
  `
if found:
    word = "try" if used == 1 else "tries"
    print(f"You got it in {used} {word}!")
else:
    print(f"Out of tries. It was {secret}.")
`

const solutions: PackSolutions = {
  answer: prog`
secret = int(input())
guess = int(input())
if guess > secret:
    print(f"{guess}: too high")
elif guess < secret:
    print(f"{guess}: too low")
else:
    print(f"{guess}: correct")
`,
  again,
  seven,
  close: swap(seven, ['used += 1\n', 'used += 1\n    bar = "*" * min(abs(guess - secret), 20)\n'], ['too high', 'too high {bar}'], ['too low', 'too low {bar}']),
  parking: prog`
cars = int(input())
hours = [int(w) for w in input().split()]
total = 0
for h in hours:
    price = 30
    if h > 2:
        price += (h - 2) * 10
    if price > 100:
        price = 100
    total += price
print(total)
`,
  board: prog`
n = int(input())
for row in range(n):
    for col in range(n):
        if (row + col) % 2 == 0:
            print("#", end="")
        else:
            print(".", end="")
    print()
`,
}
export default solutions
